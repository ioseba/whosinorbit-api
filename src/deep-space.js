// Live NASA Deep Space Network (DSN) XML parser + JPL Horizons heliocentric ephemeris engine.
// Zero API keys required. Standard Web Fetch API (works in serverless edge & Node 20+).

const UA = "WhosInOrbit-OpenAPI/2.1 (+https://github.com/ioseba/whosinorbit-api)";
const AU_KM = 149597870.7;
const LIGHT_SPEED_KMS = 299792.458;

// Official DSN short-code -> human-readable mission names (public NASA catalog)
export const DSN_SPACECRAFT_NAMES = {
  VGR1: "Voyager 1",
  VGR2: "Voyager 2",
  NHPC: "New Horizons",
  JNO: "Juno",
  EURC: "Europa Clipper",
  PSYC: "Psyche",
  LUCY: "Lucy",
  MRO: "Mars Reconnaissance Orbiter",
  M01O: "Mars Odyssey",
  MVN: "MAVEN",
  MEX: "Mars Express",
  TGO: "ExoMars TGO",
  MSL: "Curiosity Rover",
  M20: "Perseverance Rover",
  JWST: "James Webb Space Telescope",
  EUCL: "Euclid",
  SOHO: "SOHO",
  SPP: "Parker Solar Probe",
  SOLO: "Solar Orbiter",
  STA: "STEREO-A",
  KPLO: "Danuri (KPLO)",
  LRO: "Lunar Reconnaissance Orbiter",
  CAP: "CAPSTONE",
  HERA: "Hera",
  MMX: "MMX",
  BC: "BepiColombo",
  SWFO: "SWFO-L1",
  MMS1: "MMS-1",
  MMS2: "MMS-2",
  MMS3: "MMS-3",
  MMS4: "MMS-4",
  CHDR: "Chandra X-ray",
  RST: "Nancy Grace Roman (test)",
  ACE: "ACE",
  DSCO: "DSCOVR",
  WIND: "WIND",
  TESS: "TESS",
  DSN: "DSN Maintenance",
  DSS: "Station Calibration"
};

// JPL Horizons targets: all 8 planets + 16 iconic active/farthest human-made probes
export const HORIZONS_BODIES = [
  { id: "mercury", command: "199", name: "Mercury", kind: "planet", color: "#9aa5b1", radiusAu: 0.387 },
  { id: "venus", command: "299", name: "Venus", kind: "planet", color: "#e8c882", radiusAu: 0.723 },
  { id: "earth", command: "399", name: "Earth", kind: "planet", color: "#5da3ff", radiusAu: 1.0 },
  { id: "mars", command: "499", name: "Mars", kind: "planet", color: "#f97316", radiusAu: 1.524 },
  { id: "jupiter", command: "599", name: "Jupiter", kind: "planet", color: "#d6a97a", radiusAu: 5.204 },
  { id: "saturn", command: "699", name: "Saturn", kind: "planet", color: "#e6d19a", radiusAu: 9.582 },
  { id: "uranus", command: "799", name: "Uranus", kind: "planet", color: "#7dd3fc", radiusAu: 19.201 },
  { id: "neptune", command: "899", name: "Neptune", kind: "planet", color: "#60a5fa", radiusAu: 30.047 },

  { id: "voyager-1", command: "-31", dsnCode: "VGR1", name: "Voyager 1", agency: "NASA JPL", kind: "interstellar", launched: "1977-09-05", status: "Active", color: "#d4ff47", note: "Farthest human-made object in history (crossed heliopause 2012)." },
  { id: "voyager-2", command: "-32", dsnCode: "VGR2", name: "Voyager 2", agency: "NASA JPL", kind: "interstellar", launched: "1977-08-20", status: "Active", color: "#d4ff47", note: "Only spacecraft to fly by all four giant planets." },
  { id: "pioneer-10", command: "-23", name: "Pioneer 10", agency: "NASA Ames", kind: "interstellar", launched: "1972-03-02", status: "Silent", color: "#8899ae", note: "First spacecraft through asteroid belt & Jupiter flyby (last signal 2003)." },
  { id: "pioneer-11", command: "-24", name: "Pioneer 11", agency: "NASA Ames", kind: "interstellar", launched: "1973-04-06", status: "Silent", color: "#8899ae", note: "First Saturn flyby (last signal 1995)." },
  { id: "new-horizons", command: "-98", dsnCode: "NHPC", name: "New Horizons", agency: "NASA/APL", kind: "deepspace", launched: "2006-01-19", status: "Active", color: "#a5f3fc", note: "First Pluto flyby (2015); now exploring the Kuiper Belt." },
  { id: "juno", command: "-61", dsnCode: "JNO", name: "Juno", agency: "NASA JPL", kind: "probe", launched: "2011-08-05", status: "Active", color: "#fbbf24", note: "Polar orbiter studying Jupiter's atmosphere & magnetosphere." },
  { id: "lucy", command: "-49", dsnCode: "LUCY", name: "Lucy", agency: "NASA", kind: "probe", launched: "2021-10-16", status: "Active", color: "#f0f5fa", note: "En route to explore Jupiter Trojan asteroids." },
  { id: "psyche", command: "-255", dsnCode: "PSYC", name: "Psyche", agency: "NASA/ASU", kind: "probe", launched: "2023-10-13", status: "Active", color: "#c0cee0", note: "Heading to metal-rich asteroid 16 Psyche." },
  { id: "europa-clipper", command: "-159", dsnCode: "EURC", name: "Europa Clipper", agency: "NASA JPL", kind: "probe", launched: "2024-10-14", status: "Active", color: "#93c5fd", note: "Investigating Europa's subsurface ocean habitability." },
  { id: "hera", command: "-91", dsnCode: "HERA", name: "Hera", agency: "ESA", kind: "probe", launched: "2024-10-07", status: "Active", color: "#6ee7b7", note: "ESA planetary defense survey of DART's target Dimorphos." },
  { id: "jwst", command: "-170", dsnCode: "JWST", name: "James Webb", agency: "NASA/ESA/CSA", kind: "observatory", launched: "2021-12-25", status: "Active", color: "#fde047", note: "6.5 m infrared observatory orbiting Sun-Earth L2." },
  { id: "euclid", command: "-680", dsnCode: "EUCL", name: "Euclid", agency: "ESA", kind: "observatory", launched: "2023-07-01", status: "Active", color: "#a78bfa", note: "Mapping dark matter & dark energy from Sun-Earth L2." },
  { id: "aditya-l1", command: "-156", name: "Aditya-L1", agency: "ISRO", kind: "observatory", launched: "2023-09-02", status: "Active", color: "#fb923c", note: "India's solar observatory stationed at Sun-Earth L1." },
  { id: "solar-orbiter", command: "-144", dsnCode: "SOLO", name: "Solar Orbiter", agency: "ESA/NASA", kind: "probe", launched: "2020-02-10", status: "Active", color: "#fcd34d", note: "Imaging the Sun's polar regions up close." },
  { id: "parker", command: "-96", dsnCode: "SPP", name: "Parker Solar Probe", agency: "NASA/APL", kind: "probe", launched: "2018-08-12", status: "Active", color: "#f87171", note: "Fastest human-made object, touching the solar corona." },
  { id: "bepicolombo", command: "-121", dsnCode: "BC", name: "BepiColombo", agency: "ESA/JAXA", kind: "probe", launched: "2018-10-20", status: "Active", color: "#cbd5e1", note: "Dual-orbiter mission to Mercury." }
];

function attr(tag, name) {
  const m = tag.match(new RegExp(`\\b${name}="([^"]*)"`, "i"));
  return m ? m[1] : "";
}

export function parseDsnXml(xml) {
  const stations = [];
  let current = null;
  const tokenRe = /<(station|dish|upSignal|downSignal|target)\b([^>]*?)\/?>/g;
  let m;
  let currentDish = null;

  while ((m = tokenRe.exec(xml)) !== null) {
    const type = m[1];
    const attrs = m[2];
    if (type === "station") {
      current = {
        id: attr(attrs, "name"),
        name: attr(attrs, "friendlyName") || attr(attrs, "name"),
        timeUtc: attr(attrs, "timeUTC") ? new Date(Number(attr(attrs, "timeUTC"))).toISOString() : null,
        dishes: []
      };
      stations.push(current);
      currentDish = null;
    } else if (type === "dish" && current) {
      currentDish = {
        name: attr(attrs, "name"),
        azimuthDeg: Number(attr(attrs, "azimuthAngle")) || 0,
        elevationDeg: Number(attr(attrs, "elevationAngle")) || 0,
        windSpeedKmh: attr(attrs, "windSpeed") ? Number(attr(attrs, "windSpeed")) : null,
        activity: attr(attrs, "activity") || "",
        targets: [],
        uplinks: [],
        downlinks: []
      };
      current.dishes.push(currentDish);
    } else if (type === "target" && currentDish) {
      const code = attr(attrs, "name");
      const rtltRaw = Number(attr(attrs, "rtlt"));
      currentDish.targets.push({
        code,
        name: DSN_SPACECRAFT_NAMES[code] || code,
        uplegRangeKm: Number(attr(attrs, "uplegRange")) > 0 ? Number(attr(attrs, "uplegRange")) : null,
        downlegRangeKm: Number(attr(attrs, "downlegRange")) > 0 ? Number(attr(attrs, "downlegRange")) : null,
        roundTripLightSec: rtltRaw > 0 ? rtltRaw : null
      });
    } else if ((type === "upSignal" || type === "downSignal") && currentDish) {
      const sc = attr(attrs, "spacecraft");
      const sig = {
        active: attr(attrs, "active") === "true",
        spacecraftCode: sc,
        spacecraftName: DSN_SPACECRAFT_NAMES[sc] || sc,
        band: attr(attrs, "band") || "",
        signalType: attr(attrs, "signalType") || "",
        dataRateBps: Number(attr(attrs, "dataRate")) || 0,
        powerDbm: Number(attr(attrs, "power")) || 0
      };
      if (type === "upSignal") currentDish.uplinks.push(sig);
      else currentDish.downlinks.push(sig);
    }
  }

  const activeSpacecraft = [];
  const seen = new Set();
  for (const st of stations) {
    for (const d of st.dishes) {
      for (const sig of [...d.downlinks, ...d.uplinks]) {
        if (!sig.active || !sig.spacecraftCode || sig.spacecraftCode === "DSN" || sig.spacecraftCode === "DSS") continue;
        const key = `${st.name}:${d.name}:${sig.spacecraftCode}`;
        if (!seen.has(key)) {
          seen.add(key);
          activeSpacecraft.push({
            station: st.name,
            dish: d.name,
            code: sig.spacecraftCode,
            name: sig.spacecraftName,
            band: sig.band,
            downlinkBps: d.downlinks.find((x) => x.active && x.spacecraftCode === sig.spacecraftCode)?.dataRateBps || 0,
            powerDbm: d.downlinks.find((x) => x.active && x.spacecraftCode === sig.spacecraftCode)?.powerDbm || null
          });
        }
      }
    }
  }

  return {
    updatedAtUtc: new Date().toISOString(),
    stationsCount: stations.length,
    activeLinksCount: activeSpacecraft.length,
    activeLinks: activeSpacecraft,
    stations,
    source: "eyes.nasa.gov/dsn"
  };
}

export async function fetchDeepSpaceNetwork() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 7000);
  try {
    const res = await fetch("https://eyes.nasa.gov/dsn/data/dsn.xml", {
      headers: { "User-Agent": UA, Accept: "application/xml,text/xml" },
      signal: controller.signal
    });
    if (!res.ok) throw new Error(`DSN HTTP ${res.status}`);
    const xml = await res.text();
    return parseDsnXml(xml);
  } finally {
    clearTimeout(timer);
  }
}

export function parseHorizonsVectors(resultText) {
  const text = String(resultText || "");
  const pos = text.match(/X\s*=\s*([+-]?\d+\.\d+E[+-]\d+)\s+Y\s*=\s*([+-]?\d+\.\d+E[+-]\d+)\s+Z\s*=\s*([+-]?\d+\.\d+E[+-]\d+)/);
  if (!pos) return null;
  const xAu = Number(pos[1]);
  const yAu = Number(pos[2]);
  const zAu = Number(pos[3]);
  const vel = text.match(/VX\s*=\s*([+-]?\d+\.\d+E[+-]\d+)\s+VY\s*=\s*([+-]?\d+\.\d+E[+-]\d+)\s+VZ\s*=\s*([+-]?\d+\.\d+E[+-]\d+)/);
  const speedAuPerDay = vel ? Math.hypot(Number(vel[1]), Number(vel[2]), Number(vel[3])) : null;
  const speedKms = speedAuPerDay !== null ? Number(((speedAuPerDay * AU_KM) / 86400).toFixed(2)) : null;
  const distSunAu = Math.hypot(xAu, yAu, zAu);
  return {
    xAu: Number(xAu.toFixed(5)),
    yAu: Number(yAu.toFixed(5)),
    zAu: Number(zAu.toFixed(5)),
    vxAuDay: vel ? Number(Number(vel[1]).toFixed(6)) : 0,
    vyAuDay: vel ? Number(Number(vel[2]).toFixed(6)) : 0,
    vzAuDay: vel ? Number(Number(vel[3]).toFixed(6)) : 0,
    distanceSunAu: Number(distSunAu.toFixed(4)),
    distanceSunKm: Math.round(distSunAu * AU_KM),
    speedKms
  };
}

async function fetchHorizonsOne(body, today, tomorrow) {
  const url = `https://ssd.jpl.nasa.gov/api/horizons.api?format=json&COMMAND=%27${encodeURIComponent(body.command)}%27&OBJ_DATA=NO&MAKE_EPHEM=YES&EPHEM_TYPE=VECTORS&CENTER=%27500@10%27&START_TIME=%27${today}%27&STOP_TIME=%27${tomorrow}%27&STEP_SIZE=%271d%27&OUT_UNITS=%27AU-D%27&VEC_TABLE=2`;
  for (let attempt = 0; attempt < 2; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8500);
    try {
      const res = await fetch(url, { headers: { "User-Agent": UA, Accept: "application/json" }, signal: controller.signal });
      if (res.ok) {
        const data = await res.json();
        const vec = parseHorizonsVectors(data?.result);
        if (vec) return { ...body, ...vec };
      }
    } catch {} finally {
      clearTimeout(timer);
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  return null;
}

export async function fetchSolarSystemEphemeris() {
  const now = new Date();
  const today = now.toISOString().slice(0, 10);
  const tomorrow = new Date(now.getTime() + 86400000).toISOString().slice(0, 10);

  // Batch gently (3 concurrent) with retry so all 24 planets + probes succeed without JPL rate limits
  const results = [];
  for (let i = 0; i < HORIZONS_BODIES.length; i += 3) {
    const chunk = HORIZONS_BODIES.slice(i, i + 3);
    const settled = await Promise.allSettled(chunk.map((b) => fetchHorizonsOne(b, today, tomorrow)));
    for (const s of settled) {
      if (s.status === "fulfilled" && s.value) results.push(s.value);
    }
    if (i + 3 < HORIZONS_BODIES.length) await new Promise((r) => setTimeout(r, 120));
  }

  const earth = results.find((b) => b.id === "earth");
  const enriched = results.map((b) => {
    let distEarthAu = null, distEarthKm = null, oneWayLightSec = null;
    if (earth) {
      distEarthAu = Math.hypot(b.xAu - earth.xAu, b.yAu - earth.yAu, b.zAu - earth.zAu);
      distEarthKm = Math.round(distEarthAu * AU_KM);
      oneWayLightSec = Math.round(distEarthKm / LIGHT_SPEED_KMS);
    }
    const raDeg = ((Math.atan2(b.yAu, b.xAu) * 180) / Math.PI + 360) % 360;
    const decDeg = (Math.atan2(b.zAu, Math.hypot(b.xAu, b.yAu)) * 180) / Math.PI;
    return {
      ...b,
      distanceEarthAu: distEarthAu !== null ? Number(distEarthAu.toFixed(4)) : null,
      distanceEarthKm: distEarthKm,
      oneWayLightSec,
      eclipticLonDeg: Number(raDeg.toFixed(2)),
      eclipticLatDeg: Number(decDeg.toFixed(2))
    };
  });

  const farthest = [...enriched].filter((b) => b.kind !== "planet").sort((a, b) => b.distanceSunAu - a.distanceSunAu)[0] || null;
  return {
    epochDateUtc: `${today}T00:00:00Z`,
    updatedAtUtc: now.toISOString(),
    frame: "Heliocentric ecliptic J2000 (AU)",
    count: enriched.length,
    farthestHumanObject: farthest ? {
      name: farthest.name,
      distanceSunAu: farthest.distanceSunAu,
      distanceEarthKm: farthest.distanceEarthKm,
      oneWayLightHours: farthest.oneWayLightSec ? Number((farthest.oneWayLightSec / 3600).toFixed(2)) : null
    } : null,
    bodies: enriched,
    source: "ssd.jpl.nasa.gov/api/horizons.api"
  };
}
