// Pure zero-dependency orbital look-angle and celestial state calculations.

const EARTH_RADIUS_KM = 6371.0;
const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;
const COMPASS = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"];

function haversineKm(lat1, lon1, lat2, lon2) {
  const dLat = (lat2 - lat1) * DEG2RAD;
  const dLon = (lon2 - lon1) * DEG2RAD;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * DEG2RAD) * Math.cos(lat2 * DEG2RAD) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(a)));
}

function initialBearingDeg(lat1, lon1, lat2, lon2) {
  const p1 = lat1 * DEG2RAD;
  const p2 = lat2 * DEG2RAD;
  const dLon = (lon2 - lon1) * DEG2RAD;
  const y = Math.sin(dLon) * Math.cos(p2);
  const x = Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dLon);
  return ((Math.atan2(y, x) * RAD2DEG) + 360) % 360;
}

/**
 * Computes real-time observer look angles (azimuth, elevation, slant range, horizon check)
 * for any spacecraft given observer lat/lon and satellite lat/lon/altitude.
 */
export function computeLookAngles(obsLat, obsLon, satLat, satLon, satAltKm) {
  const groundKm = haversineKm(obsLat, obsLon, satLat, satLon);
  const centralAngle = groundKm / EARTH_RADIUS_KM;
  const rSat = EARTH_RADIUS_KM + Number(satAltKm || 420);
  const slantRangeKm = Math.sqrt(EARTH_RADIUS_KM ** 2 + rSat ** 2 - 2 * EARTH_RADIUS_KM * rSat * Math.cos(centralAngle));
  const cosZ = (rSat * Math.cos(centralAngle) - EARTH_RADIUS_KM) / Math.max(0.001, slantRangeKm);
  const elevationDeg = Math.asin(Math.max(-1, Math.min(1, cosZ))) * RAD2DEG;
  const azimuthDeg = initialBearingDeg(obsLat, obsLon, satLat, satLon);
  const compass = COMPASS[Math.round(azimuthDeg / 22.5) % 16];

  return {
    observer: { latitude: Number(obsLat.toFixed(4)), longitude: Number(obsLon.toFixed(4)) },
    groundDistanceKm: Number(groundKm.toFixed(1)),
    slantRangeKm: Number(slantRangeKm.toFixed(1)),
    azimuthDeg: Number(azimuthDeg.toFixed(1)),
    compass,
    elevationDeg: Number(elevationDeg.toFixed(1)),
    visibleAboveHorizon: elevationDeg > 0,
    optimalViewing: elevationDeg >= 10
  };
}

/**
 * Computes live Sun/Moon/Earth orbital context without external API calls.
 */
export function computeSolarSystemState(date = new Date()) {
  const startOfYear = Date.UTC(date.getUTCFullYear(), 0, 0);
  const dayOfYear = (date.getTime() - startOfYear) / 86400000;
  const solarDeclinationDeg = -23.44 * Math.cos(((2 * Math.PI) / 365) * (dayOfYear + 10));
  const utcHours = date.getUTCHours() + date.getUTCMinutes() / 60 + date.getUTCSeconds() / 3600;
  let subsolarLonDeg = 180 - utcHours * 15;
  while (subsolarLonDeg > 180) subsolarLonDeg -= 360;
  while (subsolarLonDeg < -180) subsolarLonDeg += 360;

  // Synodic lunar cycle anchored at known New Moon (2000-01-06T18:14:00Z)
  const synodicDays = 29.53058867;
  const knownNewMoonMs = Date.UTC(2000, 0, 6, 18, 14, 0);
  const daysSince = (date.getTime() - knownNewMoonMs) / 86400000;
  const phaseFrac = ((daysSince % synodicDays) + synodicDays) % synodicDays / synodicDays;
  const illuminationPct = Math.round(((1 - Math.cos(phaseFrac * Math.PI * 2)) / 2) * 1000) / 10;

  const phaseName =
    phaseFrac < 0.03 || phaseFrac > 0.97 ? "New Moon" :
    phaseFrac < 0.22 ? "Waxing Crescent" :
    phaseFrac < 0.28 ? "First Quarter" :
    phaseFrac < 0.47 ? "Waxing Gibbous" :
    phaseFrac < 0.53 ? "Full Moon" :
    phaseFrac < 0.72 ? "Waning Gibbous" :
    phaseFrac < 0.78 ? "Last Quarter" : "Waning Crescent";

  // Continuous human presence in space since Expedition 1 arrived (2000-11-02T09:21:00Z)
  const exp1Ms = Date.UTC(2000, 10, 2, 9, 21, 0);
  const continuousHumanDays = Math.floor((date.getTime() - exp1Ms) / 86400000);

  // Approximate cumulative ISS orbits (~15.5 orbits/day since Zarya launch 1998-11-20)
  const zaryaMs = Date.UTC(1998, 10, 20, 6, 40, 0);
  const issEstimatedOrbits = Math.floor(((date.getTime() - zaryaMs) / 86400000) * 15.49);

  return {
    timestampUtc: date.toISOString(),
    sun: {
      subsolarLatitudeDeg: Number(solarDeclinationDeg.toFixed(2)),
      subsolarLongitudeDeg: Number(subsolarLonDeg.toFixed(2)),
      declinationDeg: Number(solarDeclinationDeg.toFixed(2))
    },
    moon: {
      phaseName,
      phaseCycleFraction: Number(phaseFrac.toFixed(3)),
      illuminationPct,
      ageDays: Number((phaseFrac * synodicDays).toFixed(1))
    },
    humanity: {
      continuousPresenceDays: continuousHumanDays,
      continuousPresenceSinceUtc: "2000-11-02T09:21:00Z",
      issEstimatedOrbits
    }
  };
}
