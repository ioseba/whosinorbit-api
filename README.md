<div align="center">

![WhosInOrbit Open Space API Banner](./assets/banner.svg)

# WhosInOrbit Open Space API

**Unified, zero-key, consensus-verified space intelligence API built for Cloudflare Workers.**  
Humans in space · Orbital telemetry · CelesTrak GP elements · NOAA space weather · NASA/JPL asteroids · Launches · Spaceports · AI-ready `llms.txt`

[![CI](https://github.com/ioseba/whosinorbit-api/actions/workflows/ci.yml/badge.svg)](https://github.com/ioseba/whosinorbit-api/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-d4ff47?style=flat-square&labelColor=080c12)](./LICENSE)
[![OpenAPI 3.1](https://img.shields.io/badge/OpenAPI-3.1.0-8ab4f8?style=flat-square&labelColor=080c12)](./openapi.json)
[![Cloudflare Workers](https://img.shields.io/badge/Edge-Cloudflare%20Workers-f38020?style=flat-square&labelColor=080c12)](https://workers.cloudflare.com/)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-0-c0cee0?style=flat-square&labelColor=080c12)](./package.json)
[![Live API](https://img.shields.io/badge/Live-api.whosinorbit.com-d4ff47?style=flat-square&labelColor=080c12)](https://api.whosinorbit.com/docs)

[![Live Humans in Space Badge](https://api.whosinorbit.com/v1/badge.svg)](https://api.whosinorbit.com/v1/humans)

[Live Docs](https://api.whosinorbit.com/docs) · [Unified Snapshot](https://api.whosinorbit.com/v1/snapshot) · [OpenAPI 3.1](./openapi.json) · [llms.txt](https://api.whosinorbit.com/v1/llms.txt) · [Inspirations & Credits](./INSPIRATIONS.md)

</div>

---

## Why This API?

Existing free space APIs are brilliant but fragmented: one returns astronauts, another returns raw TLEs, another returns space weather arrays, and another throws HTTP `429` errors on Wikimedia portraits.

**WhosInOrbit Open Space API** brings everything together under a single clean, Edge-cached, MIT-licensed JSON schema with **multi-source consensus verification**:

| Capability | Typical Single-Source API | WhosInOrbit Open Space API |
| --- | --- | --- |
| **Humans in space** | Single roster (can drift or stall) | **3-provider consensus** (`corquaid` + `launch-library-2` + `open-notify`) with `confidence` (`0–1`) & `discrepancies` |
| **Non-human filtering** | Manual or missing | Automatically strips mannequins, plush indicators, `Starman`, `Laika`, and test payloads |
| **Portraits & bios** | Often `null` or Wikimedia `429` | Official Wikipedia summaries + **30-day Edge-cached `/v1/photo` proxy** |
| **Unified snapshot** | Requires 5+ HTTP requests | **1 call** (`GET /v1/snapshot`): crew + ISS + weather + asteroids + launches |
| **Orbital elements & weather** | Separate incompatible APIs | Normalized `/v1/gp/:norad`, `/v1/weather` (NOAA Kp + wind), `/v1/neo` (JPL CAD) |
| **AI / Agent readiness** | None | Native `/v1/llms.txt` & OpenAPI `3.1.0` |
| **Embeddable badges** | None | Live dark-mode `/v1/badge.svg` showing count & confidence |

---

## Architecture

![WhosInOrbit Open Space API Architecture](./assets/architecture.svg)

---

## Live Endpoints

Base URL: **`https://api.whosinorbit.com`**

| Method | Endpoint | Description | Edge TTL |
| --- | --- | --- | --- |
| `GET` | `/docs` | Interactive dark-mode API documentation & live preview | 5m |
| `GET` | `/openapi.json` | Machine-readable OpenAPI `3.1.0` specification | 1h |
| `GET` | `/v1/snapshot` | **All-in-one:** consensus crew + ISS telemetry + space weather + NEOs + launches | 60s |
| `GET` | `/v1/humans` | Consensus crew roster (`confidence`, `discrepancies`, bios & proxied portraits) | 15m |
| `GET` | `/v1/stations` | Active orbital stations (`ISS`, `Tiangong`) enriched with live crew counts | 15m |
| `GET` | `/v1/telemetry/:norad` | Live satellite coordinates, altitude, velocity, footprint & visibility | 15s |
| `GET` | `/v1/gp/:norad` | Live CelesTrak GP orbital elements (`epoch`, `inclination`, `eccentricity`, `meanMotion`) | 1h |
| `GET` | `/v1/weather` | Live NOAA SWPC planetary `Kp` index, storm scale (`Quiet`–`G5`) & solar wind | 10m |
| `GET` | `/v1/neo` | Upcoming NASA/JPL CNEOS close-approach asteroids (lunar distance & velocity) | 1h |
| `GET` | `/v1/launches` | Upcoming global orbital launches | 20m |
| `GET` | `/v1/spaceports` | 14 curated global orbital launch sites (coordinates, inclinations & rockets) | 24h |
| `GET` | `/v1/machines` | Flagship active space hardware + `32,258` catalog benchmark | 24h |
| `GET` | `/v1/photo?u=<url>` | Strict allowlisted Edge-cached astronaut portrait proxy | 30d |
| `GET` | `/v1/badge.svg` | Embeddable live SVG badge (`count · confidence%`) | 15m |
| `GET` | `/v1/llms.txt` | AI/LLM-ready live Markdown summary | 5m |

---

## Quick Usage Examples

### cURL
```bash
# One-call unified space snapshot
curl https://api.whosinorbit.com/v1/snapshot

# Consensus-verified humans in space
curl https://api.whosinorbit.com/v1/humans

# Live ISS telemetry (NORAD 25544) & CelesTrak GP orbital elements
curl https://api.whosinorbit.com/v1/telemetry/25544
curl https://api.whosinorbit.com/v1/gp/25544

# Space weather & next close-approach asteroids
curl https://api.whosinorbit.com/v1/weather
curl https://api.whosinorbit.com/v1/neo
```

### JavaScript / TypeScript
```js
const res = await fetch("https://api.whosinorbit.com/v1/snapshot");
const { humans, issTelemetry, spaceWeather, closeApproaches } = await res.json();

console.log(`${humans.totalHumans} humans in space (confidence: ${humans.overallConfidence})`);
console.log(`ISS altitude: ${issTelemetry.altitudeKm} km`);
console.log(`Space weather: Kp ${spaceWeather.kpIndex} (${spaceWeather.geomagneticStatus})`);
console.log(`Next asteroid: ${closeApproaches.objects[0].designation} (${closeApproaches.objects[0].distanceLunar} LD)`);
```

### Python
```python
import requests

data = requests.get("https://api.whosinorbit.com/v1/humans", timeout=10).json()
print(f"{data['totalHumans']} humans verified across {data['providersResponded']}")
for member in data["crew"]:
    print(f"- {member['name']} ({member['station']}) [confidence {member['confidence']}]")
```

### Embed Live Badge in Markdown
```markdown
[![Humans in Space](https://api.whosinorbit.com/v1/badge.svg)](https://api.whosinorbit.com/v1/humans)
```

---

## Self-Hosting (Cloudflare Workers Free Tier)

Zero npm runtime dependencies required:

```bash
git clone https://github.com/ioseba/whosinorbit-api.git
cd whosinorbit-api

# Syntax check & consensus engine unit tests
npm run check
npm test

# Run locally
npx wrangler dev

# Deploy to your own Cloudflare account
npx wrangler deploy
```

---

## Open-Source Credits & Inspirations

This project is built with deep respect for the open spaceflight, astronomy, and amateur-radio communities. Every upstream response includes explicit `source` attribution. See **[INSPIRATIONS.md](./INSPIRATIONS.md)** for the full landscape review covering:

- [corquaid/international-space-station-APIs](https://github.com/corquaid/international-space-station-APIs) & [corquaid/api-iss-tracker](https://github.com/corquaid/api-iss-tracker)
- [Launch Library 2 (The Space Devs)](https://thespacedevs.com/)
- [Open Notify](http://open-notify.org/)
- [WhereTheISS.at](https://wheretheiss.at/)
- [CelesTrak](https://celestrak.org/) & [Space-Track.org](https://www.space-track.org/)
- [NOAA SWPC](https://www.swpc.noaa.gov/)
- [NASA/JPL CNEOS](https://ssd-api.jpl.nasa.gov/) & [NASA Open APIs](https://api.nasa.gov/)
- [SatNOGS (Libre Space Foundation)](https://satnogs.org/)
- [GCAT (Jonathan McDowell)](https://planet4589.org/space/gcat/)
- [r-spacex/SpaceX-API](https://github.com/r-spacex/SpaceX-API), [ivanstan/tle-api](https://github.com/ivanstan/tle-api), [orbitalindex/awesome-space](https://github.com/orbitalindex/awesome-space), [juliensimon/space-datasets](https://github.com/juliensimon/space-datasets), [JoaoMRB/EarthLive](https://github.com/JoaoMRB/EarthLive)

---

## Contributing & Security

- **[CONTRIBUTING.md](./CONTRIBUTING.md)** — How to propose a new upstream provider or add tests
- **[SECURITY.md](./SECURITY.md)** — Vulnerability reporting & SSRF allowlist design
- **[CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md)** — Community standards
- **[CHANGELOG.md](./CHANGELOG.md)** — Release history

Licensed under the **[MIT License](./LICENSE)**.
