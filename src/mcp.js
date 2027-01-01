// Lightweight Model Context Protocol (MCP 2024-11-05) JSON-RPC 2.0 handler
// Mounted at POST /mcp (zero external dependencies, standard Web Fetch API).

export const MCP_SERVER_INFO = {
  name: "whosinorbit-space-compendium",
  version: "2.1.0"
};

const RO_ANNOTATIONS = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: true
};

export const MCP_TOOLS = [
  {
    name: "get_humans_in_space",
    title: "Get Humans in Space",
    annotations: RO_ANNOTATIONS,
    description: "Get consensus-reconciled count and roster of humans currently in space, including exact launch UTC, days elapsed on the current mission, career days, EVA time, launch/return spacecraft (detecting extended stays), estimated return date, and latest mission news.",
    inputSchema: {
      type: "object",
      properties: {
        station: { type: "string", description: "Optional station filter: ISS or Tiangong" },
        country: { type: "string", description: "Optional 2-letter ISO country code (e.g. US, CN, RU, JP, DE)" },
        mission: { type: "string", description: "Optional spacecraft/mission substring filter (e.g. Crew-13, Soyuz MS-29, Shenzhou 24)" }
      }
    }
  },
  {
    name: "get_space_snapshot",
    title: "Get Unified Space Snapshot",
    annotations: RO_ANNOTATIONS,
    description: "One-call live global space intelligence snapshot: humans in space, ISS telemetry, solar system state, NOAA space weather & alerts, asteroids, and upcoming launches.",
    inputSchema: { type: "object", properties: {} }
  },
  {
    name: "get_space_weather_and_alerts",
    title: "Get Space Weather & Solar Alerts",
    annotations: RO_ANNOTATIONS,
    description: "Get live NOAA SWPC planetary Kp index, solar wind speed, R/S/G storm scales, latest GOES X-ray solar flare, and active alerts.",
    inputSchema: { type: "object", properties: {} }
  },
  {
    name: "get_fireballs_and_neos",
    title: "Get Fireballs & Asteroid Approaches",
    annotations: RO_ANNOTATIONS,
    description: "Get live NASA/JPL CNEOS atmospheric meteor fireball detections and upcoming Near-Earth Object asteroid close approaches.",
    inputSchema: {
      type: "object",
      properties: { limit: { type: "number", description: "Maximum entries per list (default 6)" } }
    }
  },
  {
    name: "get_satellite_look_angles",
    title: "Compute Satellite Look Angles",
    annotations: RO_ANNOTATIONS,
    description: "Compute live azimuth, compass direction, elevation, slant range, and horizon visibility from any Earth observer coordinate to a spacecraft.",
    inputSchema: {
      type: "object",
      required: ["lat", "lon"],
      properties: {
        lat: { type: "number", description: "Observer latitude (-90 to 90)" },
        lon: { type: "number", description: "Observer longitude (-180 to 180)" },
        norad: { type: "string", description: "NORAD catalog ID (default 25544 for ISS)" }
      }
    }
  },
  {
    name: "get_satellite_catalog_group",
    title: "Get CelesTrak Satellite Group",
    annotations: RO_ANNOTATIONS,
    description: "Fetch live orbital catalog slices from CelesTrak GP (weather, military, stations, gps-ops, galileo, beidou, geo, starlink, last-30-days).",
    inputSchema: {
      type: "object",
      properties: {
        group: { type: "string", description: "CelesTrak group name (default stations)" },
        limit: { type: "number", description: "Number of satellites to return (1-50, default 15)" }
      }
    }
  },
  {
    name: "search_space_agencies_and_companies",
    title: "Search Space Agencies & Companies",
    annotations: RO_ANNOTATIONS,
    description: "Search 41 global space/weather/defense agencies and 51 aerospace companies & supply-chain providers.",
    inputSchema: {
      type: "object",
      properties: {
        country: { type: "string", description: "Optional country code (e.g. US, EU, ES, CN, IN, JP)" },
        type: { type: "string", description: "Optional agency type: agency, weather, defense" },
        sector: { type: "string", description: "Optional company sector: launch, satellite_bus, propulsion_components, earth_observation, constellation, ground_ops, lunar_landers, stations, in_orbit_services" }
      }
    }
  },
  {
    name: "get_weather_and_defense_programs",
    title: "Get Weather & Defense Space Programs",
    annotations: RO_ANNOTATIONS,
    description: "Get national meteorological/Earth observation satellite fleets plus public planetary defense & SSA security networks.",
    inputSchema: {
      type: "object",
      properties: { country: { type: "string", description: "Optional country filter (e.g. US, EU, JP, CN, ES, IN)" } }
    }
  },
  {
    name: "get_deep_space_missions",
    title: "Get Deep Space Missions",
    annotations: RO_ANNOTATIONS,
    description: "Get curated active and en-route deep-space, planetary, solar, and observatory missions.",
    inputSchema: {
      type: "object",
      properties: {
        status: { type: "string", description: "Optional status: active or en_route" },
        target: { type: "string", description: "Optional target substring (e.g. Mars, Jupiter, L2, Sun)" }
      }
    }
  },
  {
    name: "get_dsn_live_telemetry",
    title: "Get NASA DSN Live Telemetry",
    annotations: RO_ANNOTATIONS,
    description: "Get real-time NASA Deep Space Network dish status (Goldstone, Madrid, Canberra) showing which spacecraft are transmitting right now, band (S/X/Ka), data rate (bps), power (dBm), azimuth & elevation.",
    inputSchema: { type: "object", properties: {} }
  },
  {
    name: "get_solar_system_ephemeris",
    title: "Get Solar System Ephemeris",
    annotations: RO_ANNOTATIONS,
    description: "Get live heliocentric 3D J2000 positions (AU & km), Earth distance, one-way light time, and speed from NASA/JPL Horizons for all 8 planets and 16 active/interstellar probes (Voyager 1/2, New Horizons, Juno, Europa Clipper, JWST, etc.).",
    inputSchema: { type: "object", properties: {} }
  }
].map((t) => ({ ...t, annotations: { title: t.title, ...t.annotations } }));

function rpcOk(id, result) {
  return { jsonrpc: "2.0", id: id ?? null, result };
}

function rpcErr(id, code, message) {
  return { jsonrpc: "2.0", id: id ?? null, error: { code, message } };
}

export async function handleMcpRequest(body, handlers) {
  if (!body || body.jsonrpc !== "2.0" || !body.method) {
    return rpcErr(body?.id, -32600, "Invalid JSON-RPC 2.0 request");
  }
  const { id, method, params = {} } = body;

  if (method === "initialize") {
    return rpcOk(id, {
      protocolVersion: "2024-11-05",
      capabilities: { tools: {} },
      serverInfo: MCP_SERVER_INFO
    });
  }
  if (method === "notifications/initialized") {
    return rpcOk(id, {});
  }
  if (method === "ping") {
    return rpcOk(id, {});
  }
  if (method === "tools/list") {
    return rpcOk(id, { tools: MCP_TOOLS });
  }
  if (method === "tools/call") {
    const toolName = params?.name;
    const args = params?.arguments || {};
    const fn = handlers[toolName];
    if (!fn) return rpcErr(id, -32601, `Unknown tool: ${toolName}`);
    try {
      const payload = await fn(args);
      return rpcOk(id, {
        content: [{ type: "text", text: JSON.stringify(payload, null, 2) }]
      });
    } catch (err) {
      return rpcOk(id, {
        isError: true,
        content: [{ type: "text", text: String(err?.message || err) }]
      });
    }
  }
  return rpcErr(id, -32601, `Unsupported MCP method: ${method}`);
}
