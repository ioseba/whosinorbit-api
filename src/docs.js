// Interactive Orbital Sapphire API docs (/docs), embeddable SVG badge, and /v1/llms.txt renderer.

export function renderBadgeSvg(humans) {
  const count = Number.isFinite(Number(humans?.totalHumans)) ? Number(humans.totalHumans) : 0;
  const conf = Number.isFinite(Number(humans?.overallConfidence)) ? `${Math.round(humans.overallConfidence * 100)}%` : "live";
  const label = "humans in space";
  const value = `${count} · ${conf}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="212" height="24" role="img" aria-label="${label}: ${value}">
  <rect width="212" height="24" rx="4" fill="#050a14" stroke="#1e2f4a"/>
  <circle cx="12" cy="12" r="3.5" fill="#38bdf8"/>
  <text x="23" y="16" fill="#c5d4e8" font-family="ui-sans-serif,system-ui,sans-serif" font-size="11">${label}</text>
  <rect x="128" y="2" width="82" height="20" rx="3" fill="#0b1526"/>
  <text x="169" y="16" text-anchor="middle" fill="#7dd3fc" font-family="ui-monospace,monospace" font-size="11" font-weight="600">${value}</text>
</svg>`;
}

export function renderLlmsTxt(origin, snapshot) {
  const humans = snapshot?.humans;
  const crewLines = (humans?.crew || [])
    .map((m) => {
      const since = m.launchedUtc ? `since ${m.launchedUtc.slice(0, 10)}` : "launch TBD";
      const days = Number.isFinite(m.currentMissionDays) ? `day ${m.currentMissionDays}` : "day n/a";
      const route = m.returnSpacecraft && m.launchMission && m.returnStatus === "extended"
        ? `${m.launchMission} -> ${m.returnSpacecraft} (extended)`
        : (m.returnSpacecraft || m.spacecraft || m.station);
      const ret = m.expectedReturnText || m.expectedReturnDate || "return TBD";
      const career = Number.isFinite(m.careerDaysInSpace) ? `, career ${m.careerDaysInSpace}d` : "";
      return `- ${m.name} (${m.countryCode}, ${m.agency}) — ${m.role} aboard ${m.station} | ${route} | ${since} (${days}${career}) | est. return: ${ret} [confidence ${m.confidence}]`;
    })
    .join("\n");
  const w = snapshot?.spaceWeather;
  const tel = snapshot?.issTelemetry;
  const neo = snapshot?.closeApproaches?.objects?.[0];
  const fb = snapshot?.recentFireballs?.events?.[0];
  const t = snapshot?.compendiumTotals;
  return `# WhosInOrbit Global Space Compendium API (v2.1.0)
Web Platform: https://whosinorbit.com (Live Crew: https://whosinorbit.com/astronauts | ISS: https://whosinorbit.com/iss | Observatory: https://whosinorbit.com/observatorio | Space Economy: https://whosinorbit.com/economy | Daily Briefing: https://whosinorbit.com/briefing)
Base URL: ${origin}
Remote MCP Server: ${origin}/mcp (HTTP JSON-RPC 2.0, 11 tools)
OpenAPI 3.1: ${origin}/openapi.json
Compendium Index: ${origin}/v1/compendium

## Live Unified Snapshot
- Humans in space: **${humans?.totalHumans ?? 0}** (confidence: ${humans?.overallConfidence ?? 0}, providers: ${(humans?.providersResponded || []).join(", ")})
- Excluded non-humans: ${(humans?.excludedNonHumans || []).join(", ") || "none"}
- ISS telemetry: ${tel ? `${tel.latitude}, ${tel.longitude} | alt ${tel.altitudeKm} km | ${tel.velocityKmh} km/h` : "unavailable"}
- Space weather: ${w ? `Kp ${w.kpIndex} (${w.geomagneticStatus}) | solar wind ${w.solarWindSpeedKms} km/s | flare ${w.latestSolarFlare?.maxClass || "quiet"} | ${w.activeAlertsCount ?? 0} alerts` : "unavailable"}
- Next close approach: ${neo ? `${neo.designation} at ${neo.distanceLunar} lunar distances (${neo.approachTimeUtc})` : "unavailable"}
- Latest meteor fireball: ${fb ? `${fb.dateUtc} (${fb.impactEnergyKt} kt)` : "unavailable"}
- Compendium totals: ${t ? `${t.agencies} agencies, ${t.weatherSatelliteServices} weather/EO services, ${t.defenseSsaPrograms} SSA/defense networks, ${t.aerospaceCompanies} companies, ${t.spaceports} spaceports, ${t.deepSpaceMissions} deep-space missions` : "loaded"}

## Current Verified Crew
${crewLines || "- unavailable"}

## Endpoints
- GET ${origin}/v1/compendium
- GET ${origin}/v1/snapshot
- GET ${origin}/v1/humans
- GET ${origin}/v1/diff
- GET ${origin}/v1/stations
- GET ${origin}/v1/look-angles?lat=40.42&lon=-3.70&norad=25544
- GET ${origin}/v1/solar-system
- GET ${origin}/v1/telemetry/25544
- GET ${origin}/v1/gp/25544
- GET ${origin}/v1/catalog/satellites?group=weather&limit=20
- GET ${origin}/v1/dsn
- GET ${origin}/v1/ephemeris
- GET ${origin}/v1/stars
- GET ${origin}/v1/weather
- GET ${origin}/v1/alerts
- GET ${origin}/v1/neo
- GET ${origin}/v1/fireballs
- GET ${origin}/v1/launches
- GET ${origin}/v1/agencies
- GET ${origin}/v1/weather-services
- GET ${origin}/v1/defense
- GET ${origin}/v1/companies
- GET ${origin}/v1/spaceports
- GET ${origin}/v1/machines
- GET ${origin}/v1/missions/deep-space
- GET ${origin}/v1/eclipses
- POST ${origin}/mcp
- GET ${origin}/v1/badge.svg
- GET ${origin}/openapi.json
`;
}

export function renderDocsHtml(origin) {
  const endpoints = [
    ["GET", "/v1/compendium", "Meta index of every live feed, curated space compendium dataset, counts & MCP endpoint."],
    ["GET", "/v1/snapshot", "One-call unified snapshot: crew + ISS + solar system + NOAA weather/alerts + NEOs + fireballs + launches."],
    ["GET", "/v1/humans", "Consensus-reconciled humans in space (?station=ISS, ?country=US, ?mission=Crew-13) with launch UTC, mission elapsed counter, career days, EVA time, return spacecraft, estimated return date, and mission news."],
    ["GET", "/v1/diff", "Lightweight consensus audit & stale-source discrepancy feed for monitoring bots."],
    ["GET", "/v1/stations", "Active crewed stations (ISS, Tiangong) enriched with live crew counts."],
    ["GET", "/v1/look-angles?lat=&lon=", "Observer azimuth, compass, elevation, slant range & horizon visibility for any spacecraft."],
    ["GET", "/v1/solar-system", "Subsolar point, Moon phase & illumination %, continuous human spaceflight streak & ISS orbits."],
    ["GET", "/v1/telemetry/:norad", "Live satellite position, altitude, velocity, footprint & visibility (default 25544 ISS)."],
    ["GET", "/v1/gp/:norad", "Live CelesTrak GP orbital elements for a NORAD catalog ID (includes meanAnomalyDeg & bstar)."],
    ["GET", "/v1/catalog/satellites?group=", "Live CelesTrak GP groups: weather, military, stations, gps-ops, galileo, beidou, geo, starlink, last-30-days."],
    ["GET", "/v1/dsn", "Live NASA Deep Space Network dish telemetry (Goldstone, Madrid, Canberra) & active spacecraft radio links."],
    ["GET", "/v1/ephemeris", "Live JPL Horizons heliocentric state vectors for 8 planets & 16 deep-space/interstellar probes."],
    ["GET", "/v1/stars", "Bright J2000 star catalog and constellation polyline pairs for 3D sky rendering."],
    ["GET", "/v1/weather", "Live NOAA SWPC Kp index, solar wind, R/S/G storm scales, latest GOES flare & active alert count."],
    ["GET", "/v1/alerts", "Live NOAA SWPC geomagnetic, radiation & radio blackout alert bulletins."],
    ["GET", "/v1/neo", "Upcoming Near-Earth Object asteroid close approaches from NASA/JPL CNEOS CAD."],
    ["GET", "/v1/fireballs", "Recent global atmospheric meteor & bolide fireball detections from NASA/JPL CNEOS."],
    ["GET", "/v1/launches", "Upcoming global orbital rocket launches."],
    ["GET", "/v1/agencies", "41 global space, meteorological & defense agencies (?country=, ?type=, ?region=)."],
    ["GET", "/v1/weather-services", "18 national/regional meteorological & Earth Observation satellite programs (?country=, ?orbit=)."],
    ["GET", "/v1/defense", "Public Space Situational Awareness, planetary defense & unclassified security satellite families."],
    ["GET", "/v1/companies", "51 aerospace launch, satellite, propulsion, EO, ground & servicing companies (?country=, ?sector=)."],
    ["GET", "/v1/spaceports", "14 major global spaceports (?country=US) with coordinates, inclinations & rockets."],
    ["GET", "/v1/machines", "Curated flagship stations, telescopes, constellations & probes (?category=telescope)."],
    ["GET", "/v1/missions/deep-space", "Active & en-route deep-space, planetary & solar missions (?status=, ?target=)."],
    ["GET", "/v1/eclipses", "2026–2030 solar & lunar eclipses calendar (?type=solar|lunar)."],
    ["POST", "/mcp", "Remote Model Context Protocol (MCP) JSON-RPC 2.0 server with 11 live space tools."],
    ["GET", "/v1/photo?u=<url>", "Allowlisted cached (30d) image proxy avoiding Wikimedia HTTP 429 rate limits."],
    ["GET", "/v1/badge.svg", "Embeddable Orbital Sapphire SVG status badge with live count & confidence score."],
    ["GET", "/v1/llms.txt", "AI-agent ready live Markdown summary."],
    ["GET", "/openapi.json", "OpenAPI 3.1.0 machine-readable specification."]
  ];

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="theme-color" content="#050a14">
  <title>WhosInOrbit Open Space API v2.1.0 — Docs</title>
  <meta name="description" content="Open-source zero-key global space API and remote MCP server powering WhosInOrbit (whosinorbit.com): live astronauts, ISS, NASA DSN, JPL Horizons, NOAA Kp, and CelesTrak.">
  <link rel="canonical" href="${origin}/docs">
  <style>
    :root{--bg:#050a14;--bg2:#0b1526;--ink:#f2f6fc;--ink2:#c5d4e8;--muted:#8899ae;--line:#1e2f4a;--accent:#38bdf8;--accent-hi:#7dd3fc;--accent-ink:#050a14;--indigo:#6366f1}
    *{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font-family:system-ui,-apple-system,sans-serif;line-height:1.5}
    .wrap{max-width:1080px;margin:0 auto;padding:40px 20px}
    .brand{display:flex;align-items:center;gap:12px;margin-bottom:12px}
    h1{font-size:2.2rem;font-weight:400;margin:0;letter-spacing:-.02em}
    .lead{color:var(--ink2);max-width:68ch;margin:0 0 24px}
    .row{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:28px}
    .btn{padding:10px 16px;border-radius:999px;background:var(--accent);color:var(--accent-ink);text-decoration:none;font-weight:600;font-size:.9rem}
    .btn:hover{background:var(--accent-hi)}
    .btn-line{padding:10px 16px;border-radius:999px;border:1px solid var(--line);color:var(--ink);text-decoration:none;font-size:.9rem}
    .btn-line:hover{border-color:var(--accent);color:var(--accent-hi)}
    table{width:100%;border-collapse:collapse;background:var(--bg2);border:1px solid var(--line);font-size:.9rem}
    th,td{padding:11px 13px;border-bottom:1px solid var(--line);text-align:left;vertical-align:top}
    th{color:var(--muted);font-weight:500;font-size:.76rem;text-transform:uppercase;letter-spacing:.04em}
    .method{color:var(--accent);font-family:ui-monospace,monospace;font-weight:600}
    .path{font-family:ui-monospace,monospace;color:var(--ink);text-decoration:none}
    .path:hover{color:var(--accent-hi)}
    pre{background:var(--bg2);border:1px solid var(--line);padding:16px;overflow:auto;font-size:.82rem;color:var(--ink2)}
    footer{margin-top:32px;color:var(--muted);font-size:.84rem;border-top:1px solid var(--line);padding-top:16px}
    footer a{color:var(--accent);text-decoration:none}
  </style>
</head>
<body>
  <div class="wrap">
    <div class="brand">
      <svg viewBox="0 0 256 256" width="40" height="40" aria-hidden="true">
        <rect width="256" height="256" rx="52" fill="#0b1526" stroke="#1e2f4a" stroke-width="6"/>
        <path d="M 14 212 Q 128 140 242 212" fill="none" stroke="#38bdf8" stroke-width="12" stroke-linecap="round"/>
        <path d="M 52 198 C 82 146 122 108 168 86" fill="none" stroke="#7dd3fc" stroke-width="10" stroke-linecap="round"/>
        <path d="M 114 40 Q 115.8 54.2 130 56 Q 115.8 57.8 114 72 Q 112.2 57.8 98 56 Q 112.2 54.2 114 40 Z" fill="#f2f6fc"/>
        <g transform="translate(174 82) rotate(48)">
          <path d="M 0 -8 L -28 24 L -10 20 L 0 14 L 10 20 L 28 24 Z" fill="#38bdf8"/>
          <path d="M 0 -32 C 11 -16 12 8 9 24 L -9 24 C -12 8 -11 -16 0 -32 Z" fill="#f2f6fc"/>
          <path d="M -4.5 -10 Q 0 -15 4.5 -10 L 3.5 -4 L -3.5 -4 Z" fill="#050a14"/>
        </g>
      </svg>
      <h1>WhosInOrbit Global Space Compendium API <span style="color:var(--accent);font-size:1.1rem">v2.1.0</span></h1>
    </div>
    <p class="lead">Open-source, zero-key global space intelligence API &amp; remote MCP server built on the standard Web Fetch API. Unifies consensus crew tracking, live NASA DSN dish telemetry, JPL Horizons ephemeris for 8 planets &amp; 16 probes, J2000 star catalog, CelesTrak satellite groups, NOAA solar weather &amp; alerts, NASA/JPL asteroids &amp; meteor fireballs, 41 agencies, 18 meteorological fleets, and 51 aerospace companies.</p>
    <div class="row">
      <a class="btn" href="https://whosinorbit.com">WhosInOrbit Live Web</a>
      <a class="btn-line" href="/v1/compendium">Compendium Index</a>
      <a class="btn-line" href="/v1/snapshot">Live /v1/snapshot</a>
      <a class="btn-line" href="/v1/dsn">Live DSN</a>
      <a class="btn-line" href="/v1/ephemeris">JPL Ephemeris</a>
      <a class="btn-line" href="/mcp">MCP Manifest</a>
      <a class="btn-line" href="/openapi.json">OpenAPI 3.1</a>
      <a class="btn-line" href="/v1/llms.txt">llms.txt</a>
      <a class="btn-line" href="/v1/badge.svg">Live Badge</a>
    </div>
    <table>
      <thead><tr><th>Method</th><th>Endpoint</th><th>Description</th></tr></thead>
      <tbody>
        ${endpoints.map(([m, p, d]) => `<tr><td class="method">${m}</td><td><a class="path" href="${p.includes(":") || p.includes("?") ? "#" : p}">${p}</a></td><td>${d}</td></tr>`).join("")}
      </tbody>
    </table>
    <h2 style="margin-top:28px;font-weight:400">Connect via MCP, Agent Skills &amp; Directories (11 Tools)</h2>
    <pre># Streamable HTTP MCP (Claude, ChatGPT, Cursor, Codex, Antigravity, Manus):
# Manus: Settings > Integrations > Custom MCP Servers > ${origin}/mcp
curl -X POST ${origin}/mcp -H "Content-Type: application/json" \\
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'

# Install agent skill via skills.sh:
npx skills add ioseba/whosinorbit-api

# Or run the zero-dep local stdio bridge from the repo:
node mcp/server.mjs</pre>
    <h2 style="margin-top:28px;font-weight:400">Live Preview: /v1/compendium</h2>
    <pre id="preview">curl ${origin}/v1/compendium</pre>
    <footer>
      <a href="https://whosinorbit.com">WhosInOrbit</a> · <a href="https://whosinorbit.com/astronauts">People in Space</a> · <a href="https://whosinorbit.com/iss">ISS Live</a> · <a href="https://whosinorbit.com/observatorio">Observatory</a> · <a href="https://whosinorbit.com/economy">Space Economy</a> · <a href="https://whosinorbit.com/briefing">Daily Briefing</a> · <a href="https://glama.ai/mcp/connectors/com.whosinorbit/space-intelligence">Glama Connector</a> · <a href="https://glama.ai/mcp/servers/ioseba/whosinorbit-api">Glama Server</a><br>
      MIT License · Open inspirations credited in <code>INSPIRATIONS.md</code>. Powered by public open data from <a href="https://github.com/corquaid/international-space-station-APIs">Corquaid</a>, <a href="https://thespacedevs.com/">The Space Devs</a>, <a href="https://celestrak.org/">CelesTrak</a>, <a href="https://www.swpc.noaa.gov/">NOAA SWPC</a>, <a href="https://ssd-api.jpl.nasa.gov/">NASA/JPL CNEOS</a>, and <a href="https://wheretheiss.at/">WhereTheISS.at</a>.
    </footer>
  </div>
  <script>
    fetch("/v1/compendium").then(r => r.json()).then(d => {
      document.getElementById("preview").textContent = JSON.stringify(d, null, 2);
    }).catch(() => {});
  </script>
</body>
</html>`;
}
