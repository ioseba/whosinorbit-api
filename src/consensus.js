// Original multi-source crew reconciliation & confidence scoring engine.
// Solves drift, stale records, cross-agency name duplicates, and non-human entries.

const NON_HUMAN_PATTERNS = [
  /\bstarman\b/i,
  /\blaika\b/i,
  /\bmannequin\b/i,
  /\bdummy\b/i,
  /\btest\s*(article|subject|payload|dummy)\b/i,
  /\bzero[- ]g\s*indicator\b/i,
  /\bplush\b/i,
  /\brobonaut\b/i,
  /\bsnoopy\b/i,
  /\bfedor\b/i,
  /\bskybot\b/i,
  /\bcampos\b/i
];

export function normalizePersonKey(name) {
  return String(name || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

export function isNonHumanEntry(entry) {
  if (!entry) return true;
  if (entry.isHuman === false) return true;
  const hay = `${entry.name || ""} ${entry.role || ""} ${entry.spacecraft || ""} ${entry.bio || ""}`;
  return NON_HUMAN_PATTERNS.some((re) => re.test(hay));
}

export function normalizeStationCode(rawStation, isIssHint = null) {
  const s = String(rawStation || "").toLowerCase();
  if (isIssHint === true || s.includes("iss") || s.includes("international space station") || s.includes("crew-") || s.includes("soyuz ms")) {
    return "ISS";
  }
  if (s.includes("tiangong") || s.includes("shenzhou") || s.includes("css") || s.includes("tianhe")) {
    return "Tiangong";
  }
  if (s.includes("starship")) return "Starship";
  if (s.includes("dragon")) return "Crew Dragon";
  if (s.includes("orion")) return "Orion";
  return rawStation || "Unknown";
}

function mergeMember(existing, incoming, sourceName) {
  const merged = { ...existing };
  merged.sources = Array.from(new Set([...existing.sources, sourceName]));
  // Prefer richer values when the primary record is empty
  for (const field of ["country", "countryCode", "agency", "role", "spacecraft", "launchedUtc", "wikiUrl", "imageUrl", "bio", "bioShort"]) {
    if (!merged[field] && incoming[field]) merged[field] = incoming[field];
  }
  if ((!merged.daysInSpace || merged.daysInSpace <= 0) && incoming.daysInSpace > 0) {
    merged.daysInSpace = incoming.daysInSpace;
  }
  if (incoming.social?.length) {
    const seen = new Set((merged.social || []).map((s) => s.url));
    merged.social = [...(merged.social || [])];
    for (const s of incoming.social) {
      if (s?.url && !seen.has(s.url)) {
        seen.add(s.url);
        merged.social.push(s);
      }
    }
  }
  return merged;
}

/**
 * Reconciles crew records from multiple independent upstream providers.
 * @param {Array<{source: string, members: Array<object>}>} providerResults
 * @param {string} nowUtc ISO-8601 UTC timestamp
 */
export function reconcileCrew(providerResults, nowUtc = new Date().toISOString()) {
  const activeProviders = (providerResults || []).filter((p) => p && Array.isArray(p.members) && p.members.length > 0);
  const authoritative = activeProviders.filter((p) => p.source !== "open-notify");
  const countBasis = authoritative.length > 0 ? authoritative : activeProviders;
  const authoritativeKeys = new Set();
  for (const p of countBasis) {
    for (const raw of p.members) {
      if (raw?.name && !isNonHumanEntry(raw)) authoritativeKeys.add(normalizePersonKey(raw.name));
    }
  }
  const byKey = new Map();
  const excludedNonHumans = [];
  const staleProviderEntries = [];
  const sourceCounts = {};

  for (const provider of activeProviders) {
    let validInProvider = 0;
    for (const raw of provider.members) {
      if (!raw?.name) continue;
      if (isNonHumanEntry(raw)) {
        if (!excludedNonHumans.includes(raw.name)) excludedNonHumans.push(raw.name);
        continue;
      }
      validInProvider++;
      const key = normalizePersonKey(raw.name);
      // Ignore stale backup-only entries when authoritative live feeds responded
      if (authoritative.length > 0 && provider.source === "open-notify" && !authoritativeKeys.has(key)) {
        staleProviderEntries.push({ name: raw.name.trim(), source: provider.source, note: "Not present in authoritative live rosters (likely landed/stale)." });
        continue;
      }
      const stationCode = normalizeStationCode(raw.station || raw.spacecraft, raw.isIss);
      const normalized = {
        id: key,
        name: raw.name.trim(),
        country: raw.country || "",
        countryCode: (raw.countryCode || "INT").toUpperCase(),
        agency: raw.agency || "Unknown",
        role: raw.role || "Crew Member",
        station: stationCode,
        spacecraft: raw.spacecraft || stationCode,
        launchedUtc: raw.launchedUtc || null,
        daysInSpace: Number.isFinite(Number(raw.daysInSpace)) ? Number(raw.daysInSpace) : null,
        wikiUrl: raw.wikiUrl || "",
        imageUrl: raw.imageUrl || "",
        bio: raw.bio || "",
        bioShort: raw.bioShort || "",
        social: Array.isArray(raw.social) ? raw.social : [],
        sources: [provider.source]
      };

      if (byKey.has(key)) {
        byKey.set(key, mergeMember(byKey.get(key), normalized, provider.source));
      } else {
        byKey.set(key, normalized);
      }
    }
    sourceCounts[provider.source] = validInProvider;
  }

  const crew = [...byKey.values()]
    .map((m) => {
      const authAgreed = m.sources.filter((s) => s !== "open-notify").length;
      const denom = Math.max(1, countBasis.length);
      return {
        ...m,
        confidence: Number(Math.min(1, authAgreed / denom).toFixed(2))
      };
    })
    .sort((a, b) => a.station.localeCompare(b.station) || a.name.localeCompare(b.name));

  // Identify discrepancies (members seen by only a subset of providers or stale backup entries)
  const discrepancies = [
    ...(countBasis.length > 1
      ? crew
          .filter((m) => m.sources.filter((s) => s !== "open-notify").length < countBasis.length)
          .map((m) => ({
            id: m.id,
            name: m.name,
            presentIn: m.sources,
            note: "Reported by a subset of authoritative providers."
          }))
      : []),
    ...staleProviderEntries
  ];

  // Aggregate counts by station, country, and agency
  const stationMap = new Map();
  const countryMap = new Map();
  const agencyMap = new Map();
  for (const m of crew) {
    stationMap.set(m.station, (stationMap.get(m.station) || 0) + 1);
    const ck = m.countryCode || "INT";
    countryMap.set(ck, { code: ck, name: m.country || ck, count: (countryMap.get(ck)?.count || 0) + 1 });
    agencyMap.set(m.agency, (agencyMap.get(m.agency) || 0) + 1);
  }

  const overallConfidence = activeProviders.length === 0
    ? 0
    : crew.length === 0
      ? 0
      : Number((crew.reduce((acc, m) => acc + m.confidence, 0) / crew.length).toFixed(2));

  return {
    updatedAtUtc: nowUtc,
    totalHumans: crew.length,
    overallConfidence,
    providersResponded: activeProviders.map((p) => p.source),
    providerCounts: sourceCounts,
    excludedNonHumans,
    discrepancies,
    breakdowns: {
      stations: [...stationMap.entries()].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count),
      countries: [...countryMap.values()].sort((a, b) => b.count - a.count),
      agencies: [...agencyMap.entries()].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count)
    },
    crew
  };
}
