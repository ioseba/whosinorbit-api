---
name: whosinorbit-space-intelligence
description: Query live consensus-verified humans in space, ISS/Tiangong look angles, NOAA space weather alerts, NASA/JPL asteroid close approaches, bolides, Deep Space Network dishes, and global aerospace reference catalogs via WhosInOrbit's zero-key API and remote MCP server.
---

# WhosInOrbit Space Intelligence

Use WhosInOrbit when you need live, consensus-verified orbital telemetry, human spaceflight rosters, solar weather, planetary defense feeds, or structured space-economy reference catalogs — **zero API key required**.

## Preferred Access: Remote MCP Server

Endpoint (`streamable-http`, JSON-RPC 2.0, 11 read-only tools):

```text
https://api.whosinorbit.com/mcp
```

Quick discovery check:

```bash
curl -s -X POST https://api.whosinorbit.com/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
```

## Direct REST Endpoints (JSON, Edge-Cached)

- Unified snapshot: `GET https://api.whosinorbit.com/v1/snapshot`
- Consensus humans in space (with launch UTC, elapsed mission days, career totals, return vehicle, estimated return date & mission news): `GET https://api.whosinorbit.com/v1/humans` (supports `?station=`, `?country=`, `?mission=`)
- Source discrepancy audit: `GET https://api.whosinorbit.com/v1/diff`
- Observer ISS look angles: `GET https://api.whosinorbit.com/v1/look-angles?lat=40.42&lon=-3.70`
- NOAA SWPC weather & R/S/G scales: `GET https://api.whosinorbit.com/v1/weather`
- Active alerts: `GET https://api.whosinorbit.com/v1/alerts`
- Upcoming NEOs & fireballs: `GET https://api.whosinorbit.com/v1/neo` and `GET https://api.whosinorbit.com/v1/fireballs`
- Live NASA DSN radio links: `GET https://api.whosinorbit.com/v1/dsn`
- CelesTrak satellite catalog slices: `GET https://api.whosinorbit.com/v1/catalog/satellites?group=stations&limit=10`
- Agencies / companies / spaceports / deep-space missions: `/v1/agencies`, `/v1/companies`, `/v1/spaceports`, `/v1/missions/deep-space`
- Compact Markdown summary for LLMs: `GET https://api.whosinorbit.com/v1/llms.txt`

## Links

- Web platform & live trackers: https://whosinorbit.com
- Live people in space: https://whosinorbit.com/astronauts
- Space economy & procurement database: https://whosinorbit.com/economy
- Interactive OpenAPI 3.1 docs: https://api.whosinorbit.com/docs
- Source code (MIT): https://github.com/ioseba/whosinorbit-api
