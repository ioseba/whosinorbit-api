// WhosInOrbit Open Space API v2.1.0 — Global Space Compendium & Remote MCP Server
// Standard Web Fetch API runtime with zero API keys required.

import { buildMissionsSummary, enrichCrewWithMissions, reconcileCrew } from "./consensus.js";
import { computeLookAngles, computeSolarSystemState } from "./astronomy.js";
import { handleMcpRequest, MCP_SERVER_INFO, MCP_TOOLS } from "./mcp.js";
import { fetchDeepSpaceNetwork, fetchSolarSystemEphemeris } from "./deep-space.js";
import { getStarCatalog } from "./stars.js";
import {
  fetchCelesTrakGp,
  fetchCelesTrakGroup,
  fetchJplCloseApproaches,
  fetchMeteorFireballs,
  fetchMissionNews,
  fetchMissionReturnSchedules,
  fetchNoaaAlerts,
  fetchNoaaSpaceWeather,
  fetchRosterCorquaid,
  fetchRosterLl2,
  fetchRosterOpenNotify,
  fetchSatelliteTelemetry,
  fetchUpcomingLaunches,
  fetchWikipediaSummary
} from "./providers.js";
import {
  ECLIPSES_CALENDAR,
  FLAGSHIP_MACHINES,
  GLOBAL_SPACEPORTS,
  ORBIT_CATALOG_BENCHMARK,
  SPACE_STATIONS
} from "./catalog.js";
import {
  AEROSPACE_COMPANIES,
  CELESTRAK_SUPPORTED_GROUPS,
  DEEP_SPACE_MISSIONS,
  DEFENSE_SSA_PROGRAMS,
  EXTENDED_AGENCIES,
  PUBLIC_SECURITY_SAT_FAMILIES,
  WEATHER_SATELLITE_SERVICES
} from "./compendium.js";
import { renderBadgeSvg, renderDocsHtml, renderLlmsTxt } from "./docs.js";
import openapiSpec from "../openapi.json" with { type: "json" };

const API_VERSION = "2.1.0";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type"
};

const ALLOWED_PHOTO_HOSTS = new Set([
  "upload.wikimedia.org",
  "thumb.wikimedia.org",
  "commons.wikimedia.org",
  "spacelaunchnow-prod-east.nyc3.digitaloceanspaces.com",
  "assets.thespacedevs.com"
]);

function jsonResponse(payload, status = 200, maxAge = 60, cacheState = "BYPASS") {
  return new Response(JSON.stringify(payload, null, 2), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": `public, max-age=${maxAge}`,
      "X-Edge-Cache": cacheState,
      ...CORS_HEADERS
    }
  });
}

async function cachedJson(request, ctx, cachePath, ttlSeconds, builder) {
  const url = new URL(request.url);
  const cache = caches.default;
  const key = new Request(`${url.origin}${cachePath}`, { method: "GET" });
  const staleKey = new Request(`${url.origin}/__stale${cachePath}`, { method: "GET" });
  const hit = await cache.match(key);
  if (hit) {
    const h = new Headers(hit.headers);
    h.set("X-Edge-Cache", "HIT");
    return new Response(hit.body, { status: 200, headers: h });
  }
  try {
    const data = await builder();
    const bodyText = JSON.stringify(data, null, 2);
    const makeRes = (maxAge, state, extra = {}) => new Response(bodyText, {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": maxAge,
        "X-Edge-Cache": state,
        ...CORS_HEADERS,
        ...extra
      }
    });
    const res = makeRes(`public, max-age=${ttlSeconds}, stale-while-revalidate=3600, stale-if-error=86400`, "MISS");
    const cacheRes = makeRes(`public, max-age=${ttlSeconds}, stale-while-revalidate=3600, stale-if-error=86400`, "HIT");
    const staleRes = makeRes("public, max-age=86400", "STALE");
    ctx.waitUntil(Promise.all([cache.put(key, cacheRes), cache.put(staleKey, staleRes)]).catch(() => {}));
    return res;
  } catch (err) {
    const staleHit = await cache.match(staleKey).catch(() => null);
    if (staleHit) {
      const h = new Headers(staleHit.headers);
      h.set("X-Edge-Cache", "STALE");
      h.set("Cache-Control", "public, max-age=15, stale-while-revalidate=300");
      return new Response(staleHit.body, { status: 200, headers: h });
    }
    return jsonResponse({ error: "Upstream temporarily unavailable", message: String(err?.message || err) }, 503, 15, "ERROR");
  }
}

async function buildConsensusHumans(origin) {
  const nowUtc = new Date().toISOString();
  const settled = await Promise.allSettled([
    fetchRosterCorquaid(),
    fetchRosterLl2(),
    fetchRosterOpenNotify()
  ]);
  const providers = settled.filter((r) => r.status === "fulfilled").map((r) => r.value);
  const result = reconcileCrew(providers, nowUtc);

  const missionNames = Array.from(new Set(
    result.crew.flatMap((m) => [m.returnSpacecraft, m.launchMission, m.spacecraft]).filter(Boolean)
  ));
  const newsTerms = Array.from(new Set([
    ...missionNames,
    ...result.crew.map((m) => m.expedition).filter(Boolean),
    ...result.crew.map((m) => (m.station === "Tiangong" ? "Tiangong" : "")).filter(Boolean)
  ]));

  const [enrichments, scheduleRes, newsRes] = await Promise.all([
    Promise.all(
      result.crew.map((m) => (m.wikiUrl ? fetchWikipediaSummary(m.wikiUrl) : Promise.resolve({ bio: "", bioShort: "", thumb: "" })))
    ),
    fetchMissionReturnSchedules(missionNames, nowUtc).catch(() => ({})),
    fetchMissionNews(newsTerms, 24).catch(() => [])
  ]);

  const enrichedCrew = enrichCrewWithMissions(result.crew, scheduleRes, newsRes, nowUtc);
  result.crew = enrichedCrew.map((m, idx) => {
    const enr = enrichments[idx];
    const rawImg = enr.thumb || m.imageUrl || "";
    let proxied = "";
    try {
      if (rawImg && ALLOWED_PHOTO_HOSTS.has(new URL(rawImg).hostname)) {
        proxied = `${origin}/v1/photo?u=${encodeURIComponent(rawImg)}`;
      }
    } catch {}
    return {
      ...m,
      bio: m.bio || enr.bio || "",
      bioShort: m.bioShort || enr.bioShort || "",
      imageUrl: proxied || rawImg,
      imageSourceUrl: rawImg
    };
  });
  result.missions = buildMissionsSummary(result.crew);

  return result;
}

async function handlePhotoProxy(request, ctx) {
  const url = new URL(request.url);
  const target = url.searchParams.get("u") || "";
  let parsed;
  try {
    parsed = new URL(target);
  } catch {
    return new Response("Invalid URL", { status: 400, headers: CORS_HEADERS });
  }
  if (!ALLOWED_PHOTO_HOSTS.has(parsed.hostname)) {
    return new Response("Host not allowed", { status: 403, headers: CORS_HEADERS });
  }
  const cache = caches.default;
  const key = new Request(`${url.origin}/__cache/photo?u=${encodeURIComponent(target)}`, { method: "GET" });
  const hit = await cache.match(key);
  if (hit) {
    const h = new Headers(hit.headers);
    h.set("X-Edge-Cache", "HIT");
    return new Response(hit.body, { status: 200, headers: h });
  }
  const res = await fetch(target, {
    headers: { "User-Agent": `WhosInOrbit-OpenAPI/${API_VERSION} (+https://github.com/ioseba/whosinorbit-api)` },
    cf: { cacheTtl: 2592000, cacheEverything: true }
  });
  if (!res.ok) return new Response("Upstream photo unavailable", { status: 502, headers: CORS_HEADERS });
  const body = await res.arrayBuffer();
  const out = new Response(body, {
    status: 200,
    headers: {
      "Content-Type": res.headers.get("content-type") || "image/jpeg",
      "Cache-Control": "public, max-age=2592000, immutable",
      "X-Edge-Cache": "MISS",
      ...CORS_HEADERS
    }
  });
  ctx.waitUntil(cache.put(key, out.clone()));
  return out;
}

async function buildSnapshot(request, ctx, env) {
  const origin = new URL(request.url).origin;
  const crewTtl = Number(env.CREW_TTL_SECONDS || 900);
  const telTtl = Number(env.TELEMETRY_TTL_SECONDS || 15);
  const wxTtl = Number(env.WEATHER_TTL_SECONDS || 600);
  const neoTtl = Number(env.NEO_TTL_SECONDS || 3600);
  const launchTtl = Number(env.LAUNCHES_TTL_SECONDS || 1200);

  const [humansR, telR, wxR, neoR, fbR, launchR] = await Promise.allSettled([
    cachedJson(request, ctx, "/__cache/v3/humans", crewTtl, () => buildConsensusHumans(origin)).then((r) => r.json()),
    cachedJson(request, ctx, "/__cache/v1/tel/25544", telTtl, () => fetchSatelliteTelemetry("25544")).then((r) => r.json()),
    cachedJson(request, ctx, "/__cache/v2/weather", wxTtl, fetchNoaaSpaceWeather).then((r) => r.json()),
    cachedJson(request, ctx, "/__cache/v1/neo", neoTtl, () => fetchJplCloseApproaches(6)).then((r) => r.json()),
    cachedJson(request, ctx, "/__cache/v2/fireballs/6", neoTtl, () => fetchMeteorFireballs(6)).then((r) => r.json()),
    cachedJson(request, ctx, "/__cache/v1/launches", launchTtl, () => fetchUpcomingLaunches(6)).then((r) => r.json())
  ]);

  return {
    api: { name: env.API_NAME || "WhosInOrbit Open Space API", version: API_VERSION, generatedAtUtc: new Date().toISOString() },
    humans: humansR.status === "fulfilled" ? humansR.value : null,
    issTelemetry: telR.status === "fulfilled" ? telR.value : null,
    solarSystem: computeSolarSystemState(new Date()),
    spaceWeather: wxR.status === "fulfilled" ? wxR.value : null,
    closeApproaches: neoR.status === "fulfilled" ? neoR.value : null,
    recentFireballs: fbR.status === "fulfilled" ? fbR.value : null,
    upcomingLaunches: launchR.status === "fulfilled" ? launchR.value : null,
    catalogBenchmark: ORBIT_CATALOG_BENCHMARK,
    compendiumTotals: {
      agencies: EXTENDED_AGENCIES.length,
      weatherSatelliteServices: WEATHER_SATELLITE_SERVICES.length,
      defenseSsaPrograms: DEFENSE_SSA_PROGRAMS.length,
      securitySatelliteFamilies: PUBLIC_SECURITY_SAT_FAMILIES.length,
      aerospaceCompanies: AEROSPACE_COMPANIES.length,
      spaceports: GLOBAL_SPACEPORTS.length,
      deepSpaceMissions: DEEP_SPACE_MISSIONS.length,
      eclipses: ECLIPSES_CALENDAR.length
    }
  };
}

function buildCompendiumIndex(origin) {
  return {
    name: "WhosInOrbit Global Space Compendium",
    version: API_VERSION,
    mcpEndpoint: `${origin}/mcp`,
    openapi: `${origin}/openapi.json`,
    llmsTxt: `${origin}/v1/llms.txt`,
    totals: {
      agenciesAndServices: EXTENDED_AGENCIES.length,
      weatherSatelliteServices: WEATHER_SATELLITE_SERVICES.length,
      defenseSsaPrograms: DEFENSE_SSA_PROGRAMS.length,
      publicSecuritySatFamilies: PUBLIC_SECURITY_SAT_FAMILIES.length,
      aerospaceCompanies: AEROSPACE_COMPANIES.length,
      spaceports: GLOBAL_SPACEPORTS.length,
      flagshipMachines: FLAGSHIP_MACHINES.length,
      deepSpaceMissions: DEEP_SPACE_MISSIONS.length,
      eclipses2026to2030: ECLIPSES_CALENDAR.length,
      celestrakGroups: CELESTRAK_SUPPORTED_GROUPS
    },
    endpoints: {
      live: [
        "/v1/snapshot",
        "/v1/humans",
        "/v1/diff",
        "/v1/stations",
        "/v1/look-angles?lat=40.42&lon=-3.70&norad=25544",
        "/v1/solar-system",
        "/v1/telemetry/25544",
        "/v1/gp/25544",
        "/v1/catalog/satellites?group=weather&limit=20",
        "/v1/weather",
        "/v1/alerts",
        "/v1/neo",
        "/v1/fireballs",
        "/v1/launches"
      ],
      compendium: [
        "/v1/agencies",
        "/v1/weather-services",
        "/v1/defense",
        "/v1/companies",
        "/v1/spaceports",
        "/v1/machines",
        "/v1/missions/deep-space",
        "/v1/eclipses"
      ],
      aiAndEmbeds: [
        "/mcp",
        "/v1/llms.txt",
        "/v1/badge.svg",
        "/openapi.json"
      ]
    },
    note: "All defense/security references strictly reflect publicly disclosed, unclassified programs and satellite families."
  };
}

export default {
  async fetch(request, env, ctx) {
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS_HEADERS });
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, "") || "/";
    const origin = url.origin;

    const crewTtl = Number(env.CREW_TTL_SECONDS || 900);
    const telTtl = Math.max(30, Number(env.TELEMETRY_TTL_SECONDS || 30));
    const wxTtl = Number(env.WEATHER_TTL_SECONDS || 600);
    const neoTtl = Number(env.NEO_TTL_SECONDS || 3600);
    const launchTtl = Number(env.LAUNCHES_TTL_SECONDS || 1200);

    try {
      if (path === "/favicon.ico") {
        return Response.redirect("https://whosinorbit.com/favicon.ico", 301);
      }
      if (path === "/.well-known/openai-apps-challenge") {
        const token = String(env.OPENAI_APPS_CHALLENGE || "el3qWj08TpO6hL_puK0sK6D-43MV89rc2K-8VMurWhY").trim();
        return new Response(token, {
          headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", ...CORS_HEADERS }
        });
      }

      // Remote MCP Server (GET returns manifest, POST handles JSON-RPC 2.0)
      if (path === "/mcp") {
        if (request.method === "GET") {
          return jsonResponse({ ...MCP_SERVER_INFO, transport: "http-jsonrpc", endpoint: `${origin}/mcp`, tools: MCP_TOOLS }, 200, 300, "STATIC");
        }
        if (request.method !== "POST") {
          return jsonResponse({ error: "Use GET for manifest or POST for JSON-RPC 2.0" }, 405, 60, "BYPASS");
        }
        const body = await request.json().catch(() => null);
        const reply = await handleMcpRequest(body, {
          get_humans_in_space: async ({ station, country, mission }) => {
            const humans = await (await cachedJson(request, ctx, "/__cache/v3/humans", crewTtl, () => buildConsensusHumans(origin))).json();
            const ms = mission ? String(mission).toLowerCase() : "";
            const crew = (humans.crew || []).filter((m) =>
              (!station || m.station.toLowerCase() === String(station).toLowerCase()) &&
              (!country || m.countryCode === String(country).toUpperCase()) &&
              (!ms || `${m.launchMission || ""} ${m.returnSpacecraft || ""} ${m.spacecraft || ""} ${m.expedition || ""}`.toLowerCase().includes(ms))
            );
            return { totalHumans: humans.totalHumans, overallConfidence: humans.overallConfidence, filteredCount: crew.length, missions: humans.missions || [], crew };
          },
          get_space_snapshot: async () => buildSnapshot(request, ctx, env),
          get_space_weather_and_alerts: async () => {
            const [wx, alerts] = await Promise.all([
              cachedJson(request, ctx, "/__cache/v2/weather", wxTtl, fetchNoaaSpaceWeather).then((r) => r.json()),
              cachedJson(request, ctx, "/__cache/v2/alerts/8", wxTtl, () => fetchNoaaAlerts(8)).then((r) => r.json())
            ]);
            return { weather: wx, alerts };
          },
          get_fireballs_and_neos: async ({ limit = 6 }) => {
            const n = Math.min(Math.max(Number(limit) || 6, 1), 15);
            const [neo, fireballs] = await Promise.all([
              cachedJson(request, ctx, `/__cache/v1/neo/${n}`, neoTtl, () => fetchJplCloseApproaches(n)).then((r) => r.json()),
              cachedJson(request, ctx, `/__cache/v2/fireballs/${n}`, neoTtl, () => fetchMeteorFireballs(n)).then((r) => r.json())
            ]);
            return { closeApproaches: neo, fireballs };
          },
          get_satellite_look_angles: async ({ lat, lon, norad = "25544" }) => {
            const id = String(norad).replace(/[^0-9]/g, "") || "25544";
            const tel = await (await cachedJson(request, ctx, `/__cache/v1/tel/${id}`, telTtl, () => fetchSatelliteTelemetry(id))).json();
            return { spacecraft: tel, ...computeLookAngles(Number(lat), Number(lon), tel.latitude, tel.longitude, tel.altitudeKm) };
          },
          get_satellite_catalog_group: async ({ group = "stations", limit = 15 }) => {
            const safeGroup = CELESTRAK_SUPPORTED_GROUPS.includes(group) ? group : "stations";
            const safeLimit = Math.min(Math.max(Number(limit) || 15, 1), 50);
            return cachedJson(request, ctx, `/__cache/v2/cat/${safeGroup}/${safeLimit}`, 3600, () => fetchCelesTrakGroup(safeGroup, safeLimit)).then((r) => r.json());
          },
          search_space_agencies_and_companies: async ({ country, type, sector }) => {
            const cc = country ? String(country).toUpperCase() : "";
            const t = type ? String(type).toLowerCase() : "";
            const s = sector ? String(sector).toLowerCase() : "";
            return {
              agencies: EXTENDED_AGENCIES.filter((a) => (!cc || a.country.includes(cc)) && (!t || a.type === t)),
              companies: AEROSPACE_COMPANIES.filter((c) => (!cc || c.country.includes(cc)) && (!s || c.sector === s))
            };
          },
          get_weather_and_defense_programs: async ({ country }) => {
            const cc = country ? String(country).toUpperCase() : "";
            return {
              weatherServices: WEATHER_SATELLITE_SERVICES.filter((w) => !cc || w.country.includes(cc)),
              defenseSsaPrograms: DEFENSE_SSA_PROGRAMS.filter((d) => !cc || d.country.includes(cc)),
              publicSecuritySatFamilies: PUBLIC_SECURITY_SAT_FAMILIES.filter((f) => !cc || f.country.includes(cc))
            };
          },
          get_deep_space_missions: async ({ status, target }) => {
            const st = status ? String(status).toLowerCase() : "";
            const tg = target ? String(target).toLowerCase() : "";
            return {
              missions: DEEP_SPACE_MISSIONS.filter((m) => (!st || m.status === st) && (!tg || m.target.toLowerCase().includes(tg)))
            };
          },
          get_dsn_live_telemetry: async () => cachedJson(request, ctx, "/__cache/v1/dsn", 30, fetchDeepSpaceNetwork).then((r) => r.json()),
          get_solar_system_ephemeris: async () => cachedJson(request, ctx, "/__cache/v1/ephemeris", 21600, fetchSolarSystemEphemeris).then((r) => r.json())
        });
        return jsonResponse(reply, 200, 0, "BYPASS");
      }

      if (path === "/favicon.ico") {
        return Response.redirect("https://whosinorbit.com/favicon.ico", 301);
      }
      if (path === "/sitemap.xml") {
        return Response.redirect("https://whosinorbit.com/sitemap.xml", 301);
      }
      if (path === "/robots.txt") {
        return new Response("User-agent: *\nAllow: /\n", { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=86400", ...CORS_HEADERS } });
      }
      if (path === "/" || path === "/docs") {
        return new Response(renderDocsHtml(origin), { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=300", ...CORS_HEADERS } });
      }
      if (path === "/openapi.json") return jsonResponse(openapiSpec, 200, 3600, "STATIC");
      if (path === "/v1/compendium") return jsonResponse(buildCompendiumIndex(origin), 200, 3600, "STATIC");
      if (path === "/v1/photo") return handlePhotoProxy(request, ctx);

      if (path === "/v1/humans") {
        const humans = await (await cachedJson(request, ctx, "/__cache/v3/humans", crewTtl, () => buildConsensusHumans(origin))).json();
        const stFilter = (url.searchParams.get("station") || "").toLowerCase();
        const ccFilter = (url.searchParams.get("country") || "").toUpperCase();
        const msFilter = (url.searchParams.get("mission") || "").toLowerCase();
        if (!stFilter && !ccFilter && !msFilter) return jsonResponse(humans, 200, crewTtl, "HIT");
        const filtered = (humans.crew || []).filter((m) =>
          (!stFilter || m.station.toLowerCase() === stFilter) &&
          (!ccFilter || m.countryCode === ccFilter) &&
          (!msFilter || `${m.launchMission || ""} ${m.returnSpacecraft || ""} ${m.spacecraft || ""} ${m.expedition || ""}`.toLowerCase().includes(msFilter))
        );
        return jsonResponse({ ...humans, filter: { station: stFilter || null, country: ccFilter || null, mission: msFilter || null }, filteredCount: filtered.length, crew: filtered }, 200, 60, "FILTERED");
      }

      if (path === "/v1/diff") {
        const humans = await (await cachedJson(request, ctx, "/__cache/v3/humans", crewTtl, () => buildConsensusHumans(origin))).json();
        return jsonResponse({
          updatedAtUtc: humans.updatedAtUtc,
          totalConfirmed: humans.totalHumans,
          overallConfidence: humans.overallConfidence,
          providersResponded: humans.providersResponded,
          providerCounts: humans.providerCounts,
          excludedNonHumans: humans.excludedNonHumans,
          discrepanciesCount: (humans.discrepancies || []).length,
          discrepancies: humans.discrepancies || []
        }, 200, 300, "DERIVED");
      }

      if (path === "/v1/stations") {
        const humans = await (await cachedJson(request, ctx, "/__cache/v3/humans", crewTtl, () => buildConsensusHumans(origin))).json();
        const enriched = SPACE_STATIONS.map((s) => ({
          ...s,
          crewCount: (humans.crew || []).filter((m) => m.station.toLowerCase() === s.id).length
        }));
        return jsonResponse({ updatedAtUtc: humans.updatedAtUtc, stations: enriched }, 200, crewTtl, "DERIVED");
      }

      if (path === "/v1/look-angles") {
        const lat = Number(url.searchParams.get("lat"));
        const lon = Number(url.searchParams.get("lon"));
        const norad = String(url.searchParams.get("norad") || "25544").replace(/[^0-9]/g, "") || "25544";
        if (!Number.isFinite(lat) || !Number.isFinite(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
          return jsonResponse({ error: "Provide valid lat (-90..90) and lon (-180..180) query parameters. Example: /v1/look-angles?lat=40.42&lon=-3.70&norad=25544" }, 400, 60, "BYPASS");
        }
        const tel = await (await cachedJson(request, ctx, `/__cache/v1/tel/${norad}`, telTtl, () => fetchSatelliteTelemetry(norad))).json();
        const angles = computeLookAngles(lat, lon, tel.latitude, tel.longitude, tel.altitudeKm);
        return jsonResponse({ spacecraft: tel, ...angles }, 200, telTtl, "LIVE");
      }

      if (path === "/v1/solar-system") return jsonResponse(computeSolarSystemState(new Date()), 200, 60, "LIVE");

      if (path === "/v1/eclipses") {
        const typeFilter = (url.searchParams.get("type") || "").toLowerCase();
        const items = typeFilter ? ECLIPSES_CALENDAR.filter((e) => e.type === typeFilter) : ECLIPSES_CALENDAR;
        return jsonResponse({ count: items.length, eclipses: items }, 200, 86400, "STATIC");
      }

      if (path === "/v1/agencies") {
        const ccFilter = (url.searchParams.get("country") || "").toUpperCase();
        const typeFilter = (url.searchParams.get("type") || "").toLowerCase();
        const regFilter = (url.searchParams.get("region") || "").toLowerCase();
        const items = EXTENDED_AGENCIES.filter((a) =>
          (!ccFilter || a.country === ccFilter) &&
          (!typeFilter || a.type === typeFilter) &&
          (!regFilter || a.region.toLowerCase().includes(regFilter))
        );
        return jsonResponse({ count: items.length, agencies: items }, 200, 86400, "STATIC");
      }

      if (path === "/v1/weather-services") {
        const ccFilter = (url.searchParams.get("country") || "").toUpperCase();
        const orbitFilter = (url.searchParams.get("orbit") || "").toUpperCase();
        const items = WEATHER_SATELLITE_SERVICES.filter((w) =>
          (!ccFilter || w.country.includes(ccFilter)) &&
          (!orbitFilter || w.orbit.includes(orbitFilter))
        );
        return jsonResponse({ count: items.length, services: items }, 200, 86400, "STATIC");
      }

      if (path === "/v1/defense") {
        const ccFilter = (url.searchParams.get("country") || "").toUpperCase();
        return jsonResponse({
          note: "Strictly public, unclassified space safety, planetary defense, SSA and satellite families.",
          ssaPrograms: DEFENSE_SSA_PROGRAMS.filter((d) => !ccFilter || d.country.includes(ccFilter)),
          satelliteFamilies: PUBLIC_SECURITY_SAT_FAMILIES.filter((f) => !ccFilter || f.country.includes(ccFilter))
        }, 200, 86400, "STATIC");
      }

      if (path === "/v1/companies") {
        const ccFilter = (url.searchParams.get("country") || "").toUpperCase();
        const sectorFilter = (url.searchParams.get("sector") || "").toLowerCase();
        const items = AEROSPACE_COMPANIES.filter((c) =>
          (!ccFilter || c.country.includes(ccFilter)) &&
          (!sectorFilter || c.sector === sectorFilter)
        );
        return jsonResponse({ count: items.length, companies: items }, 200, 86400, "STATIC");
      }

      if (path === "/v1/missions/deep-space") {
        const statusFilter = (url.searchParams.get("status") || "").toLowerCase();
        const targetFilter = (url.searchParams.get("target") || "").toLowerCase();
        const items = DEEP_SPACE_MISSIONS.filter((m) =>
          (!statusFilter || m.status === statusFilter) &&
          (!targetFilter || m.target.toLowerCase().includes(targetFilter))
        );
        return jsonResponse({ count: items.length, missions: items }, 200, 86400, "STATIC");
      }

      if (path === "/v1/catalog/satellites") {
        const rawGroup = (url.searchParams.get("group") || "stations").toLowerCase();
        if (!CELESTRAK_SUPPORTED_GROUPS.includes(rawGroup)) {
          return jsonResponse({ error: "Unsupported group", supportedGroups: CELESTRAK_SUPPORTED_GROUPS }, 400, 60, "BYPASS");
        }
        const limit = Math.min(Math.max(Number(url.searchParams.get("limit")) || 20, 1), 100);
        return cachedJson(request, ctx, `/__cache/v2/cat/${rawGroup}/${limit}`, 3600, () => fetchCelesTrakGroup(rawGroup, limit));
      }

      if (path.startsWith("/v1/telemetry/")) {
        const norad = path.split("/").pop();
        return cachedJson(request, ctx, `/__cache/v1/tel/${norad}`, telTtl, () => fetchSatelliteTelemetry(norad));
      }
      if (path.startsWith("/v1/gp/")) {
        const norad = path.split("/").pop();
        return cachedJson(request, ctx, `/__cache/v1/gp/${norad}`, 21600, () => fetchCelesTrakGp(norad));
      }
      if (path === "/v1/dsn") return cachedJson(request, ctx, "/__cache/v1/dsn", 30, fetchDeepSpaceNetwork);
      if (path === "/v1/ephemeris") return cachedJson(request, ctx, "/__cache/v1/ephemeris", 21600, fetchSolarSystemEphemeris);
      if (path === "/v1/stars") return jsonResponse(getStarCatalog(), 200, 86400, "STATIC");
      if (path === "/v1/weather") return cachedJson(request, ctx, "/__cache/v2/weather", wxTtl, fetchNoaaSpaceWeather);
      if (path === "/v1/alerts") {
        const limit = Math.min(Math.max(Number(url.searchParams.get("limit")) || 12, 1), 30);
        return cachedJson(request, ctx, `/__cache/v2/alerts/${limit}`, wxTtl, () => fetchNoaaAlerts(limit));
      }
      if (path === "/v1/fireballs") {
        const limit = Math.min(Math.max(Number(url.searchParams.get("limit")) || 10, 1), 25);
        return cachedJson(request, ctx, `/__cache/v2/fireballs/${limit}`, neoTtl, () => fetchMeteorFireballs(limit));
      }
      if (path === "/v1/neo") return cachedJson(request, ctx, "/__cache/v1/neo", neoTtl, () => fetchJplCloseApproaches(8));
      if (path === "/v1/launches") return cachedJson(request, ctx, "/__cache/v1/launches", launchTtl, () => fetchUpcomingLaunches(10));

      if (path === "/v1/spaceports") {
        const ccFilter = (url.searchParams.get("country") || "").toUpperCase();
        const items = ccFilter ? GLOBAL_SPACEPORTS.filter((s) => s.country === ccFilter) : GLOBAL_SPACEPORTS;
        return jsonResponse({ count: items.length, spaceports: items }, 200, 86400, "STATIC");
      }
      if (path === "/v1/machines") {
        const catFilter = (url.searchParams.get("category") || "").toLowerCase();
        const items = catFilter ? FLAGSHIP_MACHINES.filter((m) => m.category === catFilter) : FLAGSHIP_MACHINES;
        return jsonResponse({ benchmark: ORBIT_CATALOG_BENCHMARK, count: items.length, machines: items }, 200, 86400, "STATIC");
      }
      if (path === "/v1/snapshot") {
        const snap = await buildSnapshot(request, ctx, env);
        return jsonResponse(snap, 200, 60, "LIVE");
      }
      if (path === "/v1/badge.svg") {
        const humans = await (await cachedJson(request, ctx, "/__cache/v3/humans", crewTtl, () => buildConsensusHumans(origin))).json();
        return new Response(renderBadgeSvg(humans), { headers: { "Content-Type": "image/svg+xml; charset=utf-8", "Cache-Control": `public, max-age=${crewTtl}`, ...CORS_HEADERS } });
      }
      if (path === "/v1/llms.txt" || path === "/llms.txt") {
        const snap = await buildSnapshot(request, ctx, env);
        return new Response(renderLlmsTxt(origin, snap), { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=300", ...CORS_HEADERS } });
      }
      return jsonResponse({ error: "Not found", docs: `${origin}/docs`, compendium: `${origin}/v1/compendium`, mcp: `${origin}/mcp` }, 404, 60, "MISS");
    } catch (err) {
      return jsonResponse({ error: "Upstream fetch error", message: String(err?.message || err) }, 502, 15, "ERROR");
    }
  }
};
