// Modular zero-API-key upstream adapters with strict timeouts and graceful degradation.

const UA = "WhosInOrbit-OpenAPI/1.0 (+https://github.com/whosinorbit/whosinorbit-api)";

export async function fetchJsonSafe(url, timeoutMs = 6500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": UA, Accept: "application/json" },
      signal: controller.signal
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchRosterCorquaid() {
  const data = await fetchJsonSafe(
    "https://corquaid.github.io/international-space-station-APIs/JSON/people-in-space.json",
    6500
  );
  const people = Array.isArray(data?.people) ? data.people : [];
  return {
    source: "corquaid",
    members: people.map((p) => {
      const social = [];
      if (p.twitter) social.push({ platform: "X", url: p.twitter });
      if (p.instagram) social.push({ platform: "Instagram", url: p.instagram });
      if (p.facebook) social.push({ platform: "Facebook", url: p.facebook });
      return {
        name: p.name,
        country: p.country || "",
        countryCode: (p.flag_code || "INT").toUpperCase(),
        agency: p.agency || "",
        role: p.position || "Crew Member",
        station: p.iss ? "ISS" : p.spacecraft,
        isIss: Boolean(p.iss),
        spacecraft: p.spacecraft || "",
        launchedUtc: p.launched ? new Date(Number(p.launched) * 1000).toISOString() : null,
        daysInSpace: Number.isFinite(Number(p.days_in_space)) ? Number(p.days_in_space) : null,
        wikiUrl: p.url || "",
        imageUrl: p.image || "",
        social
      };
    })
  };
}

export async function fetchRosterOpenNotify() {
  const data = await fetchJsonSafe("http://api.open-notify.org/astros.json", 5000);
  const people = Array.isArray(data?.people) ? data.people : [];
  return {
    source: "open-notify",
    members: people.map((p) => ({
      name: p.name,
      station: p.craft || "Unknown",
      spacecraft: p.craft || "Unknown"
    }))
  };
}

export async function fetchRosterLl2() {
  const data = await fetchJsonSafe("https://ll.thespacedevs.com/2.3.0/spacestations/?status=1&mode=detailed&limit=5", 6500);
  const stations = Array.isArray(data?.results) ? data.results : [];
  const members = [];
  for (const st of stations) {
    for (const exp of st.active_expeditions || []) {
      for (const item of exp.crew || []) {
        const a = item?.astronaut;
        if (!a?.name) continue;
        members.push({
          name: a.name,
          country: a?.nationality?.[0]?.name || "",
          countryCode: (a?.nationality?.[0]?.alpha_2_code || "INT").toUpperCase(),
          agency: a?.agency?.abbrev || a?.agency?.name || "",
          role: item?.role?.role || "Crew Member",
          station: st.name || "",
          spacecraft: exp.name || st.name || "",
          launchedUtc: exp.start || null,
          wikiUrl: a.wiki || "",
          imageUrl: a?.image?.thumbnail_url || a?.image?.image_url || ""
        });
      }
    }
  }
  return { source: "launch-library-2", members };
}

export async function fetchWikipediaSummary(wikiUrl) {
  const match = String(wikiUrl || "").match(/\/wiki\/([^#?]+)/);
  if (!match) return { bio: "", bioShort: "", thumb: "" };
  try {
    const data = await fetchJsonSafe(`https://en.wikipedia.org/api/rest_v1/page/summary/${match[1]}`, 3500);
    const extract = String(data?.extract || "").replace(/\s+/g, " ").trim();
    const bioShort = extract.length > 170 ? `${extract.slice(0, 167).trim()}…` : extract;
    const thumb = String(data?.thumbnail?.source || data?.originalimage?.source || "");
    return { bio: extract, bioShort, thumb };
  } catch {
    return { bio: "", bioShort: "", thumb: "" };
  }
}

export async function fetchSatelliteTelemetry(noradId = "25544") {
  const safeId = String(noradId).replace(/[^0-9]/g, "") || "25544";
  const d = await fetchJsonSafe(`https://api.wheretheiss.at/v1/satellites/${safeId}`, 5000);
  return {
    noradId: safeId,
    name: d.name || `NORAD ${safeId}`,
    latitude: Number(d.latitude.toFixed(4)),
    longitude: Number(d.longitude.toFixed(4)),
    altitudeKm: Number(d.altitude.toFixed(1)),
    velocityKmh: Math.round(d.velocity),
    footprintKm: Number((d.footprint || 0).toFixed(0)),
    visibility: d.visibility || "unknown",
    timestampUtc: new Date(d.timestamp * 1000).toISOString(),
    source: "wheretheiss.at"
  };
}

export async function fetchCelesTrakGp(noradId = "25544") {
  const safeId = String(noradId).replace(/[^0-9]/g, "") || "25544";
  const rows = await fetchJsonSafe(`https://celestrak.org/NORAD/elements/gp.php?CATNR=${safeId}&FORMAT=json`, 6500);
  const gp = Array.isArray(rows) ? rows[0] : rows;
  if (!gp) throw new Error("GP record not found");
  return {
    noradId: String(gp.NORAD_CAT_ID || safeId),
    objectName: gp.OBJECT_NAME,
    epochUtc: gp.EPOCH,
    inclinationDeg: gp.INCLINATION,
    eccentricity: gp.ECCENTRICITY,
    meanMotionRevPerDay: gp.MEAN_MOTION,
    raOfAscNode: gp.RA_OF_ASC_NODE,
    argOfPericenter: gp.ARG_OF_PERICENTER,
    source: "celestrak.org"
  };
}

export async function fetchNoaaSpaceWeather() {
  const [kpRes, windRes] = await Promise.all([
    fetchJsonSafe("https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json", 5000).catch(() => null),
    fetchJsonSafe("https://services.swpc.noaa.gov/products/summary/solar-wind-speed.json", 5000).catch(() => null)
  ]);
  let latestKp = null;
  let kpTimeUtc = null;
  if (Array.isArray(kpRes) && kpRes.length > 0) {
    const last = kpRes[kpRes.length - 1];
    if (Array.isArray(last)) {
      kpTimeUtc = last[0];
      latestKp = Number(last[1]);
    } else if (last && typeof last === "object") {
      kpTimeUtc = last.time_tag || null;
      latestKp = Number(last.Kp ?? last.kp);
    }
    if (!Number.isFinite(latestKp)) latestKp = null;
  }
  const windRow = Array.isArray(windRes) ? windRes[windRes.length - 1] : windRes;
  const windSpeed = Number(windRow?.proton_speed ?? windRow?.WindSpeed);
  const stormLevel = latestKp === null ? "Unknown"
    : latestKp >= 8 ? "G4–G5 Severe"
    : latestKp >= 7 ? "G3 Strong"
    : latestKp >= 6 ? "G2 Moderate"
    : latestKp >= 5 ? "G1 Minor Storm"
    : "Quiet";
  return {
    kpIndex: latestKp,
    kpObservedUtc: kpTimeUtc,
    geomagneticStatus: stormLevel,
    solarWindSpeedKms: Number.isFinite(windSpeed) ? windSpeed : null,
    solarWindTimeUtc: windRow?.time_tag || windRow?.TimeStamp || null,
    source: "services.swpc.noaa.gov"
  };
}

export async function fetchJplCloseApproaches(limit = 6) {
  const today = new Date().toISOString().slice(0, 10);
  const url = `https://ssd-api.jpl.nasa.gov/cad.api?date-min=${today}&dist-max=0.05&sort=date&limit=${limit}`;
  const data = await fetchJsonSafe(url, 6500);
  const fields = data?.fields || [];
  const rows = data?.data || [];
  const idx = (k) => fields.indexOf(k);
  return {
    count: Number(data?.count || rows.length),
    objects: rows.map((r) => ({
      designation: r[idx("des")],
      approachTimeUtc: r[idx("cd")],
      distanceAu: Number(r[idx("dist")]),
      distanceLunar: Number((Number(r[idx("dist")]) * 389.17).toFixed(2)),
      relativeVelocityKms: Number(Number(r[idx("v_rel")]).toFixed(2)),
      absoluteMagnitudeH: Number(r[idx("h")])
    })),
    source: "ssd-api.jpl.nasa.gov"
  };
}

export async function fetchUpcomingLaunches(limit = 8) {
  const urls = [
    `https://ll.thespacedevs.com/2.3.0/launches/upcoming/?limit=${limit}&mode=normal`,
    `https://lldev.thespacedevs.com/2.3.0/launches/upcoming/?limit=${limit}&mode=normal`
  ];
  for (const url of urls) {
    try {
      const r = await fetchJsonSafe(url, 6000);
      if (r?.results?.length) {
        return {
          launches: r.results.map((l) => ({
            id: l.id,
            name: l.name,
            netUtc: l.net ? new Date(l.net).toISOString() : null,
            provider: l?.launch_service_provider?.name || "Unknown",
            pad: l?.pad?.name || "",
            location: l?.pad?.location?.name || "",
            status: l?.status?.abbrev || "TBD"
          })),
          source: "thespacedevs.com"
        };
      }
    } catch {}
  }
  return { launches: [], source: "unavailable" };
}
