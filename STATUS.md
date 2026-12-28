# Live API Health Status

Last automated audit: **2026-12-28T15:14:05.936Z**  
API endpoints passing: **22/23**  
Public upstream feeds passing: **11/12**  
Unit tests & syntax check: **PASS**  
Humans in space (live consensus): **10** (confidence: 1)

## API Endpoints

| Endpoint | Status | Latency |
| :--- | :---: | ---: |
| `/v1/compendium` | OK | 1017 ms |
| `/v1/humans` | OK | 1225 ms |
| `/v1/diff` | OK | 1223 ms |
| `/v1/stations` | OK | 1223 ms |
| `/v1/look-angles?lat=40.42&lon=-3.70&norad=25544` | OK | 4752 ms |
| `/v1/solar-system` | OK | 972 ms |
| `/v1/weather` | OK | 971 ms |
| `/v1/alerts` | OK | 1011 ms |
| `/v1/neo` | OK | 969 ms |
| `/v1/fireballs` | OK | 1619 ms |
| `/v1/catalog/satellites?group=weather&limit=5` | OK | 1445 ms |
| `/v1/catalog/satellites?group=military&limit=5` | 500 | 7681 ms |
| `/v1/agencies` | OK | 1010 ms |
| `/v1/weather-services` | OK | 1008 ms |
| `/v1/defense` | OK | 1005 ms |
| `/v1/companies` | OK | 1008 ms |
| `/v1/spaceports` | OK | 1005 ms |
| `/v1/machines` | OK | 1006 ms |
| `/v1/missions/deep-space` | OK | 1002 ms |
| `/v1/eclipses` | OK | 963 ms |
| `/mcp` | OK | 1003 ms |
| `/openapi.json` | OK | 1003 ms |
| `/v1/llms.txt` | OK | 6215 ms |

## Upstream Data Feeds

| Feed | Status | Latency |
| :--- | :---: | ---: |
| `corquaid-people` | OK | 4543 ms |
| `ll2-stations` | OK | 1967 ms |
| `open-notify` | ERR | 8014 ms |
| `wheretheiss` | OK | 5334 ms |
| `celestrak-weather` | OK | 2426 ms |
| `celestrak-military` | OK | 2350 ms |
| `noaa-kp` | OK | 1330 ms |
| `noaa-scales` | OK | 1328 ms |
| `noaa-alerts` | OK | 1313 ms |
| `noaa-flares` | OK | 1304 ms |
| `jpl-cad` | OK | 1968 ms |
| `jpl-fireball` | OK | 2210 ms |

