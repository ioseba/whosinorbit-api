// Curated J2000 Bright Star Catalog & Classic Constellation Lines (real Hipparcos / Yale BSC5 coordinates).
// Zero external dependencies — instant all-sky star map rendering on any client.

// [id, name, raHours, decDeg, mag, spectralColor, distLy, constellation]
export const BRIGHT_STARS = [
  ["sirius", "Sirius", 6.7525, -16.7161, -1.46, "#bcd8ff", 8.6, "CMa"],
  ["canopus", "Canopus", 6.3992, -52.6957, -0.74, "#f4f6ff", 310, "Car"],
  ["rigilkent", "Alpha Centauri", 14.6601, -60.834, -0.27, "#fff2cf", 4.37, "Cen"],
  ["arcturus", "Arcturus", 14.261, 19.1824, -0.05, "#ffc685", 36.7, "Boo"],
  ["vega", "Vega", 18.6156, 38.7837, 0.03, "#c4dcff", 25.0, "Lyr"],
  ["capella", "Capella", 5.2782, 45.998, 0.08, "#fff1c9", 42.9, "Aur"],
  ["rigel", "Rigel", 5.2423, -8.2016, 0.13, "#b4d2ff", 863, "Ori"],
  ["procyon", "Procyon", 7.655, 5.225, 0.34, "#f5f6ff", 11.46, "CMi"],
  ["achernar", "Achernar", 1.6286, -57.2368, 0.46, "#aecaff", 139, "Eri"],
  ["betelgeuse", "Betelgeuse", 5.9195, 7.4071, 0.5, "#ffad70", 548, "Ori"],
  ["hadar", "Hadar", 14.0637, -60.373, 0.61, "#a7c4ff", 392, "Cen"],
  ["altair", "Altair", 19.8464, 8.8683, 0.76, "#e6efff", 16.7, "Aql"],
  ["acrux", "Acrux", 12.4433, -63.0991, 0.76, "#a4c2ff", 321, "Cru"],
  ["aldebaran", "Aldebaran", 4.5987, 16.5093, 0.86, "#ffbe80", 65.3, "Tau"],
  ["antares", "Antares", 16.4901, -26.432, 0.96, "#ff9966", 550, "Sco"],
  ["spica", "Spica", 13.4199, -11.1613, 0.97, "#a6c3ff", 250, "Vir"],
  ["pollux", "Pollux", 7.7553, 28.0262, 1.14, "#ffd59d", 33.8, "Gem"],
  ["fomalhaut", "Fomalhaut", 22.9608, -29.6222, 1.16, "#dceaff", 25.1, "PsA"],
  ["deneb", "Deneb", 20.6905, 45.2803, 1.25, "#e0ecff", 2615, "Cyg"],
  ["mimosa", "Mimosa", 12.7953, -59.6888, 1.25, "#a6c3ff", 280, "Cru"],
  ["regulus", "Regulus", 10.1395, 11.9672, 1.35, "#b8d3ff", 79.3, "Leo"],
  ["adhara", "Adhara", 6.9771, -28.9721, 1.5, "#a7c4ff", 431, "CMa"],
  ["castor", "Castor", 7.5767, 31.8883, 1.58, "#dce9ff", 51.6, "Gem"],
  ["gacrux", "Gacrux", 12.5194, -57.1132, 1.63, "#ffac75", 88.6, "Cru"],
  ["shaula", "Shaula", 17.5601, -37.1038, 1.63, "#a8c5ff", 570, "Sco"],
  ["bellatrix", "Bellatrix", 5.4189, 6.3497, 1.64, "#aac8ff", 250, "Ori"],
  ["elnath", "Elnath", 5.4382, 28.6075, 1.65, "#b5d2ff", 131, "Tau"],
  ["alnilam", "Alnilam", 5.6036, -1.2019, 1.69, "#a4c2ff", 2000, "Ori"],
  ["alnair", "Alnair", 22.1372, -46.961, 1.74, "#b2d0ff", 101, "Gru"],
  ["alnitak", "Alnitak", 5.6793, -1.9426, 1.77, "#a3c1ff", 1260, "Ori"],
  ["alioth", "Alioth", 12.9005, 55.9598, 1.77, "#d9e7ff", 82.6, "UMa"],
  ["dubhe", "Dubhe", 11.0621, 61.751, 1.79, "#ffd59d", 123, "UMa"],
  ["mirfak", "Mirfak", 3.4054, 49.8612, 1.8, "#f5f4ff", 510, "Per"],
  ["wezen", "Wezen", 7.1399, -26.3932, 1.84, "#fff2cf", 1600, "CMa"],
  ["kaus", "Kaus Australis", 18.4029, -34.3846, 1.85, "#c5ddff", 143, "Sgr"],
  ["alkaid", "Alkaid", 13.7923, 49.3133, 1.86, "#abc9ff", 104, "UMa"],
  ["sargas", "Sargas", 17.6219, -42.9978, 1.87, "#fff4d9", 300, "Sco"],
  ["menkalinan", "Menkalinan", 5.9921, 44.9474, 1.9, "#d6e5ff", 81.1, "Aur"],
  ["polaris", "Polaris", 2.5303, 89.2641, 1.98, "#fff4d6", 433, "UMi"],
  ["mintaka", "Mintaka", 5.5334, -0.2991, 2.23, "#a5c3ff", 1200, "Ori"],
  ["saiph", "Saiph", 5.7959, -9.6696, 2.06, "#a4c2ff", 650, "Ori"],
  ["merak", "Merak", 11.0307, 56.3824, 2.37, "#dceaff", 79.7, "UMa"],
  ["phecda", "Phecda", 11.8972, 53.6948, 2.44, "#dceaff", 83.2, "UMa"],
  ["megrez", "Megrez", 12.2571, 57.0326, 3.31, "#dceaff", 80.5, "UMa"],
  ["mizar", "Mizar", 13.3988, 54.9254, 2.23, "#d6e5ff", 82.8, "UMa"],
  ["caph", "Caph", 0.1529, 59.1498, 2.28, "#f7f6ff", 54.7, "Cas"],
  ["schedar", "Schedar", 0.6751, 56.5373, 2.23, "#ffcf91", 228, "Cas"],
  ["gamma_cas", "Navi", 0.9451, 60.7167, 2.47, "#a6c3ff", 550, "Cas"],
  ["ruchbah", "Ruchbah", 1.4303, 60.2353, 2.68, "#d4e4ff", 99.4, "Cas"],
  ["segin", "Segin", 1.9066, 63.6701, 3.37, "#a8c6ff", 410, "Cas"],
  ["sadr", "Sadr", 20.3705, 40.2567, 2.2, "#fff5db", 1800, "Cyg"],
  ["gienah_cyg", "Gienah", 20.7702, 33.9703, 2.46, "#ffd69f", 72.7, "Cyg"],
  ["fawaris", "Fawaris", 19.7496, 45.1308, 2.87, "#c6ddff", 165, "Cyg"],
  ["albireo", "Albireo", 19.512, 27.9597, 3.08, "#ffd28f", 430, "Cyg"],
  ["markab", "Markab", 23.0793, 15.2053, 2.48, "#c2dbff", 133, "Peg"],
  ["scheat", "Scheat", 23.0629, 28.0828, 2.42, "#ffad70", 196, "Peg"],
  ["algenib", "Algenib", 0.2206, 15.1836, 2.84, "#a8c6ff", 390, "Peg"],
  ["alpheratz", "Alpheratz", 0.1398, 29.0904, 2.06, "#b4d2ff", 97, "And"],
  ["denebola", "Denebola", 11.8177, 14.5721, 2.13, "#e0edff", 35.9, "Leo"],
  ["algieba", "Algieba", 10.3329, 19.8415, 2.08, "#ffd291", 130, "Leo"],
  ["zosma", "Zosma", 11.2351, 20.5237, 2.56, "#e3eeff", 58.4, "Leo"],
  ["imai", "Imai", 12.2525, -58.7489, 2.79, "#a7c4ff", 345, "Cru"],
  ["sulafat", "Sulafat", 18.9822, 32.6896, 3.24, "#bdd6ff", 620, "Lyr"],
  ["sheliak", "Sheliak", 18.8347, 33.3627, 3.52, "#b5d1ff", 960, "Lyr"],
  ["graffias", "Graffias", 16.0906, -19.8055, 2.62, "#a6c3ff", 404, "Sco"],
  ["dschubba", "Dschubba", 16.0056, -22.6217, 2.32, "#a5c2ff", 440, "Sco"],
  ["larawag", "Larawag", 16.8361, -34.2933, 2.29, "#ffd18c", 63.7, "Sco"],
  ["alhena", "Alhena", 6.6285, 16.3993, 1.93, "#d9e7ff", 109, "Gem"],
  ["tarazed", "Tarazed", 19.771, 10.6133, 2.72, "#ffc582", 395, "Aql"],
  ["alshain", "Alshain", 19.9219, 6.4068, 3.71, "#fff0c4", 44.7, "Aql"],
  ["pleiades", "Alcyone", 3.7914, 24.1051, 2.87, "#b4d2ff", 440, "Tau"],
  ["hyades", "Gamma Tauri", 4.3299, 15.6276, 3.65, "#ffd49a", 154, "Tau"],
  ["kochab", "Kochab", 14.8451, 74.1555, 2.08, "#ffc685", 131, "UMi"],
  ["pherkad", "Pherkad", 15.3455, 71.834, 3.05, "#e0ecff", 487, "UMi"],
  ["sabin", "Nunki", 18.9211, -26.2967, 2.05, "#aac8ff", 228, "Sgr"],
  ["izar", "Izar", 14.7498, 27.0742, 2.37, "#ffd291", 203, "Boo"],
  ["muphrid", "Muphrid", 13.9114, 18.3977, 2.68, "#fff2cf", 37, "Boo"]
];

// Constellation line segments referencing star IDs above
export const CONSTELLATION_LINES = [
  // Orion
  ["betelgeuse", "bellatrix"], ["betelgeuse", "alnitak"], ["bellatrix", "mintaka"],
  ["alnitak", "alnilam"], ["alnilam", "mintaka"], ["alnitak", "saiph"],
  ["mintaka", "rigel"], ["saiph", "rigel"],
  // Ursa Major (Big Dipper)
  ["dubhe", "merak"], ["merak", "phecda"], ["phecda", "megrez"],
  ["megrez", "dubhe"], ["megrez", "alioth"], ["alioth", "mizar"], ["mizar", "alkaid"],
  // Cassiopeia (W)
  ["caph", "schedar"], ["schedar", "gamma_cas"], ["gamma_cas", "ruchbah"], ["ruchbah", "segin"],
  // Cygnus (Northern Cross)
  ["deneb", "sadr"], ["sadr", "albireo"], ["fawaris", "sadr"], ["sadr", "gienah_cyg"],
  // Scorpius
  ["graffias", "dschubba"], ["dschubba", "antares"], ["antares", "larawag"],
  ["larawag", "sargas"], ["sargas", "shaula"],
  // Southern Cross (Crux)
  ["acrux", "gacrux"], ["mimosa", "imai"],
  // Leo
  ["regulus", "algieba"], ["algieba", "zosma"], ["zosma", "denebola"], ["regulus", "denebola"],
  // Great Square of Pegasus
  ["markab", "scheat"], ["scheat", "alpheratz"], ["alpheratz", "algenib"], ["algenib", "markab"],
  // Lyra & Aquila (Summer Triangle)
  ["vega", "deneb"], ["deneb", "altair"], ["altair", "vega"],
  ["vega", "sulafat"], ["vega", "sheliak"], ["tarazed", "altair"], ["altair", "alshain"],
  // Gemini
  ["castor", "pollux"], ["pollux", "alhena"],
  // Taurus
  ["aldebaran", "hyades"], ["hyades", "pleiades"], ["aldebaran", "elnath"],
  // Ursa Minor
  ["polaris", "kochab"], ["kochab", "pherkad"],
  // Boötes
  ["arcturus", "izar"], ["arcturus", "muphrid"],
  // Centaurus
  ["rigilkent", "hadar"],
  // Canis Major
  ["sirius", "adhara"], ["adhara", "wezen"]
];

// Projected J2000 sky departure directions of iconic interstellar probes
export const INTERSTELLAR_DIRECTIONS = [
  { id: "voyager-1", name: "Voyager 1", raHours: 17.2, decDeg: 12.1, distLabel: "172.7 AU", constellation: "Ophiuchus" },
  { id: "voyager-2", name: "Voyager 2", raHours: 20.1, decDeg: -55.0, distLabel: "144.8 AU", constellation: "Pavo" },
  { id: "new-horizons", name: "New Horizons", raHours: 19.3, decDeg: -20.5, distLabel: "66.4 AU", constellation: "Sagittarius" },
  { id: "pioneer-10", name: "Pioneer 10", raHours: 5.2, decDeg: 26.2, distLabel: "142.5 AU", constellation: "Taurus (Aldebaran)" },
  { id: "pioneer-11", name: "Pioneer 11", raHours: 18.8, decDeg: -8.5, distLabel: "118.5 AU", constellation: "Scutum" },
  { id: "galactic-center", name: "Galactic Center (Sgr A*)", raHours: 17.7611, decDeg: -29.0078, distLabel: "26,670 ly", constellation: "Sagittarius" }
];

export function getStarCatalog() {
  return {
    epoch: "J2000.0",
    starsCount: BRIGHT_STARS.length,
    constellationSegments: CONSTELLATION_LINES.length,
    stars: BRIGHT_STARS.map(([id, name, raHours, decDeg, mag, color, distLy, constellation]) => ({
      id, name, raHours, decDeg, mag, color, distLy, constellation
    })),
    lines: CONSTELLATION_LINES,
    directions: INTERSTELLAR_DIRECTIONS
  };
}
