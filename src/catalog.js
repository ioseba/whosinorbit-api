// Curated reference catalog bundled with whosinorbit-api (stations, spaceports, flagship machines).

export const ORBIT_CATALOG_BENCHMARK = {
  totalTrackedObjects: 32258,
  activeSatellites: 19810,
  rocketBodies: 2224,
  debris: 10219,
  note: "Public catalog benchmark referencing CelesTrak / Space-Track classifications."
};

export const SPACE_STATIONS = [
  { id: "iss", name: "International Space Station", noradId: "25544", altitudeKm: 420, inclinationDeg: 51.6, agencies: ["NASA", "Roscosmos", "ESA", "JAXA", "CSA"], continuousCrewSince: "2000-11-02" },
  { id: "tiangong", name: "Tiangong Space Station", noradId: "48274", altitudeKm: 390, inclinationDeg: 41.5, agencies: ["CMSA", "CNSA"], continuousCrewSince: "2021-06-17" }
];

export const GLOBAL_SPACEPORTS = [
  { id: "ksc", name: "Kennedy Space Center / Cape Canaveral", country: "US", lat: 28.57, lon: -80.65, operator: "NASA, SpaceX, ULA, Blue Origin", inclination: "28.5°–51.6°", rockets: ["Falcon 9", "Falcon Heavy", "SLS", "Vulcan", "New Glenn"] },
  { id: "starbase", name: "Starbase, Boca Chica", country: "US", lat: 25.997, lon: -97.157, operator: "SpaceX", inclination: "26°–30°", rockets: ["Starship / Super Heavy"] },
  { id: "vsfb", name: "Vandenberg Space Force Base", country: "US", lat: 34.742, lon: -120.572, operator: "US Space Force, SpaceX, Firefly", inclination: "63°–100°", rockets: ["Falcon 9", "Alpha", "Minotaur"] },
  { id: "wallops", name: "Wallops Flight Facility / MARS", country: "US", lat: 37.94, lon: -75.466, operator: "NASA, Rocket Lab, Northrop", inclination: "37°–51.6°", rockets: ["Electron", "Neutron", "Antares"] },
  { id: "kourou", name: "Guiana Space Centre, Kourou", country: "FR", lat: 5.236, lon: -52.768, operator: "ESA, CNES, Arianespace", inclination: "5°–98°", rockets: ["Ariane 6", "Vega-C"] },
  { id: "andoya", name: "Andøya Spaceport", country: "NO", lat: 69.294, lon: 16.02, operator: "Andøya Space, Isar Aerospace", inclination: "85°–100°", rockets: ["Spectrum"] },
  { id: "baikonur", name: "Baikonur Cosmodrome", country: "RU", lat: 45.965, lon: 63.305, operator: "Roscosmos", inclination: "51.6°", rockets: ["Soyuz 2.1a/b", "Proton-M"] },
  { id: "vostochny", name: "Vostochny Cosmodrome", country: "RU", lat: 51.884, lon: 128.334, operator: "Roscosmos", inclination: "51.7°–98°", rockets: ["Soyuz 2.1b", "Angara A5"] },
  { id: "wenchang", name: "Wenchang Space Launch Site", country: "CN", lat: 19.614, lon: 110.951, operator: "CNSA, CASC", inclination: "19°–41.5°", rockets: ["Long March 5", "Long March 7", "Long March 8", "Long March 10"] },
  { id: "jiuquan", name: "Jiuquan Satellite Launch Center", country: "CN", lat: 40.96, lon: 100.291, operator: "CMSA, LandSpace, Galactic Energy", inclination: "41.5°–98°", rockets: ["Long March 2F", "Zhuque-2", "Ceres-1"] },
  { id: "xichang", name: "Xichang Satellite Launch Center", country: "CN", lat: 28.246, lon: 102.027, operator: "CASC", inclination: "28°", rockets: ["Long March 2C", "Long March 3B"] },
  { id: "sriharikota", name: "Satish Dhawan Space Centre", country: "IN", lat: 13.72, lon: 80.23, operator: "ISRO, Skyroot, Agnikul", inclination: "13°–98°", rockets: ["LVM3", "PSLV", "SSLV", "HLVM3"] },
  { id: "tanegashima", name: "Tanegashima Space Center", country: "JP", lat: 30.4, lon: 130.97, operator: "JAXA, Mitsubishi Heavy", inclination: "30°–98°", rockets: ["H3"] },
  { id: "mahia", name: "Launch Complex 1, Mahia", country: "NZ", lat: -39.262, lon: 177.865, operator: "Rocket Lab", inclination: "39°–100°", rockets: ["Electron"] }
];

export const FLAGSHIP_MACHINES = [
  { id: "iss", name: "International Space Station", category: "station", orbit: "LEO 420 km", noradId: "25544", agency: "NASA/Roscosmos/ESA/JAXA/CSA" },
  { id: "tiangong", name: "Tiangong Space Station", category: "station", orbit: "LEO 390 km", noradId: "48274", agency: "CMSA/CNSA" },
  { id: "hubble", name: "Hubble Space Telescope", category: "telescope", orbit: "LEO 535 km", noradId: "20580", agency: "NASA/ESA" },
  { id: "jwst", name: "James Webb Space Telescope", category: "telescope", orbit: "Sun-Earth L2", noradId: "50463", agency: "NASA/ESA/CSA" },
  { id: "euclid", name: "Euclid Space Telescope", category: "telescope", orbit: "Sun-Earth L2", noradId: "57206", agency: "ESA" },
  { id: "starlink", name: "Starlink Constellation", category: "constellation", orbit: "LEO 540–570 km", noradId: null, agency: "SpaceX" },
  { id: "oneweb", name: "OneWeb (Eutelsat)", category: "constellation", orbit: "LEO 1,200 km", noradId: null, agency: "Eutelsat OneWeb" },
  { id: "gps", name: "GPS Constellation", category: "gnss", orbit: "MEO 20,200 km", noradId: null, agency: "US Space Force" },
  { id: "galileo", name: "Galileo GNSS", category: "gnss", orbit: "MEO 23,222 km", noradId: null, agency: "EUSPA/ESA" },
  { id: "beidou", name: "BeiDou-3 Navigation", category: "gnss", orbit: "MEO/IGSO/GEO", noradId: null, agency: "CNSA" },
  { id: "voyager-1", name: "Voyager 1", category: "deepspace", orbit: "Interstellar", noradId: null, agency: "NASA JPL" },
  { id: "perseverance", name: "Perseverance Rover", category: "planetary", orbit: "Mars Jezero Crater", noradId: null, agency: "NASA JPL" }
];
