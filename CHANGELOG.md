# Changelog

## 2.1.1 — Mission Timeline, Return Estimates, Career Totals & Live Mission News (Unreleased)
- Enriched `GET /v1/humans` and MCP `get_humans_in_space` with exact `launchedUtc`, `currentMissionDays` & `currentMissionElapsed` (`days`, `hours`, `minutes`, `totalSeconds`), `priorCareerDays`, `careerDaysInSpace`, `flightsCount`, `firstFlightUtc`, `evaTime`, `launchMission`, `launchVehicle`, `returnSpacecraft`, `returnStatus` (`scheduled` / `estimated` / `extended` / `tbd`), `expectedReturnUtc` / `expectedReturnDate` / `expectedReturnText` / `expectedReturnPrecision` / `expectedReturnSource`, `plannedDurationDays`, `missionNews`, and `hasReturnNews`.
- Fixed career-vs-current-mission day conflation so `daysInSpace` strictly tracks elapsed days on the active flight while `careerDaysInSpace` tracks cumulative lifetime days.
- Added batched Wikipedia mission infobox return-schedule parser (`fetchMissionReturnSchedules`) that skips past port-relocation undocking dates and attaches official schedule links.
- Added live mission news matching via Spaceflight News API v4 (`fetchMissionNews`) including hyphenated mission variants (e.g. `Shenzhou-24`).
- Added grouped `missions` summary array and `?mission=` filter on `/v1/humans` and `get_humans_in_space`, and updated `v1/llms.txt` and `/docs`.

## 2.1.0 — Deep Space Network, JPL Ephemeris, Star Catalog & Orbital Sapphire Identity
- Added **`GET /v1/dsn`** for live NASA Deep Space Network dish telemetry (Goldstone, Madrid, Canberra) and active spacecraft radio links.
- Added **`GET /v1/ephemeris`** for live JPL Horizons heliocentric state vectors covering 8 planets and 16 deep-space/interstellar probes.
- Added **`GET /v1/stars`** serving the bright J2000 star catalog and constellation polyline pairs for 3D sky rendering.
- Expanded remote HTTP & stdio MCP server from 9 to **11 tools** (`get_dsn_live_telemetry`, `get_solar_system_ephemeris`).
- Updated interactive docs (`/docs`), banner/architecture SVGs, live status badge, and README to the **Orbital Sapphire** palette and ascending shuttle mark.
- Synced `openapi.json`, `v1/llms.txt`, and source headers to `v2.1.0`.

## 2.0.0 — Global Space Compendium & MCP Server
- Added **Remote HTTP MCP Server** (`POST /mcp`, `GET /mcp`) with 9 live space tools and a zero-dependency local stdio bridge (`mcp/server.mjs`).
- Added **`src/compendium.js`** curated datasets (strictly public/unclassified):
  - **41** global space, meteorological, and defense agencies (`/v1/agencies` with `?country=`, `?type=`, `?region=`).
  - **18** national/regional weather & Earth Observation satellite services (`/v1/weather-services`).
  - **12** public SSA & planetary defense networks + **12** unclassified security satellite families (`/v1/defense`).
  - **40** global aerospace companies & supply-chain providers (`/v1/companies` with `?country=`, `?sector=`).
  - **14** active & en-route deep-space, planetary, and solar missions (`/v1/missions/deep-space`).
- Added live **CelesTrak GP satellite group** endpoint (`/v1/catalog/satellites?group=weather|military|stations|gps-ops|galileo|beidou|glonass|geo|starlink|last-30-days|visual`) with derived approximate altitude and orbital period.
- Added live **NOAA SWPC alerts** (`/v1/alerts`) and upgraded `/v1/weather` with official R/S/G storm scales, latest GOES X-ray solar flare, and active alerts count.
- Added live **NASA/JPL CNEOS meteor & bolide fireballs** (`/v1/fireballs`).
- Added **`/v1/compendium`** meta-index endpoint and updated `/v1/snapshot`, `/v1/llms.txt`, `/docs`, and OpenAPI 3.1.0.
- Added daily automated GitHub Actions health check workflow (`.github/workflows/daily-maintain.yml`).

## 1.1.0 — Astronomy, Agencies & Provider-Neutral Docs
- Added `/v1/look-angles`, `/v1/solar-system`, `/v1/eclipses`, `/v1/agencies`, `/v1/diff`, and query filters on `/v1/humans`, `/v1/spaceports`, and `/v1/machines`.
- Isolated stale backup-only astronaut entries into `discrepancies`.
- Made documentation, badges, banners, and OpenAPI descriptions runtime-neutral.

## 1.0.0 — Initial Release
- Consensus-verified humans in space, station metadata, live telemetry, CelesTrak GP elements, NOAA space weather, NASA/JPL NEOs, launches, spaceports, flagship machines, allowlisted photo proxy, SVG badge, OpenAPI 3.1, and `llms.txt`.
