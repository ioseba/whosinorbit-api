# Open Space API Landscape & Inspirations

`whosinorbit-api` is **original MIT-licensed code** built with deep gratitude to the open-source spaceflight, astronomy, and amateur-radio communities. Below is our full landscape review of the open APIs and GitHub repositories we studied, credited, or integrated as modular zero-key providers.

## 1. Crewed Spaceflight & Humans in Space

| Project / API | Repository / URL | Strengths | Gaps We Address |
| --- | --- | --- | --- |
| **corquaid/international-space-station-APIs** | https://github.com/corquaid/international-space-station-APIs | Fast static JSON CDN with crew roster, spacecraft, launch dates, and Wikipedia links. | Single source; `bio` often null; raw Wikimedia URLs may hit `429` or go stale. |
| **Launch Library 2 (The Space Devs)** | https://thespacedevs.com/ | Gold-standard community database for launches, agencies, astronauts, and stations. | Strict anonymous rate limits; heavy nested schemas for simple counters. |
| **Open Notify** | http://open-notify.org/ | Iconic minimalist pioneer for `astros.json` and `iss-now.json`. | Occasional outages, HTTP-only, minimal metadata (name + craft only). |
| **corquaid/api-iss-tracker** | https://github.com/corquaid/api-iss-tracker | Clean single-page Leaflet ISS + terminator demo. | UI app rather than reusable multi-domain REST/OpenAPI layer. |

## 2. Satellite Tracking, TLEs & Orbital Catalogs

| Project / API | Repository / URL | Strengths | Gaps We Address |
| --- | --- | --- | --- |
| **CelesTrak** | https://celestrak.org/ | Authoritative GP/TLE sets by Dr. T.S. Kelso in JSON/CSV/XML. | Raw orbital elements require parsing/propagation and careful caching. |
| **Space-Track.org** | https://www.space-track.org/ | Official U.S. Space Command catalog, SATCAT, conjunctions, and decays. | Requires account authentication and strict rate discipline. |
| **WhereTheISS.at** | https://wheretheiss.at/ | Simple, fast live position, altitude, velocity, footprint, and visibility for ISS. | Focused mainly on NORAD `25544` without crew/weather/NEO context. |
| **ivanstan/tle-api** | https://github.com/ivanstan/tle-api | Clean REST wrapper around NORAD TLE records. | Focused on TLE lookup only. |
| **SatNOGS** | https://satnogs.org/ | Open global ground-station network, transmitter database, and telemetry decoding (Libre Space Foundation). | Specialized RF/observation data rather than unified human + machine API. |
| **GCAT (Jonathan McDowell)** | https://planet4589.org/space/gcat/ | Deep historical catalog of artificial space objects and launches. | Tabular archival format rather than edge-cached JSON API. |

## 3. Space Weather, Solar System & Deep Space

| Project / API | Repository / URL | Strengths | Gaps We Address |
| --- | --- | --- | --- |
| **NOAA SWPC JSON Feeds** | https://www.swpc.noaa.gov/ | Free, unauthenticated real-time planetary Kp index, solar wind, and alerts. | Multiple separate product files with array-of-arrays schemas. |
| **NASA/JPL CNEOS / SSD APIs** | https://ssd-api.jpl.nasa.gov/ | High-precision close-approach (`cad.api`), fireballs, and JPL Horizons ephemerides. | Columnar array payloads needing field-index mapping. |
| **NASA Open APIs** | https://api.nasa.gov/ | Broad portal (APOD, NeoWs, DONKI, EPIC). | Requires API keys for higher quotas. |

## 4. Historical & Community Ecosystem

| Project / Repository | Repository / URL | Notes |
| --- | --- | --- |
| **r-spacex/SpaceX-API** | https://github.com/r-spacex/SpaceX-API | Legendary community REST API design that inspired clean developer ergonomics (now archived/historical). |
| **r4ygm/SpaceXTelemetry-Api** | https://github.com/r4ygm/SpaceXTelemetry-Api | Historical launch telemetry and trajectory endpoints. |
| **orbitalindex/awesome-space** | https://github.com/orbitalindex/awesome-space | Essential curated index of open-source aerospace libraries, datasets, and tools. |
| **juliensimon/space-datasets** | https://github.com/juliensimon/space-datasets | Large auto-updated collection of open space datasets. |
| **JoaoMRB/EarthLive** | https://github.com/JoaoMRB/EarthLive | Modern PWA globe inspiration combining live orbital and Earth data without mandatory keys. |

## Attribution Policy

Every live upstream response served by `whosinorbit-api` includes explicit `source` fields (e.g. `corquaid`, `launch-library-2`, `open-notify`, `wheretheiss.at`, `celestrak.org`, `services.swpc.noaa.gov`, `ssd-api.jpl.nasa.gov`) so downstream developers can credit and respect every upstream maintainer.
