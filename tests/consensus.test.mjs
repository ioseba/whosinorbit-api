import assert from "node:assert/strict";
import {
  buildMissionsSummary,
  computeElapsedSinceLaunch,
  enrichCrewWithMissions,
  extractMissionKey,
  formatDurationCompact,
  isNonHumanEntry,
  normalizePersonKey,
  normalizeStationCode,
  parseIsoDurationSeconds,
  reconcileCrew
} from "../src/consensus.js";
import { missionToWikiTitle, parseMissionInfobox } from "../src/providers.js";
import { computeLookAngles, computeSolarSystemState } from "../src/astronomy.js";
import { handleMcpRequest, MCP_TOOLS } from "../src/mcp.js";
import {
  AEROSPACE_COMPANIES,
  CELESTRAK_SUPPORTED_GROUPS,
  DEEP_SPACE_MISSIONS,
  DEFENSE_SSA_PROGRAMS,
  EXTENDED_AGENCIES,
  PUBLIC_SECURITY_SAT_FAMILIES,
  WEATHER_SATELLITE_SERVICES
} from "../src/compendium.js";

assert.equal(normalizePersonKey("José Hernández"), "josehernandez");
assert.equal(normalizeStationCode("Crew-12 (ISS)"), "ISS");
assert.equal(normalizeStationCode("Shenzhou-22"), "Tiangong");
assert.equal(isNonHumanEntry({ name: "Starman", role: "Driver" }), true);
assert.equal(isNonHumanEntry({ name: "Laika" }), true);
assert.equal(isNonHumanEntry({ name: "Zero-G Indicator Plush" }), true);
assert.equal(isNonHumanEntry({ name: "Anil Menon", role: "Flight Engineer" }), false);

const result = reconcileCrew([
  {
    source: "corquaid",
    members: [
      { name: "Anil Menon", country: "United States", countryCode: "US", agency: "NASA", station: "ISS", spacecraft: "Soyuz MS-29", wikiUrl: "https://en.wikipedia.org/wiki/Anil_Menon" },
      { name: "Tang Hongbo", country: "China", countryCode: "CN", agency: "CMSA", station: "Tiangong", spacecraft: "Shenzhou 24" },
      { name: "Starman", station: "Starship" }
    ]
  },
  {
    source: "open-notify",
    members: [
      { name: "Anil Menon", station: "ISS" },
      { name: "Tang Hongbo", station: "Tiangong" },
      { name: "Stale Former Astronaut", station: "ISS" }
    ]
  }
], "2026-12-23T20:00:00.000Z");

assert.equal(result.totalHumans, 2);
assert.deepEqual(result.excludedNonHumans, ["Starman"]);
assert.equal(result.discrepancies.length, 1);
assert.equal(result.overallConfidence, 1.0);

// Look angles
const overhead = computeLookAngles(40.42, -3.7, 40.42, -3.7, 420);
assert.equal(overhead.visibleAboveHorizon, true);
assert.ok(overhead.elevationDeg > 89);
assert.equal(overhead.slantRangeKm, 420);
assert.equal(computeLookAngles(40.42, -3.7, -40.42, 176.3, 420).visibleAboveHorizon, false);

// Solar system state
const solar = computeSolarSystemState(new Date("2026-12-23T20:00:00Z"));
assert.ok(solar.moon.illuminationPct >= 0 && solar.moon.illuminationPct <= 100);
assert.ok(solar.humanity.continuousPresenceDays > 9500);

// Compendium integrity checks (no duplicate IDs, valid https/http URLs)
const checkUnique = (arr, key, label) => {
  const seen = new Set();
  for (const item of arr) {
    assert.ok(item[key], `${label} missing ${key}`);
    assert.ok(!seen.has(item[key]), `${label} duplicate ${key}: ${item[key]}`);
    seen.add(item[key]);
    if (item.website) assert.match(item.website, /^https?:\/\//, `${label} invalid website: ${item.website}`);
  }
};
checkUnique(EXTENDED_AGENCIES, "code", "EXTENDED_AGENCIES");
checkUnique(WEATHER_SATELLITE_SERVICES, "id", "WEATHER_SATELLITE_SERVICES");
checkUnique(DEFENSE_SSA_PROGRAMS, "id", "DEFENSE_SSA_PROGRAMS");
checkUnique(AEROSPACE_COMPANIES, "id", "AEROSPACE_COMPANIES");
checkUnique(DEEP_SPACE_MISSIONS, "id", "DEEP_SPACE_MISSIONS");
assert.ok(EXTENDED_AGENCIES.length >= 40);
assert.ok(AEROSPACE_COMPANIES.length >= 38);
assert.ok(PUBLIC_SECURITY_SAT_FAMILIES.length >= 10);
assert.ok(CELESTRAK_SUPPORTED_GROUPS.includes("military"));
assert.ok(CELESTRAK_SUPPORTED_GROUPS.includes("weather"));

// MCP JSON-RPC tests
const initRes = await handleMcpRequest({ jsonrpc: "2.0", id: 1, method: "initialize" }, {});
assert.equal(initRes.result.protocolVersion, "2024-11-05");
const listRes = await handleMcpRequest({ jsonrpc: "2.0", id: 2, method: "tools/list" }, {});
assert.equal(listRes.result.tools.length, MCP_TOOLS.length);
assert.ok(MCP_TOOLS.length >= 9);
const callRes = await handleMcpRequest(
  { jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "get_deep_space_missions", arguments: {} } },
  { get_deep_space_missions: async () => ({ count: DEEP_SPACE_MISSIONS.length }) }
);
assert.ok(callRes.result.content[0].text.includes(String(DEEP_SPACE_MISSIONS.length)));

// Duration, mission keys, elapsed time, LL2 merge & return schedule tests
assert.equal(parseIsoDurationSeconds("P525DT3H20M31S"), 525 * 86400 + 3 * 3600 + 20 * 60 + 31);
assert.equal(parseIsoDurationSeconds("PT22H13M"), 22 * 3600 + 13 * 60);
assert.equal(parseIsoDurationSeconds("P0D"), 0);
assert.equal(formatDurationCompact(90480), "1d 1h 8m");
assert.equal(formatDurationCompact(0), null);
assert.equal(extractMissionKey("Crew-13 Dragon"), "crew-13");
assert.equal(extractMissionKey("SpaceX Crew-13"), "crew-13");
assert.equal(extractMissionKey("Soyuz MS-29"), "soyuz-ms-29");
assert.equal(extractMissionKey("Shenzhou 24"), "shenzhou-24");
assert.equal(missionToWikiTitle("Crew-13 Dragon"), "SpaceX_Crew-13");
assert.equal(missionToWikiTitle("Soyuz MS-29"), "Soyuz_MS-29");
assert.equal(missionToWikiTitle("Shenzhou 24"), "Shenzhou_24");

const elapsedSample = computeElapsedSinceLaunch("2026-07-14T14:47:43Z", "2027-01-01T00:47:43Z");
assert.equal(elapsedSample.days, 170);
assert.equal(elapsedSample.hours, 10);

const richReconciled = reconcileCrew([
  {
    source: "corquaid",
    members: [
      {
        name: "Pyotr Dubrov", country: "Russia", countryCode: "RU", agency: "Roscosmos",
        role: "Commander", station: "ISS", isIss: true, spacecraft: "Soyuz MS-29",
        launchMission: "Soyuz MS-29", expedition: "Expedition 75",
        launchedUtc: "2026-07-14T14:47:43.000Z", priorCareerDays: 355
      },
      {
        name: "Zhu Yangzhu", country: "China", countryCode: "CN", agency: "CMSA",
        role: "Commander", station: "Tiangong", spacecraft: "Shenzhou 23",
        launchMission: "Shenzhou 23", launchedUtc: "2026-05-24T13:08:36.000Z", priorCareerDays: 150
      }
    ]
  },
  {
    source: "launch-library-2",
    members: [
      {
        name: "Pyotr Dubrov", country: "Russia", countryCode: "RU", agency: "RFSA",
        destination: "International Space Station", launchMission: "Soyuz MS-29",
        launchVehicle: "Soyuz 2.1a", returnSpacecraft: "Soyuz MS-29",
        launchedUtc: "2026-07-14T14:47:43.000Z", careerDaysFromProvider: 525,
        evaTimeIso: "P1DT5H49M", evaTime: "1d 5h 49m", flightsCount: 2,
        firstFlightUtc: "2021-04-09T07:42:41.000Z"
      },
      {
        name: "Zhu Yangzhu", country: "China", countryCode: "CN", agency: "CNSA",
        destination: "Tiangong space station", launchMission: "Shenzhou 23",
        launchVehicle: "Long March 2F/G", returnSpacecraft: "Shenzhou 24",
        launchedUtc: "2026-05-24T15:08:36.000Z", careerDaysFromProvider: 371,
        evaTimeIso: "PT13H24M", evaTime: "13h 24m", flightsCount: 2,
        firstFlightUtc: "2023-05-30T01:31:10.000Z"
      }
    ]
  }
], "2027-01-01T00:00:00.000Z");

const dubrov = richReconciled.crew.find((c) => c.name === "Pyotr Dubrov");
assert.equal(dubrov.currentMissionDays, 170, "daysInSpace/currentMissionDays must reflect current flight, not prior career days");
assert.equal(dubrov.daysInSpace, 170);
assert.equal(dubrov.priorCareerDays, 355);
assert.equal(dubrov.careerDaysInSpace, 525);
assert.equal(dubrov.flightsCount, 2);
assert.equal(dubrov.evaTime, "1d 5h 49m");
assert.equal(dubrov.launchVehicle, "Soyuz 2.1a");

const zhu = richReconciled.crew.find((c) => c.name === "Zhu Yangzhu");
assert.equal(zhu.launchedUtc, "2026-05-24T15:08:36.000Z", "Must prefer Launch Library 2 exact UTC launch timestamp");
assert.equal(zhu.returnSpacecraft, "Shenzhou 24");
assert.equal(zhu.returnStatus, "extended", "Must detect Shenzhou 23 -> Shenzhou 24 extended mission stay");
assert.equal(zhu.currentMissionDays, 221);
assert.equal(zhu.careerDaysInSpace, 371);

// Wikipedia mission infobox parser tests (including ignoring past port relocation undocking dates)
const ms29Parsed = parseMissionInfobox(`
| mission_duration = {{time interval|14 July 2026, 14:47:43||show=dhm}} (''in progress'')<br />265 days ''(planned)''
| landing_date = 5 April 2027 ''(planned)''<ref name="sf">ref</ref>
`, "Soyuz_MS-29", "2027-01-01T00:00:00Z");
assert.equal(ms29Parsed.expectedReturnDate, "2027-04-05");
assert.equal(ms29Parsed.expectedReturnPrecision, "day");
assert.equal(ms29Parsed.plannedDurationDays, 265);

const crew13Parsed = parseMissionInfobox(`
| undocking_date = 21{{nbsp}}December 2026, 11:20{{nbsp}}UTC
| undocking_date = March 2027 (planned)
| landing_date = NET March 2027 (planned)
`, "SpaceX_Crew-13", "2027-01-01T00:00:00Z");
assert.equal(crew13Parsed.expectedReturnDate, "2027-03");
assert.equal(crew13Parsed.expectedReturnPrecision, "month");
assert.match(crew13Parsed.expectedReturnText, /March 2027/i);

const sz24Parsed = parseMissionInfobox(`
| landing_date = May 2027 (''planned'')
`, "Shenzhou_24", "2027-01-01T00:00:00Z");
assert.equal(sz24Parsed.expectedReturnDate, "2027-05");
assert.equal(sz24Parsed.expectedReturnPrecision, "month");

const enrichedCrew = enrichCrewWithMissions(
  richReconciled.crew,
  { "soyuz-ms-29": ms29Parsed, "shenzhou-24": sz24Parsed },
  [
    { title: "Soyuz MS-29 prepares for spring 2027 return", url: "https://example.org/ms29", source: "NASA", publishedAtUtc: "2026-12-20T00:00:00Z", summary: "Crew landing scheduled." },
    { title: "Shenzhou 24 crew completes first orbital month", url: "https://example.org/sz24", source: "SpaceNews", publishedAtUtc: "2026-12-26T00:00:00Z", summary: "Zhu Yangzhu continues extended stay." }
  ],
  "2027-01-01T00:00:00.000Z"
);
const dubrovEnr = enrichedCrew.find((c) => c.name === "Pyotr Dubrov");
assert.equal(dubrovEnr.expectedReturnDate, "2027-04-05");
assert.equal(dubrovEnr.plannedDurationDays, 265);
assert.equal(dubrovEnr.hasReturnNews, true);
assert.equal(dubrovEnr.missionNews[0].url, "https://example.org/ms29");

const zhuEnr = enrichedCrew.find((c) => c.name === "Zhu Yangzhu");
assert.equal(zhuEnr.expectedReturnDate, "2027-05", "Zhu Yangzhu must inherit Shenzhou 24 return schedule");
assert.equal(zhuEnr.returnStatus, "extended");
assert.equal(zhuEnr.missionNews[0].url, "https://example.org/sz24");

const missionSummaries = buildMissionsSummary(enrichedCrew);
assert.equal(missionSummaries.length, 2);
assert.equal(missionSummaries.find((m) => m.id === "shenzhou-24").extendedCrewNames[0], "Zhu Yangzhu");

console.log(`PASS: v2.1 consensus, mission timeline, return parser, news matcher, astronomy, compendium (${EXTENDED_AGENCIES.length} agencies, ${WEATHER_SATELLITE_SERVICES.length} weather, ${DEFENSE_SSA_PROGRAMS.length} defense/SSA, ${AEROSPACE_COMPANIES.length} companies, ${DEEP_SPACE_MISSIONS.length} deep-space), and MCP (${MCP_TOOLS.length} tools) verified.`);
