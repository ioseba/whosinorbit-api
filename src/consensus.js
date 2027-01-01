// Original multi-source crew reconciliation, mission timeline & confidence scoring engine.
// Solves drift, stale records, cross-agency name duplicates, career-vs-mission day confusion,
// return-vehicle reassignment (e.g. extended stays), and non-human entries.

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

const RETURN_NEWS_PATTERN = /\b(return|returns|returning|land|lands|landing|undock|undocks|undocking|splashdown|handover|relocat\w*|extend\w*|extension|delay\w*|postpon\w*|depart\w*|departure|coming home|stay)\b/i;

export function normalizePersonKey(name) {
  return String(name || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

export function extractMissionKey(name) {
  const s = String(name || "")
    .toLowerCase()
    .replace(/\bdragon\b|\bgrace\b|\bendeavour\b|\bendurance\b|\bresilience\b|\bfreedom\b|\bstarliner\b|\bspacex\b/g, " ")
    .replace(/[\s_-]+/g, " ")
    .trim();
  const soyuz = s.match(/soyuz\s*ms\s*(\d+)/i);
  if (soyuz) return `soyuz-ms-${soyuz[1]}`;
  const crew = s.match(/crew\s*(\d+)/i);
  if (crew) return `crew-${crew[1]}`;
  const sz = s.match(/shenzhou\s*(\d+)/i);
  if (sz) return `shenzhou-${sz[1]}`;
  const exp = s.match(/expedition\s*(\d+)/i);
  if (exp) return `expedition-${exp[1]}`;
  const slug = s.replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  return slug || "";
}

export function parseIsoDurationSeconds(iso) {
  if (!iso || typeof iso !== "string") return null;
  const m = iso.trim().match(/^P(?:(\d+)Y)?(?:(\d+)M)?(?:(\d+)W)?(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+(?:\.\d+)?)S)?)?$/i);
  if (!m) return null;
  const [, y, mo, w, d, h, mi, s] = m;
  const total =
    Number(y || 0) * 365 * 86400 +
    Number(mo || 0) * 30 * 86400 +
    Number(w || 0) * 7 * 86400 +
    Number(d || 0) * 86400 +
    Number(h || 0) * 3600 +
    Number(mi || 0) * 60 +
    Number(s || 0);
  return Number.isFinite(total) ? Math.floor(total) : null;
}

export function formatDurationCompact(totalSeconds) {
  const sec = Number(totalSeconds);
  if (!Number.isFinite(sec) || sec <= 0) return null;
  const days = Math.floor(sec / 86400);
  const hours = Math.floor((sec % 86400) / 3600);
  const mins = Math.floor((sec % 3600) / 60);
  const parts = [];
  if (days > 0) parts.push(`${days}d`);
  if (hours > 0 || days > 0) parts.push(`${hours}h`);
  parts.push(`${mins}m`);
  return parts.join(" ");
}

export function computeElapsedSinceLaunch(launchedUtc, nowUtc = new Date().toISOString()) {
  if (!launchedUtc) return null;
  const startMs = Date.parse(launchedUtc);
  const nowMs = Date.parse(nowUtc);
  if (!Number.isFinite(startMs) || !Number.isFinite(nowMs) || nowMs < startMs) return null;
  const totalSeconds = Math.floor((nowMs - startMs) / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  return { days, hours, minutes, totalSeconds };
}

export function isNonHumanEntry(entry) {
  if (!entry) return true;
  if (entry.isHuman === false) return true;
  const hay = `${entry.name || ""} ${entry.role || ""} ${entry.spacecraft || ""} ${entry.bio || ""}`;
  return NON_HUMAN_PATTERNS.some((re) => re.test(hay));
}

export function normalizeStationCode(rawStation, isIssHint = null) {
  const s = String(rawStation || "").toLowerCase();
  if (isIssHint === true || s.includes("iss") || s.includes("international space station") || s.includes("crew-") || s.includes("soyuz ms") || s.includes("starliner")) {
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

  // Prefer richer values when the existing record is empty
  for (const field of [
    "country",
    "countryCode",
    "agency",
    "role",
    "spacecraft",
    "expedition",
    "expeditionUrl",
    "launchMission",
    "launchVehicle",
    "returnSpacecraft",
    "expectedReturnUtc",
    "expectedReturnDate",
    "expectedReturnText",
    "expectedReturnPrecision",
    "firstFlightUtc",
    "evaTimeIso",
    "evaTime",
    "wikiUrl",
    "imageUrl",
    "bio",
    "bioShort"
  ]) {
    if (!merged[field] && incoming[field]) merged[field] = incoming[field];
  }

  // Launch Library 2 provides exact second-level mission launch timestamps (avoids timezone drift).
  if (incoming.launchedUtc) {
    if (!merged.launchedUtc || sourceName === "launch-library-2") {
      merged.launchedUtc = incoming.launchedUtc;
      merged.launchTimestampSource = sourceName;
    }
  }
  if (incoming.station && incoming.station !== "Unknown" && (merged.station === "Unknown" || !merged.station)) {
    merged.station = incoming.station;
  }
  if (incoming.returnSpacecraft && sourceName === "launch-library-2") {
    merged.returnSpacecraft = incoming.returnSpacecraft;
  }
  if (incoming.expectedReturnUtc && sourceName === "launch-library-2") {
    merged.expectedReturnUtc = incoming.expectedReturnUtc;
    merged.expectedReturnDate = incoming.expectedReturnUtc.slice(0, 10);
    merged.expectedReturnPrecision = "exact";
    merged.expectedReturnSource = { label: "Launch Library 2", url: incoming.providerUrl || "https://thespacedevs.com/" };
  }
  if (Number.isFinite(incoming.priorCareerDays) && (merged.priorCareerDays === null || merged.priorCareerDays === undefined)) {
    merged.priorCareerDays = incoming.priorCareerDays;
  }
  if (Number.isFinite(incoming.careerDaysFromProvider) && incoming.careerDaysFromProvider >= 0) {
    if (!Number.isFinite(merged.careerDaysFromProvider) || incoming.careerDaysFromProvider > merged.careerDaysFromProvider) {
      merged.careerDaysFromProvider = incoming.careerDaysFromProvider;
    }
  }
  if (Number.isFinite(incoming.flightsCount) && incoming.flightsCount > 0) {
    if (!Number.isFinite(merged.flightsCount) || incoming.flightsCount > merged.flightsCount) {
      merged.flightsCount = incoming.flightsCount;
    }
  }
  if (incoming.evaTime && sourceName === "launch-library-2") {
    merged.evaTime = incoming.evaTime;
    merged.evaTimeIso = incoming.evaTimeIso || merged.evaTimeIso || null;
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
      const stationCode = normalizeStationCode(raw.station || raw.destination || raw.spacecraft, raw.isIss);
      const priorCareerDays = Number.isFinite(Number(raw.priorCareerDays)) ? Number(raw.priorCareerDays) : null;
      const careerDaysFromProvider = Number.isFinite(Number(raw.careerDaysFromProvider))
        ? Number(raw.careerDaysFromProvider)
        : (raw.timeInSpaceIso ? Math.floor((parseIsoDurationSeconds(raw.timeInSpaceIso) || 0) / 86400) : null);
      const evaSeconds = raw.evaTimeIso ? parseIsoDurationSeconds(raw.evaTimeIso) : null;
      const normalized = {
        id: key,
        name: raw.name.trim(),
        country: raw.country || "",
        countryCode: (raw.countryCode || "INT").toUpperCase(),
        agency: raw.agency || "Unknown",
        role: raw.role || "Crew Member",
        station: stationCode,
        spacecraft: raw.spacecraft || stationCode,
        expedition: raw.expedition || "",
        expeditionUrl: raw.expeditionUrl || "",
        launchMission: raw.launchMission || "",
        launchVehicle: raw.launchVehicle || "",
        returnSpacecraft: raw.returnSpacecraft || "",
        launchedUtc: raw.launchedUtc || null,
        launchTimestampSource: raw.launchedUtc ? provider.source : null,
        expectedReturnUtc: raw.expectedReturnUtc || null,
        expectedReturnDate: raw.expectedReturnUtc ? raw.expectedReturnUtc.slice(0, 10) : (raw.expectedReturnDate || null),
        expectedReturnText: raw.expectedReturnText || null,
        expectedReturnPrecision: raw.expectedReturnUtc ? "exact" : (raw.expectedReturnPrecision || "unknown"),
        expectedReturnSource: raw.expectedReturnUtc ? { label: provider.source, url: raw.providerUrl || "" } : null,
        plannedDurationDays: Number.isFinite(Number(raw.plannedDurationDays)) ? Number(raw.plannedDurationDays) : null,
        priorCareerDays,
        careerDaysFromProvider,
        flightsCount: Number.isFinite(Number(raw.flightsCount)) ? Number(raw.flightsCount) : null,
        firstFlightUtc: raw.firstFlightUtc || null,
        evaTimeIso: raw.evaTimeIso || null,
        evaTime: raw.evaTime || (evaSeconds ? formatDurationCompact(evaSeconds) : null),
        daysInSpace: null,
        currentMissionDays: null,
        currentMissionElapsed: null,
        careerDaysInSpace: null,
        returnStatus: "tbd",
        missionNews: [],
        hasReturnNews: false,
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
      const elapsed = computeElapsedSinceLaunch(m.launchedUtc, nowUtc);
      const currentMissionDays = elapsed ? elapsed.days : null;
      const computedCareerFromPrior = (m.priorCareerDays !== null && currentMissionDays !== null)
        ? m.priorCareerDays + currentMissionDays
        : null;
      const careerCandidates = [m.careerDaysFromProvider, computedCareerFromPrior, currentMissionDays].filter((n) => Number.isFinite(n) && n >= 0);
      const careerDaysInSpace = careerCandidates.length ? Math.max(...careerCandidates) : null;
      const launchKey = extractMissionKey(m.launchMission || m.spacecraft);
      const returnKey = extractMissionKey(m.returnSpacecraft);
      const isExtended = Boolean(launchKey && returnKey && launchKey !== returnKey && !returnKey.includes("dragon") && !launchKey.includes("dragon"));
      // Detect crew transferred across numbered vehicles (e.g. Shenzhou 23 -> Shenzhou 24)
      const launchNumMatch = (m.launchMission || m.spacecraft || "").match(/\b(soyuz\s*ms|crew|shenzhou)[-\s]*(\d+)\b/i);
      const returnNumMatch = (m.returnSpacecraft || "").match(/\b(soyuz\s*ms|crew|shenzhou)[-\s]*(\d+)\b/i);
      const isVehicleChange = Boolean(
        launchNumMatch && returnNumMatch &&
        (launchNumMatch[1].toLowerCase().replace(/\s+/g, "") === returnNumMatch[1].toLowerCase().replace(/\s+/g, "")) &&
        launchNumMatch[2] !== returnNumMatch[2]
      );
      const returnStatus = isVehicleChange
        ? "extended"
        : m.expectedReturnUtc
          ? "scheduled"
          : (m.expectedReturnText ? "estimated" : "tbd");

      const out = {
        ...m,
        currentMissionDays,
        currentMissionElapsed: elapsed,
        // Keep legacy field accurate to the active flight instead of stale prior-career totals
        daysInSpace: currentMissionDays,
        careerDaysInSpace,
        returnStatus: isExtended && isVehicleChange ? "extended" : returnStatus,
        confidence: Number(Math.min(1, authAgreed / denom).toFixed(2))
      };
      delete out.careerDaysFromProvider;
      return out;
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

function buildSearchTokensForMember(member) {
  const tokens = [];
  const add = (val, weight) => {
    const t = String(val || "").trim().toLowerCase();
    if (t.length >= 4) tokens.push({ term: t, norm: t.replace(/[^a-z0-9]/g, ""), weight });
  };
  add(member.name, 5);
  const parts = String(member.name || "").trim().split(/\s+/);
  if (parts.length >= 2 && parts[parts.length - 1].length >= 5) {
    add(parts[parts.length - 1], 3);
  }
  add(member.returnSpacecraft, 4);
  add(member.launchMission, 4);
  const scClean = String(member.spacecraft || "").replace(/\bdragon\b/i, "").trim();
  if (scClean && scClean.toLowerCase() !== String(member.launchMission || "").toLowerCase()) {
    add(scClean, 3);
  }
  if (member.expedition && member.expedition.toLowerCase().includes("expedition")) {
    add(member.expedition, 1.5);
  }
  return tokens;
}

export function matchNewsForMember(member, articles = [], maxItems = 3) {
  if (!Array.isArray(articles) || !articles.length) return [];
  const tokens = buildSearchTokensForMember(member);
  const scored = [];
  const seenUrls = new Set();

  for (const art of articles) {
    if (!art?.url || !art?.title || seenUrls.has(art.url)) continue;
    const titleLower = String(art.title).toLowerCase();
    const textLower = `${titleLower} ${String(art.summary || "").toLowerCase()}`;
    const textNorm = textLower.replace(/[^a-z0-9]/g, "");
    let score = 0;

    for (const tok of tokens) {
      if (titleLower.includes(tok.term)) score += tok.weight * 2;
      else if (textLower.includes(tok.term) || (tok.norm.length >= 6 && textNorm.includes(tok.norm))) score += tok.weight;
    }
    if (score <= 0) continue;
    if (RETURN_NEWS_PATTERN.test(textLower)) score += 2;
    seenUrls.add(art.url);
    scored.push({
      score,
      publishedMs: Date.parse(art.publishedAtUtc || "") || 0,
      item: {
        title: art.title,
        url: art.url,
        source: art.source || "Space news",
        publishedAtUtc: art.publishedAtUtc || null,
        isReturnRelated: RETURN_NEWS_PATTERN.test(titleLower)
      }
    });
  }

  return scored
    .sort((a, b) => b.score - a.score || b.publishedMs - a.publishedMs)
    .slice(0, maxItems)
    .map((x) => x.item);
}

export function enrichCrewWithMissions(crew, scheduleMap = {}, newsArticles = [], nowUtc = new Date().toISOString()) {
  const enriched = (crew || []).map((m) => {
    // Prefer the assigned return vehicle's schedule (e.g. Shenzhou 24 for Zhu Yangzhu), then launch mission, then spacecraft
    const candidateKeys = [
      extractMissionKey(m.returnSpacecraft),
      extractMissionKey(m.launchMission),
      extractMissionKey(m.spacecraft)
    ].filter(Boolean);

    let sched = null;
    for (const ck of candidateKeys) {
      if (scheduleMap && scheduleMap[ck]) {
        sched = scheduleMap[ck];
        break;
      }
    }

    const expectedReturnUtc = m.expectedReturnUtc || sched?.expectedReturnUtc || null;
    const expectedReturnDate = m.expectedReturnDate || sched?.expectedReturnDate || null;
    const expectedReturnText = m.expectedReturnText || sched?.expectedReturnText || null;
    const expectedReturnPrecision = m.expectedReturnUtc
      ? "exact"
      : (sched?.expectedReturnPrecision || m.expectedReturnPrecision || "unknown");
    const expectedReturnSource = (m.expectedReturnUtc && m.expectedReturnSource?.label)
      ? m.expectedReturnSource
      : (sched?.sourceUrl ? { label: sched.sourceLabel || "Mission schedule", url: sched.sourceUrl } : m.expectedReturnSource || null);

    let plannedDurationDays = m.plannedDurationDays ?? sched?.plannedDurationDays ?? null;
    if (!plannedDurationDays && m.launchedUtc && expectedReturnUtc) {
      const span = Math.round((Date.parse(expectedReturnUtc) - Date.parse(m.launchedUtc)) / 86400000);
      if (Number.isFinite(span) && span > 0 && span < 800) plannedDurationDays = span;
    }

    const elapsed = m.currentMissionElapsed || computeElapsedSinceLaunch(m.launchedUtc, nowUtc);
    const currentMissionDays = elapsed ? elapsed.days : m.currentMissionDays;
    const launchVehicleChanged = (() => {
      const l = (m.launchMission || m.spacecraft || "").match(/\b(soyuz\s*ms|crew|shenzhou)[-\s]*(\d+)\b/i);
      const r = (m.returnSpacecraft || "").match(/\b(soyuz\s*ms|crew|shenzhou)[-\s]*(\d+)\b/i);
      return Boolean(l && r && l[1].toLowerCase().replace(/\s+/g, "") === r[1].toLowerCase().replace(/\s+/g, "") && l[2] !== r[2]);
    })();

    const returnStatus = launchVehicleChanged
      ? "extended"
      : expectedReturnUtc
        ? "scheduled"
        : (expectedReturnText ? "estimated" : "tbd");

    const missionNews = matchNewsForMember(m, newsArticles, 3);
    const hasReturnNews = Boolean(
      missionNews.some((n) => n.isReturnRelated) ||
      (expectedReturnText && expectedReturnSource?.url) ||
      expectedReturnUtc
    );

    return {
      ...m,
      currentMissionDays,
      currentMissionElapsed: elapsed,
      daysInSpace: currentMissionDays,
      expectedReturnUtc,
      expectedReturnDate,
      expectedReturnText,
      expectedReturnPrecision,
      expectedReturnSource,
      plannedDurationDays,
      returnStatus,
      missionNews,
      hasReturnNews
    };
  });

  return enriched;
}

export function buildMissionsSummary(crew) {
  const byMission = new Map();
  for (const m of crew || []) {
    const returnKey = m.returnSpacecraft && /\d/.test(m.returnSpacecraft) ? extractMissionKey(m.returnSpacecraft) : "";
    const launchKey = extractMissionKey(m.launchMission || m.spacecraft || m.station);
    const key = returnKey || launchKey;
    if (!key) continue;
    const displayName = returnKey ? m.returnSpacecraft : (m.launchMission || m.spacecraft || m.station);
    if (!byMission.has(key)) {
      byMission.set(key, {
        id: key,
        name: displayName,
        returnSpacecraft: m.returnSpacecraft || displayName,
        station: m.station,
        expedition: m.expedition || "",
        earliestLaunchUtc: m.launchedUtc || null,
        expectedReturnUtc: m.expectedReturnUtc || null,
        expectedReturnDate: m.expectedReturnDate || null,
        expectedReturnText: m.expectedReturnText || null,
        expectedReturnPrecision: m.expectedReturnPrecision || "unknown",
        expectedReturnSource: m.expectedReturnSource || null,
        plannedDurationDays: m.plannedDurationDays || null,
        crewCount: 0,
        crewNames: [],
        extendedCrewNames: [],
        latestNews: []
      });
    }
    const entry = byMission.get(key);
    entry.crewCount += 1;
    entry.crewNames.push(m.name);
    if (m.returnStatus === "extended") entry.extendedCrewNames.push(m.name);
    if (m.launchedUtc && (!entry.earliestLaunchUtc || Date.parse(m.launchedUtc) < Date.parse(entry.earliestLaunchUtc))) {
      entry.earliestLaunchUtc = m.launchedUtc;
    }
    if (!entry.expectedReturnText && m.expectedReturnText) {
      entry.expectedReturnText = m.expectedReturnText;
      entry.expectedReturnDate = m.expectedReturnDate;
      entry.expectedReturnUtc = m.expectedReturnUtc;
      entry.expectedReturnPrecision = m.expectedReturnPrecision;
      entry.expectedReturnSource = m.expectedReturnSource;
    }
    if (Array.isArray(m.missionNews)) {
      const seen = new Set(entry.latestNews.map((n) => n.url));
      for (const n of m.missionNews) {
        if (!seen.has(n.url) && entry.latestNews.length < 3) {
          seen.add(n.url);
          entry.latestNews.push(n);
        }
      }
    }
  }
  return [...byMission.values()].sort((a, b) => a.station.localeCompare(b.station) || a.name.localeCompare(b.name));
}
