import assert from "node:assert/strict";
import { isNonHumanEntry, normalizePersonKey, normalizeStationCode, reconcileCrew } from "../src/consensus.js";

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

assert.equal(result.totalHumans, 2, "Should ignore stale open-notify-only entries when authoritative source responded");
assert.deepEqual(result.excludedNonHumans, ["Starman"]);
assert.equal(result.discrepancies.length, 1, "Stale entry should be surfaced in discrepancies");
assert.equal(result.discrepancies[0].name, "Stale Former Astronaut");
assert.equal(result.overallConfidence, 1.0);

const anil = result.crew.find((c) => c.id === "anilmenon");
assert.equal(anil.confidence, 1.0);
assert.deepEqual(anil.sources, ["corquaid", "open-notify"]);
assert.equal(anil.wikiUrl, "https://en.wikipedia.org/wiki/Anil_Menon");

// Fallback mode: when ONLY open-notify responds, still return its count
const fallbackOnly = reconcileCrew([
  { source: "open-notify", members: [{ name: "Fallback Astronaut", station: "ISS" }] }
], "2026-12-23T20:00:00.000Z");
assert.equal(fallbackOnly.totalHumans, 1);

console.log("PASS: consensus engine verified (stale backup filtered, Starman excluded, confidence=1.0, fallback verified).");
