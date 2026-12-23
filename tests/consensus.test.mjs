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
      { name: "Jessica Watkins", station: "ISS" }
    ]
  }
], "2026-12-23T20:00:00.000Z");

assert.equal(result.totalHumans, 3, "Should deduplicate across providers and drop Starman");
assert.deepEqual(result.excludedNonHumans, ["Starman"]);
assert.equal(result.providersResponded.length, 2);

const anil = result.crew.find((c) => c.id === "anilmenon");
assert.equal(anil.confidence, 1.0, "Agreed by 2/2 providers => 1.0 confidence");
assert.deepEqual(anil.sources, ["corquaid", "open-notify"]);
assert.equal(anil.wikiUrl, "https://en.wikipedia.org/wiki/Anil_Menon", "Should preserve enriched metadata");

const jessica = result.crew.find((c) => c.id === "jessicawatkins");
assert.equal(jessica.confidence, 0.5, "Seen in 1/2 providers => 0.5 confidence");
assert.equal(result.discrepancies.length, 1);
assert.equal(result.discrepancies[0].name, "Jessica Watkins");
assert.equal(result.overallConfidence, 0.83);
assert.equal(result.breakdowns.stations.find((s) => s.name === "ISS").count, 2);
assert.equal(result.breakdowns.stations.find((s) => s.name === "Tiangong").count, 1);

console.log("PASS: consensus engine verified (3 humans, Starman filtered, confidence=0.83, 1 discrepancy flagged).");
