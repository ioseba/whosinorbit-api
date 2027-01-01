<div align="center">
  <img src="./assets/banner.svg" alt="WhosInOrbit Global Space Compendium API v2.1.0" width="100%" />

  <p>
    <a href="https://api.whosinorbit.com/docs"><img src="https://api.whosinorbit.com/v1/badge.svg" alt="Live humans in space" /></a>
    <img src="https://img.shields.io/badge/version-2.1.0-38bdf8?style=flat-square&labelColor=050a14" alt="Version 2.1.0" />
    <img src="https://img.shields.io/badge/MCP-11_Tools-6366f1?style=flat-square&labelColor=050a14" alt="MCP Ready" />
    <img src="https://img.shields.io/badge/OpenAPI-3.1.0-7dd3fc?style=flat-square&labelColor=050a14" alt="OpenAPI 3.1" />
    <img src="https://img.shields.io/badge/license-MIT-8899ae?style=flat-square&labelColor=050a14" alt="MIT License" />
    <img src="https://img.shields.io/badge/API_key-none_required-38bdf8?style=flat-square&labelColor=050a14" alt="Zero API Key" />
  </p>

  <p>
    <a href="https://whosinorbit.com"><strong>Live Web Platform</strong></a> ·
    <a href="https://whosinorbit.com/astronauts"><strong>People in Space</strong></a> ·
    <a href="https://whosinorbit.com/observatorio"><strong>Observatory</strong></a> ·
    <a href="https://whosinorbit.com/economy"><strong>Space Economy</strong></a> ·
    <a href="https://api.whosinorbit.com/docs"><strong>Interactive Docs</strong></a> ·
    <a href="https://api.whosinorbit.com/v1/compendium"><strong>Compendium Index</strong></a> ·
    <a href="https://api.whosinorbit.com/v1/snapshot"><strong>Live Snapshot</strong></a> ·
    <a href="https://api.whosinorbit.com/mcp"><strong>MCP Manifest</strong></a> ·
    <a href="https://api.whosinorbit.com/openapi.json"><strong>OpenAPI 3.1</strong></a> ·
    <a href="https://api.whosinorbit.com/v1/llms.txt"><strong>llms.txt</strong></a>
  </p>
</div>

---

**WhosInOrbit Open Space API (`v2.1.0`)** is the zero-API-key, open-source **Global Space Compendium & Remote MCP Server** powering [WhosInOrbit](https://whosinorbit.com) — built on the standard Web Fetch API.

Existing space APIs are fragmented, rate-limited, or stale (some still list astronauts who returned months ago alongside test dummies like Starman). This repository unifies live community telemetry, NOAA solar alerts, NASA/JPL planetary defense feeds, CelesTrak orbital catalogs, and curated global reference directories behind **one consistent, consensus-verified API and Model Context Protocol (MCP) server**.

---

## Why `v2.1.0` Stands Out

- **Multi-Source Consensus Crew Tracking** — Reconciles live astronaut feeds, excludes non-human entries, isolates stale backup-only discrepancies into `/v1/diff`, computes per-crew confidence scores, separates **current mission elapsed days/time** from **cumulative career days**, detects return-vehicle reassignments (extended stays), pulls planned return dates from official mission schedules, and attaches latest mission news from Spaceflight News API.
- **Remote HTTP & Local Stdio MCP Server (`/mcp`)** — Plug directly into Claude, Cursor, Codex, or Antigravity with **11 live space tools** and zero installation.
- **Live NASA DSN, JPL Horizons & J2000 Star Catalog** — Active Deep Space Network antenna links (`/v1/dsn`), live heliocentric ephemeris for 8 planets & 16 deep-space probes (`/v1/ephemeris`), and J2000 bright stars + constellations (`/v1/stars`).
- **Live Space Safety, Weather & Meteor Fireballs** — NOAA SWPC Kp index, solar wind, official **R/S/G storm scales**, latest GOES X-ray solar flare, active alerts (`/v1/alerts`), NASA/JPL asteroid close approaches (`/v1/neo`), and global bolide detections (`/v1/fireballs`).
- **Live Orbital Catalog Slices (`/v1/catalog/satellites`)** — Real-time CelesTrak GP groups (`stations`, `weather`, `military`, `gps-ops`, `galileo`, `beidou`, `glonass`, `geo`, `starlink`, `last-30-days`, `visual`) with computed approximate altitude and orbital period.
- **Global Space Compendium Reference Data** — **41** space/weather/defense agencies, **18** national meteorological & Earth observation satellite programs, **12** public SSA/planetary-defense networks + **12** unclassified security satellite families, **51** aerospace companies & suppliers, **14** spaceports, **14** deep-space missions, and **9** eclipses (2026–2030).
- **Zero-Key & Edge Cached** — Allowlisted photo proxy (`/v1/photo`) eliminates Wikimedia HTTP 429 errors, plus embeddable SVG badge (`/v1/badge.svg`) and live AI summary (`/v1/llms.txt`).

---

## Architecture

<p align="center">
  <img src="./assets/architecture.svg" alt="WhosInOrbit Open Space API architecture" width="100%" />
</p>

---

## Endpoints

| Group | Endpoint | Description |
| :--- | :--- | :--- |
| **Meta & AI** | `GET /v1/compendium` | Meta index of all live feeds, curated totals, and MCP links |
| | `GET /v1/snapshot` | One-call unified snapshot (crew, ISS, solar system, weather, NEOs, fireballs, launches) |
| | `POST /mcp` | Remote Model Context Protocol (JSON-RPC 2.0) server with 11 tools |
| | `GET /v1/llms.txt` | AI-agent ready live Markdown summary |
| | `GET /v1/badge.svg` | Embeddable dark-mode live status badge |
| **Humans** | `GET /v1/humans` | Consensus-verified humans in space (`?station=`, `?country=`, `?mission=`) with launch UTC, mission elapsed counter, career days, EVA time, return spacecraft, estimated return date, and mission news |
| | `GET /v1/diff` | Consensus audit & stale-source discrepancy feed |
| | `GET /v1/stations` | Active crewed stations enriched with live crew counts |
| **Orbital & Sky** | `GET /v1/look-angles?lat=&lon=` | Observer azimuth, compass, elevation, slant range & horizon check |
| | `GET /v1/solar-system` | Subsolar point, Moon phase/illumination & humanity streak |
| | `GET /v1/telemetry/:norad` | Live satellite position, altitude, velocity & footprint |
| | `GET /v1/gp/:norad` | Live CelesTrak GP orbital elements |
| | `GET /v1/catalog/satellites?group=` | Live CelesTrak groups (`weather`, `military`, `stations`, `gps-ops`, `galileo`, `last-30-days`, …) |
| **Deep Space & 3D** | `GET /v1/dsn` | Live NASA Deep Space Network dish telemetry & active radio links |
| | `GET /v1/ephemeris` | Live JPL Horizons ephemeris for 8 planets & 16 deep-space probes |
| | `GET /v1/stars` | Bright J2000 star catalog & constellation polyline pairs |
| **Safety & Weather** | `GET /v1/weather` | NOAA SWPC Kp, solar wind, R/S/G scales, latest solar flare & alert count |
| | `GET /v1/alerts` | Live NOAA SWPC geomagnetic, radiation & radio blackout bulletins |
| | `GET /v1/neo` | NASA/JPL CNEOS upcoming asteroid close approaches |
| | `GET /v1/fireballs` | NASA/JPL CNEOS global atmospheric meteor/bolide detections |
| **Global Compendium** | `GET /v1/agencies` | 41 space, meteorological & defense agencies (`?country=`, `?type=`, `?region=`) |
| | `GET /v1/weather-services` | 18 national/regional weather & Earth Observation fleets (`?country=`, `?orbit=`) |
| | `GET /v1/defense` | Public SSA, planetary defense & unclassified security satellite families |
| | `GET /v1/companies` | 51 aerospace companies & supply-chain providers (`?country=`, `?sector=`) |
| | `GET /v1/launches` | Upcoming global orbital rocket launches |
| | `GET /v1/spaceports` | 14 major global spaceports (`?country=`) |
| | `GET /v1/machines` | Flagship stations, telescopes, constellations & probes (`?category=`) |
| | `GET /v1/missions/deep-space` | Active & en-route deep-space, planetary & solar missions (`?status=`, `?target=`) |
| | `GET /v1/eclipses` | 2026–2030 solar & lunar eclipse calendar (`?type=solar|lunar`) |

> **Public Data Policy:** All defense, SSA, and security references strictly reflect publicly disclosed, unclassified programs and published orbital catalogs.

---

## Connect via MCP (AI Assistants)

### Remote HTTP JSON-RPC

```bash
curl -X POST https://api.whosinorbit.com/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
```

### Local Stdio Bridge (Zero Dependencies)

```json
{
  "mcpServers": {
    "whosinorbit-space": {
      "command": "node",
      "args": ["/path/to/whosinorbit-api/mcp/server.mjs"]
    }
  }
}
```

### Agent Directories, Glama, Skills & Manus

- **Official MCP Registry manifest:** [`server.json`](./server.json) (`com.whosinorbit/space-intelligence`, `streamable-http` remote at `https://api.whosinorbit.com/mcp`)
- **Glama MCP Listing:** browse the server's 11 tools, check its quality score, and test it online using [MCP Inspector](https://glama.ai/mcp/inspector) on the [WhosInOrbit Glama MCP page](https://glama.ai/mcp/servers/ioseba/whosinorbit-api) or the [Glama Remote Connector](https://glama.ai/mcp/connectors/com.whosinorbit/space-intelligence).
- **skills.sh agent skill:** `npx skills add ioseba/whosinorbit-api` ([listing](https://www.skills.sh/ioseba/whosinorbit-api) · [`skills/whosinorbit/SKILL.md`](./skills/whosinorbit/SKILL.md))
- **Manus custom MCP:** `Settings → Integrations → Custom MCP Servers` → add `https://api.whosinorbit.com/mcp` (no auth required)

Available MCP tools: `get_humans_in_space`, `get_space_snapshot`, `get_space_weather_and_alerts`, `get_fireballs_and_neos`, `get_satellite_look_angles`, `get_satellite_catalog_group`, `search_space_agencies_and_companies`, `get_weather_and_defense_programs`, `get_deep_space_missions`.

---

## Quick Verification & Testing

```bash
npm run check
npm test
```

Daily automated health checks and catalog audits run via GitHub Actions (`.github/workflows/daily-maintain.yml`) and the companion local maintainer toolkit.

---

## Open Credits & Inspirations

See [`INSPIRATIONS.md`](./INSPIRATIONS.md) for full attribution to **Corquaid**, **The Space Devs (Launch Library 2)**, **CelesTrak**, **NOAA SWPC**, **NASA/JPL CNEOS**, **WhereTheISS.at**, **Open Notify**, and the broader open-source space community.

## License

[MIT](./LICENSE) — free for commercial, research, and hobby use with attribution.
