import assert from "node:assert/strict";
import { isNonHumanEntry, normalizePersonKey, normalizeStationCode, reconcileCrew } from "../src/consensus.js";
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

console.log(`PASS: v2.1 consensus, astronomy, compendium (${EXTENDED_AGENCIES.length} agencies, ${WEATHER_SATELLITE_SERVICES.length} weather, ${DEFENSE_SSA_PROGRAMS.length} defense/SSA, ${AEROSPACE_COMPANIES.length} companies, ${DEEP_SPACE_MISSIONS.length} deep-space), and MCP (${MCP_TOOLS.length} tools) verified.`);
