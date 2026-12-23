// WhosInOrbit Open Space API — Cloudflare Workers entrypoint
// Unifies multi-source consensus crew tracking, telemetry, GP elements, space weather,
// Near-Earth Objects, launches, spaceports, machines, OpenAPI 3.1, and AI/LLM feeds.

import { reconcileCrew } from "./consensus.js";
import {
  fetchCelesTrakGp,
  fetchJplCloseApproaches,
  fetchNoaaSpaceWeather,
  fetchRosterCorquaid,
  fetchRosterLl2,
  fetchRosterOpenNotify,
  fetchSatelliteTelemetry,
  fetchUpcomingLaunches,
  fetchWikipediaSummary
} from "./providers.js";
import { FLAGSHIP_MACHINES, GLOBAL_SPACEPORTS, ORBIT_CATALOG_BENCHMARK, SPACE_STATIONS } from "./catalog.js";
import { renderBadgeSvg, renderDocsHtml, renderLlmsTxt } from "./docs.js";
import openapiSpec from "../openapi.json" with { type: "json" };

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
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
  const hit = await cache.match(key);
  if (hit) {
    const h = new Headers(hit.headers);
    h.set("X-Edge-Cache", "HIT");
    return new Response(hit.body, { status: 200, headers: h });
  }
  const data = await builder();
  const res = jsonResponse(data, 200, ttlSeconds, "MISS");
  ctx.waitUntil(cache.put(key, res.clone()));
  return res;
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

  // Enrich with official Wikipedia summaries and fast 330px Edge-proxied thumbnails
  const enrichments = await Promise.all(
    result.crew.map((m) => (m.wikiUrl ? fetchWikipediaSummary(m.wikiUrl) : Promise.resolve({ bio: "", bioShort: "", thumb: "" })))
  );
  result.crew = result.crew.map((m, idx) => {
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
    headers: { "User-Agent": "WhosInOrbit-OpenAPI/1.0 (+https://github.com/whosinorbit/whosinorbit-api)" },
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

  const [humansR, telR, wxR, neoR, launchR] = await Promise.allSettled([
    cachedJson(request, ctx, "/__cache/v1/humans", crewTtl, () => buildConsensusHumans(origin)).then((r) => r.json()),
    cachedJson(request, ctx, "/__cache/v1/telemetry/25544", telTtl, () => fetchSatelliteTelemetry("25544")).then((r) => r.json()),
    cachedJson(request, ctx, "/__cache/v1/weather", wxTtl, fetchNoaaSpaceWeather).then((r) => r.json()),
    cachedJson(request, ctx, "/__cache/v1/neo", neoTtl, () => fetchJplCloseApproaches(6)).then((r) => r.json()),
    cachedJson(request, ctx, "/__cache/v1/launches", launchTtl, () => fetchUpcomingLaunches(6)).then((r) => r.json())
  ]);

  return {
    api: { name: env.API_NAME || "WhosInOrbit Open Space API", version: env.API_VERSION || "1.0.0", generatedAtUtc: new Date().toISOString() },
    humans: humansR.status === "fulfilled" ? humansR.value : null,
    issTelemetry: telR.status === "fulfilled" ? telR.value : null,
    spaceWeather: wxR.status === "fulfilled" ? wxR.value : null,
    closeApproaches: neoR.status === "fulfilled" ? neoR.value : null,
    upcomingLaunches: launchR.status === "fulfilled" ? launchR.value : null,
    catalogBenchmark: ORBIT_CATALOG_BENCHMARK
  };
}

export default {
  async fetch(request, env, ctx) {
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS_HEADERS });
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, "") || "/";
    const origin = url.origin;

    const crewTtl = Number(env.CREW_TTL_SECONDS || 900);
    const telTtl = Number(env.TELEMETRY_TTL_SECONDS || 15);
    const wxTtl = Number(env.WEATHER_TTL_SECONDS || 600);
    const neoTtl = Number(env.NEO_TTL_SECONDS || 3600);
    const launchTtl = Number(env.LAUNCHES_TTL_SECONDS || 1200);

    try {
      if (path === "/" || path === "/docs") {
        return new Response(renderDocsHtml(origin), { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=300", ...CORS_HEADERS } });
      }
      if (path === "/openapi.json") return jsonResponse(openapiSpec, 200, 3600, "STATIC");
      if (path === "/v1/photo") return handlePhotoProxy(request, ctx);
      if (path === "/v1/humans") return cachedJson(request, ctx, "/__cache/v1/humans", crewTtl, () => buildConsensusHumans(origin));
      if (path === "/v1/stations") {
        const humans = await (await cachedJson(request, ctx, "/__cache/v1/humans", crewTtl, () => buildConsensusHumans(origin))).json();
        const enriched = SPACE_STATIONS.map((s) => ({
          ...s,
          crewCount: (humans.crew || []).filter((m) => m.station.toLowerCase() === s.id).length
        }));
        return jsonResponse({ updatedAtUtc: humans.updatedAtUtc, stations: enriched }, 200, crewTtl, "DERIVED");
      }
      if (path.startsWith("/v1/telemetry/")) {
        const norad = path.split("/").pop();
        return cachedJson(request, ctx, `/__cache/v1/telemetry/${norad}`, telTtl, () => fetchSatelliteTelemetry(norad));
      }
      if (path.startsWith("/v1/gp/")) {
        const norad = path.split("/").pop();
        return cachedJson(request, ctx, `/__cache/v1/gp/${norad}`, 3600, () => fetchCelesTrakGp(norad));
      }
      if (path === "/v1/weather") return cachedJson(request, ctx, "/__cache/v1/weather", wxTtl, fetchNoaaSpaceWeather);
      if (path === "/v1/neo") return cachedJson(request, ctx, "/__cache/v1/neo", neoTtl, () => fetchJplCloseApproaches(8));
      if (path === "/v1/launches") return cachedJson(request, ctx, "/__cache/v1/launches", launchTtl, () => fetchUpcomingLaunches(10));
      if (path === "/v1/spaceports") return jsonResponse({ count: GLOBAL_SPACEPORTS.length, spaceports: GLOBAL_SPACEPORTS }, 200, 86400, "STATIC");
      if (path === "/v1/machines") return jsonResponse({ benchmark: ORBIT_CATALOG_BENCHMARK, count: FLAGSHIP_MACHINES.length, machines: FLAGSHIP_MACHINES }, 200, 86400, "STATIC");
      if (path === "/v1/snapshot") {
        const snap = await buildSnapshot(request, ctx, env);
        return jsonResponse(snap, 200, 60, "LIVE");
      }
      if (path === "/v1/badge.svg") {
        const humans = await (await cachedJson(request, ctx, "/__cache/v1/humans", crewTtl, () => buildConsensusHumans(origin))).json();
        return new Response(renderBadgeSvg(humans), { headers: { "Content-Type": "image/svg+xml; charset=utf-8", "Cache-Control": `public, max-age=${crewTtl}`, ...CORS_HEADERS } });
      }
      if (path === "/v1/llms.txt" || path === "/llms.txt") {
        const snap = await buildSnapshot(request, ctx, env);
        return new Response(renderLlmsTxt(origin, snap), { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=300", ...CORS_HEADERS } });
      }
      return jsonResponse({ error: "Not found", docs: `${origin}/docs`, openapi: `${origin}/openapi.json` }, 404, 60, "MISS");
    } catch (err) {
      return jsonResponse({ error: "Upstream fetch error", message: String(err?.message || err) }, 502, 15, "ERROR");
    }
  }
};
