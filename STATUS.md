# Live API Health Status

Last automated audit: **2026-12-23T20:35:06.360Z**  
API endpoints passing: **17/23**  
Public upstream feeds passing: **11/12**  
Unit tests & syntax check: **PASS**  
Humans in space (live consensus): **10** (confidence: 1)

## API Endpoints

| Endpoint | Status | Latency |
| :--- | :---: | ---: |
| `/v1/compendium` | OK | 335 ms |
| `/v1/humans` | OK | 6371 ms |
| `/v1/diff` | OK | 6336 ms |
| `/v1/stations` | OK | 5334 ms |
| `/v1/look-angles?lat=40.42&lon=-3.70&norad=25544` | OK | 2089 ms |
| `/v1/solar-system` | OK | 331 ms |
| `/v1/weather` | OK | 331 ms |
| `/v1/alerts` | 404 | 331 ms |
| `/v1/neo` | OK | 330 ms |
| `/v1/fireballs` | 404 | 330 ms |
| `/v1/catalog/satellites?group=weather&limit=5` | OK | 1195 ms |
| `/v1/catalog/satellites?group=military&limit=5` | 404 | 329 ms |
| `/v1/agencies` | OK | 330 ms |
| `/v1/weather-services` | 404 | 328 ms |
| `/v1/defense` | OK | 336 ms |
| `/v1/companies` | OK | 328 ms |
| `/v1/spaceports` | OK | 344 ms |
| `/v1/machines` | OK | 410 ms |
| `/v1/missions/deep-space` | 404 | 342 ms |
| `/v1/eclipses` | OK | 334 ms |
| `/mcp` | 404 | 377 ms |
| `/openapi.json` | OK | 325 ms |
| `/v1/llms.txt` | OK | 6913 ms |

## Upstream Data Feeds

| Feed | Status | Latency |
| :--- | :---: | ---: |
| `corquaid-people` | OK | 648 ms |
| `ll2-stations` | 404 | 1699 ms |
| `open-notify` | OK | 3382 ms |
| `wheretheiss` | OK | 2264 ms |
| `celestrak-weather` | OK | 1089 ms |
| `celestrak-military` | OK | 1138 ms |
| `noaa-kp` | OK | 241 ms |
| `noaa-scales` | OK | 241 ms |
| `noaa-alerts` | OK | 240 ms |
| `noaa-flares` | OK | 230 ms |
| `jpl-cad` | OK | 884 ms |
| `jpl-fireball` | OK | 880 ms |

