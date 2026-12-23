// Interactive dark Vantage API docs (/docs), embeddable SVG badge, and /v1/llms.txt renderer.

export function renderBadgeSvg(humans) {
  const count = Number.isFinite(Number(humans?.totalHumans)) ? Number(humans.totalHumans) : 0;
  const conf = Number.isFinite(Number(humans?.overallConfidence)) ? `${Math.round(humans.overallConfidence * 100)}%` : "live";
  const label = "humans in space";
  const value = `${count} · ${conf}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="212" height="24" role="img" aria-label="${label}: ${value}">
  <rect width="212" height="24" rx="4" fill="#080c12" stroke="#223044"/>
  <circle cx="12" cy="12" r="3.5" fill="#d4ff47"/>
  <text x="23" y="16" fill="#c0cee0" font-family="ui-sans-serif,system-ui,sans-serif" font-size="11">${label}</text>
  <rect x="128" y="2" width="82" height="20" rx="3" fill="#131e2d"/>
  <text x="169" y="16" text-anchor="middle" fill="#d4ff47" font-family="ui-monospace,monospace" font-size="11" font-weight="600">${value}</text>
</svg>`;
}

export function renderLlmsTxt(origin, snapshot) {
  const humans = snapshot?.humans;
  const crewLines = (humans?.crew || [])
    .map((m) => `- ${m.name} (${m.countryCode}, ${m.agency}) — ${m.role} aboard ${m.station} [confidence ${m.confidence}]`)
    .join("\n");
  const w = snapshot?.spaceWeather;
  const tel = snapshot?.issTelemetry;
  const neo = snapshot?.closeApproaches?.objects?.[0];
  return `# WhosInOrbit Open Space API
Base URL: ${origin}
OpenAPI 3.1: ${origin}/openapi.json

## Live Unified Snapshot
- Humans in space: **${humans?.totalHumans ?? 0}** (confidence: ${humans?.overallConfidence ?? 0}, providers: ${(humans?.providersResponded || []).join(", ")})
- Excluded non-humans: ${(humans?.excludedNonHumans || []).join(", ") || "none"}
- ISS telemetry: ${tel ? `${tel.latitude}, ${tel.longitude} | alt ${tel.altitudeKm} km | ${tel.velocityKmh} km/h` : "unavailable"}
- Space weather: ${w ? `Kp ${w.kpIndex} (${w.geomagneticStatus}) | solar wind ${w.solarWindSpeedKms} km/s` : "unavailable"}
- Next close approach: ${neo ? `${neo.designation} at ${neo.distanceLunar} lunar distances (${neo.approachTimeUtc})` : "unavailable"}

## Current Verified Crew
${crewLines || "- unavailable"}

## Endpoints
- GET ${origin}/v1/snapshot
- GET ${origin}/v1/humans
- GET ${origin}/v1/stations
- GET ${origin}/v1/telemetry/25544
- GET ${origin}/v1/gp/25544
- GET ${origin}/v1/weather
- GET ${origin}/v1/neo
- GET ${origin}/v1/launches
- GET ${origin}/v1/spaceports
- GET ${origin}/v1/machines
- GET ${origin}/v1/badge.svg
- GET ${origin}/openapi.json
`;
}

export function renderDocsHtml(origin) {
  const endpoints = [
    ["GET", "/v1/snapshot", "One-call unified snapshot: consensus crew + ISS telemetry + NOAA weather + JPL asteroids + launches."],
    ["GET", "/v1/humans", "Consensus-reconciled humans in space with confidence score (0–1), discrepancies, non-human filter, bios & proxied thumbnails."],
    ["GET", "/v1/stations", "Active crewed stations (ISS, Tiangong) enriched with live crew counts."],
    ["GET", "/v1/telemetry/:norad", "Live satellite position, altitude, velocity, footprint, and visibility (default 25544 ISS)."],
    ["GET", "/v1/gp/:norad", "Live CelesTrak GP orbital elements (epoch, inclination, eccentricity, mean motion)."],
    ["GET", "/v1/weather", "Live NOAA SWPC planetary Kp index, geomagnetic storm status, and solar wind speed."],
    ["GET", "/v1/neo", "Upcoming Near-Earth Object close approaches from NASA/JPL CNEOS CAD API."],
    ["GET", "/v1/launches", "Upcoming global orbital rocket launches via Launch Library 2."],
    ["GET", "/v1/spaceports", "14 major global spaceports with coordinates, inclinations, operators, and rockets."],
    ["GET", "/v1/machines", "Curated flagship stations, telescopes, constellations, and deep-space probes + 32,258 benchmark."],
    ["GET", "/v1/photo?u=<url>", "Allowlisted Edge-cached (30d) image proxy avoiding Wikimedia HTTP 429 rate limits."],
    ["GET", "/v1/badge.svg", "Embeddable dark-mode SVG status badge with live count & confidence score."],
    ["GET", "/v1/llms.txt", "AI-agent ready live Markdown summary."],
    ["GET", "/openapi.json", "OpenAPI 3.1.0 machine-readable specification."]
  ];

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>WhosInOrbit Open Space API — Docs</title>
  <style>
    :root{--bg:#080c12;--bg2:#101722;--ink:#f0f5fa;--ink2:#c0cee0;--muted:#8899ae;--line:#223044;--lime:#d4ff47}
    *{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font-family:system-ui,-apple-system,sans-serif;line-height:1.5}
    .wrap{max-width:1040px;margin:0 auto;padding:40px 20px}
    h1{font-size:2.4rem;font-weight:400;margin:0 0 8px;letter-spacing:-.02em}
    .lead{color:var(--ink2);max-width:66ch;margin:0 0 28px}
    .row{display:flex;gap:12px;flex-wrap:wrap;margin-bottom:32px}
    .btn{padding:10px 16px;border-radius:999px;background:var(--lime);color:#080c12;text-decoration:none;font-weight:600;font-size:.9rem}
    .btn-line{padding:10px 16px;border-radius:999px;border:1px solid var(--line);color:var(--ink);text-decoration:none;font-size:.9rem}
    .btn-line:hover{border-color:var(--lime);color:var(--lime)}
    table{width:100%;border-collapse:collapse;background:var(--bg2);border:1px solid var(--line);font-size:.92rem}
    th,td{padding:12px 14px;border-bottom:1px solid var(--line);text-align:left;vertical-align:top}
    th{color:var(--muted);font-weight:500;font-size:.78rem;text-transform:uppercase;letter-spacing:.04em}
    .method{color:var(--lime);font-family:ui-monospace,monospace;font-weight:600}
    .path{font-family:ui-monospace,monospace;color:var(--ink);text-decoration:none}
    .path:hover{color:var(--lime)}
    pre{background:var(--bg2);border:1px solid var(--line);padding:16px;overflow:auto;font-size:.82rem;color:var(--ink2)}
    footer{margin-top:36px;color:var(--muted);font-size:.84rem;border-top:1px solid var(--line);padding-top:16px}
    footer a{color:var(--lime);text-decoration:none}
  </style>
</head>
<body>
  <div class="wrap">
    <h1>WhosInOrbit Open Space API</h1>
    <p class="lead">Open-source, zero-key, consensus-verified space intelligence API built for Cloudflare Workers. Combines live astronaut rosters with confidence scoring, satellite telemetry, CelesTrak GP orbital elements, NOAA space weather, NASA/JPL close-approach asteroids, upcoming launches, and AI-ready Markdown feeds.</p>
    <div class="row">
      <a class="btn" href="/v1/snapshot">Try /v1/snapshot</a>
      <a class="btn-line" href="/v1/humans">Try /v1/humans</a>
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
    <h2 style="margin-top:32px;font-weight:400">Live Example: /v1/snapshot</h2>
    <pre id="preview">curl ${origin}/v1/snapshot</pre>
    <footer>
      MIT License · Credit &amp; inspirations documented in <code>INSPIRATIONS.md</code>. Powered by open community data from <a href="https://github.com/corquaid/international-space-station-APIs">Corquaid</a>, <a href="https://thespacedevs.com/">The Space Devs</a>, <a href="https://celestrak.org/">CelesTrak</a>, <a href="https://www.swpc.noaa.gov/">NOAA SWPC</a>, <a href="https://ssd-api.jpl.nasa.gov/">NASA/JPL CNEOS</a>, and <a href="https://wheretheiss.at/">WhereTheISS.at</a>.
    </footer>
  </div>
  <script>
    fetch("/v1/snapshot").then(r => r.json()).then(d => {
      document.getElementById("preview").textContent = JSON.stringify(d, null, 2).slice(0, 2600) + "\\n... (truncated preview)";
    }).catch(() => {});
  </script>
</body>
</html>`;
}
