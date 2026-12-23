# WhosInOrbit Open Space API

> Open-source, zero-key, consensus-verified space intelligence API built for **Cloudflare Workers**.  
> Unifies **humans in space**, **orbital telemetry**, **CelesTrak GP elements**, **NOAA space weather**, **NASA/JPL close-approach asteroids**, **global launches**, **spaceports**, **flagship machines**, **OpenAPI 3.1**, and **AI-ready `/v1/llms.txt`** in one lightweight repository.

License: **MIT** · Zero runtime npm dependencies · Free-tier Cloudflare Workers ready.

---

## Why This API Improves on Existing Free Space APIs

Most free space APIs excel at **one** narrow slice (just ISS coordinates, just raw TLEs, or just a launch calendar). Combining them forces every developer to write retry logic, handle Wikimedia `429` errors, normalize mismatched astronaut names, and manage incompatible schemas.

| Capability | Typical Single-Source API | WhosInOrbit Open Space API |
| --- | --- | --- |
| **Humans in space** | Single roster (can drift or stall) | **3-provider consensus** (`corquaid`, `launch-library-2`, `open-notify`) with per-person `confidence` (`0–1`) & `discrepancies` |
| **Non-human payload filtering** | Manual / missing | Automatic filter strips mannequins, plush toys, `Starman`, `Laika`, and test articles |
| **Astronaut portraits & bios** | Often `null` or Wikimedia `429` | Auto-enriched Wikipedia summaries + **Edge-cached `330px` `/v1/photo` proxy** (30-day cache) |
| **Multi-domain snapshot** | Requires 5+ separate calls | **1 call** (`/v1/snapshot`): crew + ISS + space weather + asteroids + launches |
| **Orbital elements & weather** | Separate APIs | Unified `/v1/gp/:norad` (CelesTrak) + `/v1/weather` (NOAA Kp & solar wind) + `/v1/neo` (JPL CAD) |
| **AI / LLM readiness** | Not available | Native `/v1/llms.txt` & `/openapi.json` (OpenAPI 3.1.0) |
| **Embeddable badges** | Not available | Live dark-mode `/v1/badge.svg` showing count + confidence score |

---

## Architecture

```mermaid
flowchart LR
  C["Clients & AI Agents"] --> W["Cloudflare Worker Edge Router"]
  W --> E["Consensus Engine (src/consensus.js)"]
  E --> P1["Corquaid Space API"]
  E --> P2["Launch Library 2"]
  E --> P3["Open Notify"]
  W --> T["WhereTheISS.at + CelesTrak GP"]
  W --> S["NOAA SWPC Space Weather"]
  W --> J["NASA/JPL CNEOS Asteroids"]
  W --> K["Wikipedia REST + Edge Photo Proxy"]
```

---

## Endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/docs` | Interactive dark-mode documentation & live preview |
| `GET` | `/openapi.json` | OpenAPI `3.1.0` specification |
| `GET` | `/v1/snapshot` | Unified live snapshot (crew + ISS + weather + asteroids + launches) |
| `GET` | `/v1/humans` | Consensus crew roster with `confidence`, `discrepancies`, bios & proxied portraits |
| `GET` | `/v1/stations` | Active orbital stations (`ISS`, `Tiangong`) with live crew counts |
| `GET` | `/v1/telemetry/:norad` | Live satellite coordinates, altitude, velocity & visibility (e.g. `25544`) |
| `GET` | `/v1/gp/:norad` | Live CelesTrak GP orbital elements JSON |
| `GET` | `/v1/weather` | Live NOAA planetary Kp index, storm scale & solar wind speed |
| `GET` | `/v1/neo` | Upcoming Near-Earth Object close approaches (lunar distances & velocity) |
| `GET` | `/v1/launches` | Upcoming global orbital launches |
| `GET` | `/v1/spaceports` | 14 curated global spaceports with coordinates, inclinations & rockets |
| `GET` | `/v1/machines` | Flagship active space hardware + `32,258` catalog benchmark |
| `GET` | `/v1/photo?u=<url>` | Allowlisted Edge-cached image proxy (`30 days`) |
| `GET` | `/v1/badge.svg` | Live SVG status badge |
| `GET` | `/v1/llms.txt` | AI/LLM-ready Markdown context |

---

## Quickstart

```bash
# 1. Run syntax & consensus engine tests (zero npm install needed!)
npm run check
npm test

# 2. Run locally on Cloudflare Workers
npx wrangler dev

# 3. Deploy to your own Cloudflare account (free tier)
npx wrangler deploy
```

---

## Open-Source Credits & Inspirations

This project exists thanks to the incredible open space data community. See **[INSPIRATIONS.md](./INSPIRATIONS.md)** for our full technical landscape analysis and attributions covering Corquaid, The Space Devs (Launch Library 2), Open Notify, WhereTheISS.at, CelesTrak, Space-Track.org, NOAA SWPC, NASA/JPL CNEOS, NASA Open APIs, SatNOGS, `r-spacex/SpaceX-API`, `ivanstan/tle-api`, GCAT, and `orbitalindex/awesome-space`.

---

## Contributing

Contributions welcome! See **[CONTRIBUTING.md](./CONTRIBUTING.md)** for adding new crew adapters, orbital telemetry sources, or spaceport records.
