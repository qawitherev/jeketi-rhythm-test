(function () {
  'use strict';

  var SNAPSHOT = {
    "uza": [
      {"player_name": "SgWn", "score": 1506273, "accuracy": 99.66},
      {"player_name": "CiiZe", "score": 1504195, "accuracy": 99.12},
      {"player_name": "DurrAbdur", "score": 1502533, "accuracy": 99.41},
      {"player_name": "mamalgg", "score": 1498294, "accuracy": 99.25},
      {"player_name": "oshiclip46", "score": 1492310, "accuracy": 98.6},
      {"player_name": "JovinyLily", "score": 1486741, "accuracy": 96.77},
      {"player_name": "xmatsuchan", "score": 1467376, "accuracy": 98.28},
      {"player_name": "Yuichi", "score": 1456405, "accuracy": 95.5},
      {"player_name": "Sandyyyy", "score": 1397643, "accuracy": 88.58},
      {"player_name": "MLDP", "score": 1301457, "accuracy": 98.57},
    ],
    "onyx": [
      {"player_name": "lizu", "score": 1597803, "accuracy": 99.77},
      {"player_name": "Uyunnn", "score": 1590448, "accuracy": 99.77},
      {"player_name": "MLDP", "score": 1583093, "accuracy": 99.48},
      {"player_name": "Galuh", "score": 1580914, "accuracy": 99.66},
      {"player_name": "Nau", "score": 1573014, "accuracy": 99.14},
      {"player_name": "DurrAbdur", "score": 1571108, "accuracy": 99.25},
      {"player_name": "SgWn", "score": 1568384, "accuracy": 99.44},
      {"player_name": "d", "score": 1560666, "accuracy": 98.74},
      {"player_name": "nvsrtm", "score": 1557488, "accuracy": 98.89},
      {"player_name": "Narendra", "score": 1556670, "accuracy": 98.49},
    ],
    "bingo": [
      {"player_name": "lizu", "score": 1515232, "accuracy": 99.66},
      {"player_name": "SgWn", "score": 1512679, "accuracy": 99.75},
      {"player_name": "TNT", "score": 1512446, "accuracy": 99.48},
      {"player_name": "DurrAbdur", "score": 1507339, "accuracy": 99.68},
      {"player_name": "d", "score": 1504322, "accuracy": 99.55},
      {"player_name": "sona", "score": 1504322, "accuracy": 99.46},
      {"player_name": "naviraa", "score": 1504167, "accuracy": 98.99},
      {"player_name": "Randi", "score": 1495733, "accuracy": 93.76},
      {"player_name": "Jeff", "score": 1488769, "accuracy": 98.72},
      {"player_name": "pekalongan", "score": 1487840, "accuracy": 98.91},
    ],
    "relax": [
      {"player_name": "Uyunnn", "score": 1623798, "accuracy": 99.97},
      {"player_name": "SgWn", "score": 1616786, "accuracy": 99.9},
      {"player_name": "Luniere", "score": 1612988, "accuracy": 99.66},
      {"player_name": "DurrAbdur", "score": 1612404, "accuracy": 99.58},
      {"player_name": "MLDP", "score": 1612112, "accuracy": 99.53},
      {"player_name": "nvsrtm", "score": 1610651, "accuracy": 99.43},
      {"player_name": "gasoline", "score": 1609775, "accuracy": 99.51},
      {"player_name": "boklobin", "score": 1608022, "accuracy": 99.53},
      {"player_name": "Gorengan", "score": 1606561, "accuracy": 99.38},
      {"player_name": "BEMSSS", "score": 1594875, "accuracy": 99.05},
    ],
    "river": [
      {"player_name": "notneval", "score": 1507572, "accuracy": 99.55},
      {"player_name": "DurrAbdur", "score": 1504683, "accuracy": 99.45},
      {"player_name": "CiiZe", "score": 1501382, "accuracy": 99.18},
      {"player_name": "kalyana", "score": 1500144, "accuracy": 97.99},
      {"player_name": "d", "score": 1494435, "accuracy": 97.8},
      {"player_name": "SgWn", "score": 1487420, "accuracy": 99},
      {"player_name": "alfaael", "score": 1472632, "accuracy": 95.41},
      {"player_name": "ILuvCeuELI", "score": 1471394, "accuracy": 97.2},
      {"player_name": "ChaelAja", "score": 1399664, "accuracy": 95.2},
      {"player_name": "Narendra", "score": 1318668, "accuracy": 96.88},
    ],
    "better": [
      {"player_name": "Uyunnn", "score": 1515225, "accuracy": 99.88},
      {"player_name": "SgWn", "score": 1492987, "accuracy": 99.1},
      {"player_name": "pekalongan", "score": 1489842, "accuracy": 99.14},
      {"player_name": "DurrAbdur", "score": 1489842, "accuracy": 98.74},
      {"player_name": "TNT", "score": 1479809, "accuracy": 98.9},
      {"player_name": "Nagii", "score": 1383611, "accuracy": 99.52},
      {"player_name": "milikrika", "score": 1359980, "accuracy": 97.24},
      {"player_name": "pucciri", "score": 1321758, "accuracy": 98},
      {"player_name": "Narendra", "score": 1309786, "accuracy": 99.23},
      {"player_name": "Miiiftahnx", "score": 1306141, "accuracy": 98.99},
    ],
    "menanti": [
      {"player_name": "Uyunnn", "score": 2008202, "accuracy": 100},
      {"player_name": "Liooo", "score": 2007135, "accuracy": 99.73},
      {"player_name": "Rex", "score": 2006067, "accuracy": 99.76},
      {"player_name": "Evenindoze", "score": 2005000, "accuracy": 99.7},
      {"player_name": "fedse", "score": 2005000, "accuracy": 100},
      {"player_name": "Liooo", "score": 2004466, "accuracy": 99.67},
      {"player_name": "Gorengan", "score": 2003399, "accuracy": 99.73},
      {"player_name": "MLDP", "score": 2002865, "accuracy": 99.76},
      {"player_name": "hanif", "score": 2002331, "accuracy": 99.7},
      {"player_name": "SgWn", "score": 2001798, "accuracy": 99.85},
    ],
    "punkish": [
      {"player_name": "Luniere", "score": 2109164, "accuracy": 99.79},
      {"player_name": "ernenuel", "score": 2108241, "accuracy": 98.29},
      {"player_name": "SgWn", "score": 2096892, "accuracy": 99.31},
      {"player_name": "Evenindoze", "score": 2094121, "accuracy": 99.45},
      {"player_name": "fedse", "score": 2087391, "accuracy": 99.34},
      {"player_name": "Tzuveline", "score": 2086995, "accuracy": 95.96},
      {"player_name": "nadsen", "score": 2079869, "accuracy": 99.13},
      {"player_name": "CRASH", "score": 2076834, "accuracy": 98.88},
      {"player_name": "MrXV", "score": 2076306, "accuracy": 98.99},
      {"player_name": "Uyunnn", "score": 2073930, "accuracy": 98.91},
    ],
    "rapsodi": [
      {"player_name": "TNT", "score": 1583404, "accuracy": 99.55},
      {"player_name": "kds", "score": 1563112, "accuracy": 99.1},
      {"player_name": "paldo", "score": 1561334, "accuracy": 99.44},
      {"player_name": "JovinyLily", "score": 1556227, "accuracy": 98.76},
      {"player_name": "xmatsuchan", "score": 1545719, "accuracy": 98.44},
      {"player_name": "SgWn", "score": 1525426, "accuracy": 97.95},
      {"player_name": "DurrAbdur", "score": 1505842, "accuracy": 99.47},
      {"player_name": "Nagii", "score": 1486169, "accuracy": 99.66},
      {"player_name": "Raditttttt", "score": 1474333, "accuracy": 91.5},
      {"player_name": "MLDP", "score": 1462653, "accuracy": 99.66},
    ],
    "himawari": [
      {"player_name": "SgWn", "score": 1778297, "accuracy": 100},
      {"player_name": "Luniere", "score": 1773352, "accuracy": 99.89},
      {"player_name": "CiiZe", "score": 1771939, "accuracy": 99.53},
      {"player_name": "DurrAbdur", "score": 1768171, "accuracy": 99.71},
      {"player_name": "lizu", "score": 1766052, "accuracy": 99.53},
      {"player_name": "Evenindoze", "score": 1763226, "accuracy": 99.63},
      {"player_name": "nvsrtm", "score": 1762520, "accuracy": 99.34},
      {"player_name": "AST", "score": 1762049, "accuracy": 99.52},
      {"player_name": "Galuh", "score": 1761813, "accuracy": 99.55},
      {"player_name": "boklobin", "score": 1760401, "accuracy": 99.45},
    ],
    "overture": [
      {"player_name": "Uyunnn", "score": 2020592, "accuracy": 100},
      {"player_name": "fedse", "score": 2015023, "accuracy": 99.94},
      {"player_name": "lutfiyeah", "score": 2009455, "accuracy": 99.66},
      {"player_name": "Okid", "score": 2008341, "accuracy": 99.78},
      {"player_name": "SgWn", "score": 2007227, "accuracy": 99.94},
      {"player_name": "Luniere", "score": 2006114, "accuracy": 99.83},
      {"player_name": "Galuh", "score": 2005000, "accuracy": 99.44},
      {"player_name": "Evenindoze", "score": 2003886, "accuracy": 99.61},
      {"player_name": "Mamet", "score": 2003886, "accuracy": 100},
      {"player_name": "KAOZY", "score": 2002773, "accuracy": 99.72},
    ],
    "aitakatta": [
      {"player_name": "lizu", "score": 1523774, "accuracy": 99.9},
      {"player_name": "SgWn", "score": 1518509, "accuracy": 99.98},
      {"player_name": "DurrAbdur", "score": 1514415, "accuracy": 99.77},
      {"player_name": "Uyunnn", "score": 1513538, "accuracy": 99.92},
      {"player_name": "oshiclip46", "score": 1502425, "accuracy": 99.31},
      {"player_name": "MLDP", "score": 1500085, "accuracy": 99.44},
      {"player_name": "ABANGRQ", "score": 1497745, "accuracy": 99.34},
      {"player_name": "TNT", "score": 1497453, "accuracy": 99.4},
      {"player_name": "sona", "score": 1496525, "accuracy": 99.79},
      {"player_name": "mamalgg", "score": 1493748, "accuracy": 95.07},
    ],
    "raja_hati": [
      {"player_name": "Uyunnn", "score": 1471128, "accuracy": 99.92},
      {"player_name": "Oga", "score": 1463334, "accuracy": 97.14},
      {"player_name": "pekalongan", "score": 1462196, "accuracy": 97.17},
      {"player_name": "SgWn", "score": 1456413, "accuracy": 99.38},
      {"player_name": "MLDP", "score": 1454348, "accuracy": 99.41},
      {"player_name": "oshiclip", "score": 1446624, "accuracy": 99.32},
      {"player_name": "d", "score": 1442693, "accuracy": 99.38},
      {"player_name": "Ngock", "score": 1416603, "accuracy": 97.45},
      {"player_name": "Greeiz", "score": 1414489, "accuracy": 98.48},
      {"player_name": "Bagaschio", "score": 1410130, "accuracy": 98.18},
    ],
    "seventeen": [
      {"player_name": "SgWn", "score": 1519450, "accuracy": 99.98},
      {"player_name": "DurrAbdur", "score": 1514364, "accuracy": 99.86},
      {"player_name": "Mamet", "score": 1512139, "accuracy": 99.98},
      {"player_name": "Uyunnn", "score": 1508325, "accuracy": 99.84},
      {"player_name": "kalyana", "score": 1507689, "accuracy": 99.75},
      {"player_name": "pekalongan", "score": 1499106, "accuracy": 99.48},
      {"player_name": "oshiclip46", "score": 1493172, "accuracy": 99.02},
      {"player_name": "ILuvCeuELI", "score": 1481305, "accuracy": 97.07},
      {"player_name": "MLDP", "score": 1477808, "accuracy": 98.93},
      {"player_name": "naviraa", "score": 1469366, "accuracy": 99.29},
    ],
    "12_seconds": [
      {"player_name": "Uyunnn", "score": 1523281, "accuracy": 99.98},
      {"player_name": "CiiZe", "score": 1502817, "accuracy": 99.35},
      {"player_name": "naviraa", "score": 1502722, "accuracy": 99.43},
      {"player_name": "Randi", "score": 1496440, "accuracy": 99.42},
      {"player_name": "d", "score": 1495297, "accuracy": 99.16},
      {"player_name": "SgWn", "score": 1491300, "accuracy": 99.24},
      {"player_name": "Hatchling", "score": 1482734, "accuracy": 98.85},
      {"player_name": "Oga", "score": 1478736, "accuracy": 98.78},
      {"player_name": "denmeen", "score": 1477409, "accuracy": 97.55},
      {"player_name": "MLDP", "score": 1476356, "accuracy": 97.11},
    ],
    "after_rain": [
      {"player_name": "lizu", "score": 1521286, "accuracy": 99.88},
      {"player_name": "TNT", "score": 1508415, "accuracy": 99.75},
      {"player_name": "MLDP", "score": 1507816, "accuracy": 99.61},
      {"player_name": "SgWn", "score": 1507217, "accuracy": 99.67},
      {"player_name": "DurrAbdur", "score": 1503925, "accuracy": 99.22},
      {"player_name": "kalyana", "score": 1503027, "accuracy": 99.43},
      {"player_name": "ABANGRQ", "score": 1491353, "accuracy": 99.03},
      {"player_name": "sona", "score": 1488060, "accuracy": 98.64},
      {"player_name": "maxine", "score": 1485774, "accuracy": 99.3},
      {"player_name": "fahira", "score": 1479679, "accuracy": 98.64},
    ],
    "magic_hour": [
      {"player_name": "Mamalgg", "score": 1526861, "accuracy": 100},
      {"player_name": "MLDP", "score": 1512766, "accuracy": 99.6},
      {"player_name": "Hatchling", "score": 1498310, "accuracy": 99.2},
      {"player_name": "ILuvCeuELI", "score": 1489636, "accuracy": 99.07},
      {"player_name": "Cryo", "score": 1481402, "accuracy": 100},
      {"player_name": "CiiZe", "score": 1479516, "accuracy": 98.72},
      {"player_name": "hehe", "score": 1471926, "accuracy": 98.52},
      {"player_name": "SgWn", "score": 1468394, "accuracy": 99.31},
      {"player_name": "sona", "score": 1457574, "accuracy": 95.5},
      {"player_name": "Toyaaaa", "score": 1454819, "accuracy": 90.24},
    ],
    "only_today": [
      {"player_name": "Uyunnn", "score": 1514417, "accuracy": 99.87},
      {"player_name": "TNT", "score": 1489149, "accuracy": 98.94},
      {"player_name": "SgWn", "score": 1467184, "accuracy": 98.68},
      {"player_name": "paldo", "score": 1466277, "accuracy": 94.74},
      {"player_name": "DurrAbdur", "score": 1463810, "accuracy": 98.99},
      {"player_name": "DHIKAELINN", "score": 1427014, "accuracy": 93.68},
      {"player_name": "Mamet", "score": 1423451, "accuracy": 91.73},
      {"player_name": "ChaelAja", "score": 1392335, "accuracy": 96.94},
      {"player_name": "Narendra", "score": 1310681, "accuracy": 98.21},
      {"player_name": "MLDP", "score": 1292580, "accuracy": 98.53},
    ],
    "saka_agari": [
      {"player_name": "SgWn", "score": 1509080, "accuracy": 99.52},
      {"player_name": "sona", "score": 1502072, "accuracy": 97.75},
      {"player_name": "DurrAbdur", "score": 1501527, "accuracy": 99.27},
      {"player_name": "MLDP", "score": 1490433, "accuracy": 97.69},
      {"player_name": "ItsHOOK", "score": 1487578, "accuracy": 89},
      {"player_name": "Rego", "score": 1482747, "accuracy": 98.46},
      {"player_name": "gue", "score": 1467369, "accuracy": 97.97},
      {"player_name": "greesel", "score": 1428720, "accuracy": 90.96},
      {"player_name": "vigokimmy", "score": 1423141, "accuracy": 95.48},
      {"player_name": "Miiiftahnx", "score": 1323389, "accuracy": 99.4},
    ],
    "dai_dai_dai": [
      {"player_name": "Luniere", "score": 1612947, "accuracy": 99.66},
      {"player_name": "23savade", "score": 1610325, "accuracy": 99.47},
      {"player_name": "Uyunnn", "score": 1605894, "accuracy": 99.55},
      {"player_name": "lizu", "score": 1593416, "accuracy": 96.16},
      {"player_name": "Evenindoze", "score": 1589166, "accuracy": 99.05},
      {"player_name": "Galuh", "score": 1586906, "accuracy": 99.04},
      {"player_name": "SgWn", "score": 1585459, "accuracy": 96.35},
      {"player_name": "ardamania", "score": 1584916, "accuracy": 97.11},
      {"player_name": "TNT", "score": 1583922, "accuracy": 98.87},
      {"player_name": "DurrAbdur", "score": 1583741, "accuracy": 96.04},
    ],
    "flying_high": [
      {"player_name": "Uyunnn", "score": 1513832, "accuracy": 99.9},
      {"player_name": "SgWn", "score": 1493527, "accuracy": 99.81},
      {"player_name": "DurrAbdur", "score": 1491883, "accuracy": 99.02},
      {"player_name": "TNT", "score": 1485666, "accuracy": 99.54},
      {"player_name": "alfaael", "score": 1479040, "accuracy": 95.77},
      {"player_name": "mamalgg", "score": 1474058, "accuracy": 98.29},
      {"player_name": "Oga", "score": 1472579, "accuracy": 95.78},
      {"player_name": "Hatchling", "score": 1469466, "accuracy": 98.66},
      {"player_name": "alfaael", "score": 1439733, "accuracy": 87.34},
      {"player_name": "MLDP", "score": 1369861, "accuracy": 99.3},
    ],
    "green_flash": [
      {"player_name": "Uyunnn", "score": 1515267, "accuracy": 99.91},
      {"player_name": "SgWn", "score": 1511800, "accuracy": 99.65},
      {"player_name": "DurrAbdur", "score": 1508333, "accuracy": 99.65},
      {"player_name": "TNT", "score": 1501667, "accuracy": 99.39},
      {"player_name": "pekalongan", "score": 1479267, "accuracy": 98.87},
      {"player_name": "lizu", "score": 1467321, "accuracy": 99.86},
      {"player_name": "Miiiftahnx", "score": 1321839, "accuracy": 97.47},
      {"player_name": "Narendra", "score": 1303433, "accuracy": 99.04},
      {"player_name": "Luniere", "score": 1279264, "accuracy": 99.95},
      {"player_name": "Gorengan", "score": 1273879, "accuracy": 99.3},
    ],
    "jiwaru_days": [
      {"player_name": "Cryo", "score": 1576957, "accuracy": 100},
      {"player_name": "Uyunnn", "score": 1514765, "accuracy": 99.97},
      {"player_name": "SgWn", "score": 1504410, "accuracy": 99.52},
      {"player_name": "CiiZe", "score": 1503469, "accuracy": 99.34},
      {"player_name": "TNT", "score": 1499703, "accuracy": 99.6},
      {"player_name": "DurrAbdur", "score": 1499233, "accuracy": 99.33},
      {"player_name": "pekalongan", "score": 1495703, "accuracy": 98.96},
      {"player_name": "paldo", "score": 1488643, "accuracy": 99},
      {"player_name": "oshiclip", "score": 1487466, "accuracy": 98.58},
      {"player_name": "apantat", "score": 1444400, "accuracy": 95.97},
    ],
    "must_be_now": [
      {"player_name": "Uyunnn", "score": 1518391, "accuracy": 99.94},
      {"player_name": "DurrAbdur", "score": 1509001, "accuracy": 99.62},
      {"player_name": "CiiZe", "score": 1505349, "accuracy": 99.49},
      {"player_name": "TNT", "score": 1498306, "accuracy": 99.62},
      {"player_name": "oshiclip", "score": 1494915, "accuracy": 99.27},
      {"player_name": "Moriya", "score": 1467700, "accuracy": 97.09},
      {"player_name": "SgWn", "score": 1457353, "accuracy": 98.4},
      {"player_name": "Nagiii", "score": 1418182, "accuracy": 99.35},
      {"player_name": "MLDP", "score": 1335124, "accuracy": 99.42},
      {"player_name": "Miiiftahnx", "score": 1333507, "accuracy": 98.74},
    ],
    "trisha_miaw": [
      {"player_name": "Uyunnn", "score": 1826153, "accuracy": 92.69},
      {"player_name": "fedse", "score": 1813700, "accuracy": 92.47},
      {"player_name": "Okid", "score": 1808910, "accuracy": 92.2},
      {"player_name": "23savade", "score": 1806994, "accuracy": 97.47},
      {"player_name": "hanif", "score": 1806036, "accuracy": 97.2},
      {"player_name": "LuMIAWre", "score": 1802204, "accuracy": 86.48},
      {"player_name": "DurrAbdur", "score": 1801566, "accuracy": 97.03},
      {"player_name": "SgWn", "score": 1800608, "accuracy": 98.08},
      {"player_name": "ppael06", "score": 1793902, "accuracy": 96.59},
      {"player_name": "lihgalihh", "score": 1792944, "accuracy": 85.82},
    ],
    "109_marukyuu": [
      {"player_name": "lizu", "score": 1512002, "accuracy": 97.92},
      {"player_name": "Uyunnn", "score": 1506086, "accuracy": 99.61},
      {"player_name": "TNT", "score": 1491337, "accuracy": 92.82},
      {"player_name": "naviraa", "score": 1489716, "accuracy": 99},
      {"player_name": "SgWn", "score": 1468079, "accuracy": 98.53},
      {"player_name": "DurrAbdur", "score": 1466648, "accuracy": 98.91},
      {"player_name": "mamalgg", "score": 1463946, "accuracy": 98.33},
      {"player_name": "MLDP", "score": 1458598, "accuracy": 94.19},
      {"player_name": "Nagii", "score": 1373048, "accuracy": 99.24},
      {"player_name": "Miiiftahnx", "score": 1296492, "accuracy": 90.17},
    ],
    "beach_sandal": [
      {"player_name": "naviraa", "score": 1515475, "accuracy": 99.44},
      {"player_name": "lizu", "score": 1512147, "accuracy": 99.79},
      {"player_name": "SgWn", "score": 1512147, "accuracy": 99.74},
      {"player_name": "DurrAbdur", "score": 1506679, "accuracy": 99.49},
      {"player_name": "MLDP", "score": 1500497, "accuracy": 99.41},
      {"player_name": "pekalongan", "score": 1484885, "accuracy": 96.99},
      {"player_name": "TNT", "score": 1482349, "accuracy": 98.24},
      {"player_name": "carissa", "score": 1459684, "accuracy": 88.5},
      {"player_name": "bella", "score": 1449223, "accuracy": 90.24},
      {"player_name": "Nagii", "score": 1400567, "accuracy": 99.11},
    ],
    "dont_disturb": [
      {"player_name": "hehe", "score": 1496446, "accuracy": 96.5},
      {"player_name": "TNT", "score": 1491008, "accuracy": 99.07},
      {"player_name": "Greeiz", "score": 1473254, "accuracy": 98.56},
      {"player_name": "SgWn", "score": 1447343, "accuracy": 97.39},
      {"player_name": "DurrAbdur", "score": 1414104, "accuracy": 99.61},
      {"player_name": "Nagii", "score": 1404468, "accuracy": 99.49},
      {"player_name": "naviraa", "score": 1360244, "accuracy": 99.42},
      {"player_name": "MLDP", "score": 1334084, "accuracy": 97.04},
      {"player_name": "Jenn", "score": 1312977, "accuracy": 97.18},
      {"player_name": "Miiiftahnx", "score": 1305004, "accuracy": 99.63},
    ],
    "go_and_fight": [
      {"player_name": "Uyunnn", "score": 1509368, "accuracy": 99.95},
      {"player_name": "Mamalgg", "score": 1505101, "accuracy": 95.67},
      {"player_name": "oshiclip", "score": 1464245, "accuracy": 99.48},
      {"player_name": "Oga", "score": 1463203, "accuracy": 97.25},
      {"player_name": "ILuvCeuELI", "score": 1435318, "accuracy": 97.25},
      {"player_name": "ticalucu", "score": 1433734, "accuracy": 98.85},
      {"player_name": "Greeiz", "score": 1419980, "accuracy": 98.56},
      {"player_name": "alfaael", "score": 1418979, "accuracy": 97.01},
      {"player_name": "MLDP", "score": 1395688, "accuracy": 99.18},
      {"player_name": "Ngock", "score": 1380857, "accuracy": 95.03},
    ],
    "high_tension": [
      {"player_name": "SgWn", "score": 1451233, "accuracy": 98.65},
      {"player_name": "DurrAbdur", "score": 1448255, "accuracy": 95.25},
      {"player_name": "fufufanfan", "score": 1419957, "accuracy": 93.1},
      {"player_name": "Nau", "score": 1312446, "accuracy": 96.91},
      {"player_name": "Bxhar", "score": 1294465, "accuracy": 98.68},
      {"player_name": "Uyunnn", "score": 1269384, "accuracy": 97.37},
      {"player_name": "Nagii", "score": 1240790, "accuracy": 93.71},
      {"player_name": "Miiiftahnx", "score": 1235941, "accuracy": 93.13},
      {"player_name": "FarhanHEHE", "score": 1221218, "accuracy": 91.13},
      {"player_name": "lizu", "score": 1221118, "accuracy": 97.12},
    ],
    "kusangatsuka": [
      {"player_name": "hehe", "score": 1492286, "accuracy": 94.73},
      {"player_name": "CiiZe", "score": 1490509, "accuracy": 97.65},
      {"player_name": "SgWn", "score": 1480033, "accuracy": 99.64},
      {"player_name": "MLDP", "score": 1455507, "accuracy": 99.29},
      {"player_name": "d", "score": 1451960, "accuracy": 97.65},
      {"player_name": "oshiclip46", "score": 1447754, "accuracy": 97.45},
      {"player_name": "naviraa", "score": 1444907, "accuracy": 99.4},
      {"player_name": "Moriya", "score": 1440909, "accuracy": 95.86},
      {"player_name": "alfaael", "score": 1436703, "accuracy": 98.56},
      {"player_name": "Ciput", "score": 1434766, "accuracy": 87.05},
    ],
    "percik_kecil": [
      {"player_name": "Mamet", "score": 1590127, "accuracy": 99.98},
      {"player_name": "pekalongan", "score": 1584558, "accuracy": 99.64},
      {"player_name": "Mamalgg", "score": 1581306, "accuracy": 100},
      {"player_name": "Randi", "score": 1580382, "accuracy": 99.28},
      {"player_name": "paldo", "score": 1577946, "accuracy": 99.07},
      {"player_name": "Uyunnn", "score": 1570000, "accuracy": 99.95},
      {"player_name": "naviraa", "score": 1560750, "accuracy": 99.23},
      {"player_name": "xmatsuchan", "score": 1555322, "accuracy": 98.3},
      {"player_name": "oshiclip", "score": 1550128, "accuracy": 99.11},
      {"player_name": "Ngock", "score": 1546969, "accuracy": 97.8},
    ],
    "ayo_senyumlah": [
      {"player_name": "Cryo", "score": 1576220, "accuracy": 100},
      {"player_name": "Uyunnn", "score": 1516408, "accuracy": 99.96},
      {"player_name": "SgWn", "score": 1516173, "accuracy": 99.99},
      {"player_name": "lizu", "score": 1515235, "accuracy": 99.86},
      {"player_name": "MatJosjis", "score": 1508899, "accuracy": 98.48},
      {"player_name": "RennZSync", "score": 1507022, "accuracy": 99.83},
      {"player_name": "TNT", "score": 1504910, "accuracy": 99.49},
      {"player_name": "d", "score": 1501860, "accuracy": 99.48},
      {"player_name": "DurrAbdur", "score": 1499748, "accuracy": 99.46},
      {"player_name": "Randi", "score": 1498575, "accuracy": 99.52},
    ],
    "bukan_alpukat": [
      {"player_name": "Uyunnn", "score": 1690837, "accuracy": 99.92},
      {"player_name": "Luniere", "score": 1685537, "accuracy": 99.85},
      {"player_name": "lizu", "score": 1684422, "accuracy": 99.81},
      {"player_name": "SgWn", "score": 1681075, "accuracy": 99.78},
      {"player_name": "avocade", "score": 1680517, "accuracy": 99.58},
      {"player_name": "naviraa", "score": 1673823, "accuracy": 99.46},
      {"player_name": "DurrAbdur", "score": 1672150, "accuracy": 99.44},
      {"player_name": "Gorengan", "score": 1670197, "accuracy": 99.37},
      {"player_name": "Gorengan", "score": 1664619, "accuracy": 99.21},
      {"player_name": "Evenindoze", "score": 1647005, "accuracy": 99.82},
    ],
    "cinta_pertama": [
      {"player_name": "lizu", "score": 1572105, "accuracy": 99.83},
      {"player_name": "TNT", "score": 1555633, "accuracy": 99.3},
      {"player_name": "Uyunnn", "score": 1550036, "accuracy": 99.94},
      {"player_name": "SgWn", "score": 1543867, "accuracy": 99.24},
      {"player_name": "MLDP", "score": 1543562, "accuracy": 99.56},
      {"player_name": "DurrAbdur", "score": 1541775, "accuracy": 98.93},
      {"player_name": "gipalll", "score": 1526471, "accuracy": 98.97},
      {"player_name": "Miiiftahnx", "score": 1525090, "accuracy": 97.05},
      {"player_name": "xmatsuchan", "score": 1489353, "accuracy": 95.6},
      {"player_name": "Narendra", "score": 1467381, "accuracy": 99.21},
    ],
    "dirimu_melody": [
      {"player_name": "CiiZe", "score": 1814916, "accuracy": 99.44},
      {"player_name": "SgWn", "score": 1809512, "accuracy": 99.85},
      {"player_name": "DurrAbdur", "score": 1802208, "accuracy": 99.13},
      {"player_name": "MLDP", "score": 1794091, "accuracy": 99.13},
      {"player_name": "lizu", "score": 1793127, "accuracy": 99.63},
      {"player_name": "Randi", "score": 1783899, "accuracy": 99.37},
      {"player_name": "KUS789", "score": 1783515, "accuracy": 98.78},
      {"player_name": "paldo", "score": 1764495, "accuracy": 98.32},
      {"player_name": "xmatsuchan", "score": 1754000, "accuracy": 97.94},
      {"player_name": "BTW", "score": 1749901, "accuracy": 94.18},
    ],
    "ekor_malaikat": [
      {"player_name": "Luniere", "score": 1623531, "accuracy": 99.98},
      {"player_name": "Uyunnn", "score": 1623210, "accuracy": 99.94},
      {"player_name": "lizu", "score": 1622889, "accuracy": 99.57},
      {"player_name": "Galuh", "score": 1621605, "accuracy": 99.83},
      {"player_name": "23savade", "score": 1621284, "accuracy": 99.81},
      {"player_name": "DurrAbdur", "score": 1618716, "accuracy": 99.73},
      {"player_name": "Evenindoze", "score": 1615827, "accuracy": 99.65},
      {"player_name": "SgWn", "score": 1613259, "accuracy": 99.75},
      {"player_name": "naviraa", "score": 1612938, "accuracy": 99.42},
      {"player_name": "gipalll", "score": 1608124, "accuracy": 99.34},
    ],
    "oh_my_pumpkin": [
      {"player_name": "Uyunnn", "score": 1512540, "accuracy": 99.96},
      {"player_name": "SgWn", "score": 1500688, "accuracy": 99.57},
      {"player_name": "d", "score": 1500241, "accuracy": 99.5},
      {"player_name": "pekalongan", "score": 1499346, "accuracy": 99.54},
      {"player_name": "TNT", "score": 1499346, "accuracy": 99.5},
      {"player_name": "CiiZe", "score": 1498899, "accuracy": 99.42},
      {"player_name": "DurrAbdur", "score": 1498824, "accuracy": 97.9},
      {"player_name": "oshiclip", "score": 1487158, "accuracy": 99.51},
      {"player_name": "MLDP", "score": 1475865, "accuracy": 98.9},
      {"player_name": "PapaJahat", "score": 1450372, "accuracy": 97.96},
    ],
    "sungai_impian": [
      {"player_name": "CiiZe", "score": 1657303, "accuracy": 99.38},
      {"player_name": "Miiiftahnx", "score": 1655655, "accuracy": 99.5},
      {"player_name": "GOJIRA", "score": 1654282, "accuracy": 99.42},
      {"player_name": "SgWn", "score": 1635333, "accuracy": 98.9},
      {"player_name": "DurrAbdur", "score": 1628467, "accuracy": 98.08},
      {"player_name": "MLDP", "score": 1611508, "accuracy": 99.06},
      {"player_name": "Narendra", "score": 1588137, "accuracy": 99.42},
      {"player_name": "xmatsuchan", "score": 1573632, "accuracy": 96.91},
      {"player_name": "Uyunnn", "score": 1571070, "accuracy": 97.64},
      {"player_name": "akuinibatu", "score": 1564907, "accuracy": 99.32},
    ],
    "wakaka_people": [
      {"player_name": "Uyunnn", "score": 1515244, "accuracy": 99.96},
      {"player_name": "d", "score": 1485213, "accuracy": 99.17},
      {"player_name": "sona", "score": 1479109, "accuracy": 97.27},
      {"player_name": "ILuvCeuELI", "score": 1477400, "accuracy": 99},
      {"player_name": "pekalongan", "score": 1476993, "accuracy": 98.5},
      {"player_name": "kalyana", "score": 1475609, "accuracy": 97.2},
      {"player_name": "Hachling", "score": 1470807, "accuracy": 98.67},
      {"player_name": "paldo", "score": 1461448, "accuracy": 96.84},
      {"player_name": "CiiZe", "score": 1456466, "accuracy": 99.07},
      {"player_name": "ChaelAja", "score": 1455019, "accuracy": 98.28},
    ],
    "Heavy_Rotation": [
      {"player_name": "Uyunnn", "score": 1529676, "accuracy": 100},
      {"player_name": "SgWn", "score": 1514185, "accuracy": 99.69},
      {"player_name": "IHateDURRR", "score": 1506507, "accuracy": 95.9},
      {"player_name": "DurrAbdur", "score": 1506439, "accuracy": 99.25},
      {"player_name": "mamalgg", "score": 1504036, "accuracy": 99.96},
      {"player_name": "Randi", "score": 1503586, "accuracy": 99.2},
      {"player_name": "aerostigma", "score": 1487687, "accuracy": 96.38},
      {"player_name": "alfaael", "score": 1482319, "accuracy": 94.12},
      {"player_name": "greesel", "score": 1470089, "accuracy": 91.71},
      {"player_name": "oshiclip", "score": 1388504, "accuracy": 98.62},
    ],
    "baby_baby_baby": [
      {"player_name": "lizu", "score": 1520389, "accuracy": 99.81},
      {"player_name": "TNT", "score": 1507671, "accuracy": 99.45},
      {"player_name": "SgWn", "score": 1506594, "accuracy": 99.47},
      {"player_name": "kalyana", "score": 1503145, "accuracy": 99.61},
      {"player_name": "JovinyLily", "score": 1495457, "accuracy": 97.49},
      {"player_name": "DurrAbdur", "score": 1494092, "accuracy": 99.37},
      {"player_name": "naviraa", "score": 1481732, "accuracy": 99.47},
      {"player_name": "apantat", "score": 1437619, "accuracy": 92.46},
      {"player_name": "Sandyyyy", "score": 1426515, "accuracy": 91.25},
      {"player_name": "pucciri", "score": 1325447, "accuracy": 99.38},
    ],
    "cahaya_panjang": [
      {"player_name": "lizu", "score": 1521860, "accuracy": 99.84},
      {"player_name": "TNT", "score": 1518523, "accuracy": 99.78},
      {"player_name": "DurrAbdur", "score": 1511292, "accuracy": 99.55},
      {"player_name": "SgWn", "score": 1502639, "accuracy": 97.93},
      {"player_name": "HaterAbdur", "score": 1501650, "accuracy": 99.47},
      {"player_name": "d", "score": 1488053, "accuracy": 97.24},
      {"player_name": "DwaTerbang", "score": 1475631, "accuracy": 93.15},
      {"player_name": "Majid", "score": 1472417, "accuracy": 95.1},
      {"player_name": "xmatsuchan", "score": 1446768, "accuracy": 97.36},
      {"player_name": "onil", "score": 1375691, "accuracy": 98.3},
    ],
    "ingatan_kosmos": [
      {"player_name": "lizu", "score": 1521583, "accuracy": 99.38},
      {"player_name": "oshiclip", "score": 1519000, "accuracy": 99.3},
      {"player_name": "xmatsuchan", "score": 1514533, "accuracy": 100},
      {"player_name": "Randi", "score": 1510500, "accuracy": 99.36},
      {"player_name": "sona", "score": 1507251, "accuracy": 99.3},
      {"player_name": "Hatchling", "score": 1507168, "accuracy": 97.29},
      {"player_name": "Uyunnn", "score": 1507084, "accuracy": 99.51},
      {"player_name": "Mamet", "score": 1506501, "accuracy": 99.96},
      {"player_name": "pekalongan", "score": 1506251, "accuracy": 99.45},
      {"player_name": "d", "score": 1506001, "accuracy": 99.61},
    ],
    "sayonara_crawl": [
      {"player_name": "MLDP", "score": 1524575, "accuracy": 99.51},
      {"player_name": "CiiZe", "score": 1510456, "accuracy": 99.23},
      {"player_name": "hehe", "score": 1509601, "accuracy": 98.94},
      {"player_name": "Hatchling", "score": 1504467, "accuracy": 98.9},
      {"player_name": "Cryo", "score": 1462455, "accuracy": 99.99},
      {"player_name": "d", "score": 1457532, "accuracy": 97.42},
      {"player_name": "oshiclip", "score": 1452692, "accuracy": 98.8},
      {"player_name": "ravcuek", "score": 1425039, "accuracy": 98.23},
      {"player_name": "carissa", "score": 1413563, "accuracy": 92.43},
      {"player_name": "Miiiftahnx", "score": 1314603, "accuracy": 99.39},
    ],
    "sweet___bitter": [
      {"player_name": "TNT", "score": 1495700, "accuracy": 99.13},
      {"player_name": "CiiZe", "score": 1491636, "accuracy": 99.13},
      {"player_name": "SgWn", "score": 1469034, "accuracy": 98.44},
      {"player_name": "MLDP", "score": 1468937, "accuracy": 97.64},
      {"player_name": "DurrAbdur", "score": 1460278, "accuracy": 98.81},
      {"player_name": "xmatsuchan", "score": 1455067, "accuracy": 97.88},
      {"player_name": "oshiclip46", "score": 1447701, "accuracy": 97.84},
      {"player_name": "Uyunnn", "score": 1316323, "accuracy": 99.94},
      {"player_name": "Nagii", "score": 1306787, "accuracy": 99.13},
      {"player_name": "Miiiftahnx", "score": 1299129, "accuracy": 99.26},
    ],
    "telapak_tangan": [
      {"player_name": "SgWn", "score": 1578251, "accuracy": 99.44},
      {"player_name": "DurrAbdur", "score": 1575560, "accuracy": 99.36},
      {"player_name": "hehe", "score": 1568149, "accuracy": 99.48},
      {"player_name": "lizu", "score": 1562051, "accuracy": 99.85},
      {"player_name": "Miiiftahnx", "score": 1429014, "accuracy": 99.4},
      {"player_name": "Narendra", "score": 1422484, "accuracy": 99.07},
      {"player_name": "Uyunnn", "score": 1408994, "accuracy": 97.49},
      {"player_name": "yongdon", "score": 1377095, "accuracy": 99.17},
      {"player_name": "shiaga", "score": 1368842, "accuracy": 98.8},
      {"player_name": "fandimas", "score": 1362826, "accuracy": 98.47},
    ],
    "balada_serangga": [
      {"player_name": "Uyunnn", "score": 2005000, "accuracy": 99.84},
      {"player_name": "Galuh", "score": 1998790, "accuracy": 99.72},
      {"player_name": "Luniere", "score": 1995063, "accuracy": 99.67},
      {"player_name": "Toyaaaa", "score": 1994960, "accuracy": 98.16},
      {"player_name": "GOJIRA", "score": 1993200, "accuracy": 99.56},
      {"player_name": "Evenindoze", "score": 1992579, "accuracy": 99.41},
      {"player_name": "fedse", "score": 1991648, "accuracy": 99.52},
      {"player_name": "SgWn", "score": 1991337, "accuracy": 99.67},
      {"player_name": "MLDP", "score": 1989474, "accuracy": 99.31},
      {"player_name": "ardamania", "score": 1985852, "accuracy": 97.62},
    ],
    "finland_miracle": [
      {"player_name": "Luniere", "score": 1617375, "accuracy": 99.85},
      {"player_name": "YutaAwan", "score": 1613174, "accuracy": 99.6},
      {"player_name": "MLDP", "score": 1611073, "accuracy": 99.6},
      {"player_name": "Evenindoze", "score": 1610286, "accuracy": 99.75},
      {"player_name": "TNT", "score": 1607398, "accuracy": 99.38},
      {"player_name": "SgWn", "score": 1606785, "accuracy": 96.45},
      {"player_name": "DurrAbdur", "score": 1602934, "accuracy": 99.31},
      {"player_name": "Nagii", "score": 1594796, "accuracy": 99.13},
      {"player_name": "Miiiftahnx", "score": 1593220, "accuracy": 99.22},
      {"player_name": "boklobin", "score": 1591645, "accuracy": 99.15},
    ],
    "to_be_continued": [
      {"player_name": "SgWn", "score": 1516834, "accuracy": 99.87},
      {"player_name": "DurrAbdur", "score": 1509956, "accuracy": 99.72},
      {"player_name": "MLDP", "score": 1509726, "accuracy": 99.61},
      {"player_name": "hehe", "score": 1506058, "accuracy": 99.4},
      {"player_name": "oshiclip46", "score": 1491001, "accuracy": 98.32},
      {"player_name": "Sandyyyy", "score": 1426876, "accuracy": 96.18},
      {"player_name": "Narendra", "score": 1341856, "accuracy": 99.38},
      {"player_name": "Uyunnn", "score": 1302263, "accuracy": 96.23},
      {"player_name": "Nagii", "score": 1278286, "accuracy": 99.46},
      {"player_name": "AST", "score": 1278286, "accuracy": 98.97},
    ],
    "beginners_gamble": [
      {"player_name": "CiiZe", "score": 1478402, "accuracy": 99.21},
      {"player_name": "pekalongan", "score": 1475791, "accuracy": 99.31},
      {"player_name": "Oga", "score": 1472547, "accuracy": 97.44},
      {"player_name": "Uyunnn", "score": 1469399, "accuracy": 99.9},
      {"player_name": "naviraa", "score": 1469399, "accuracy": 99.6},
      {"player_name": "SgWn", "score": 1456562, "accuracy": 99.34},
      {"player_name": "MLDP", "score": 1454695, "accuracy": 99.42},
      {"player_name": "d", "score": 1453642, "accuracy": 99.55},
      {"player_name": "Ngock", "score": 1448339, "accuracy": 98.2},
      {"player_name": "sona", "score": 1445528, "accuracy": 99.06},
    ],
    "dekat_namun_jauh": [
      {"player_name": "Uyunnn", "score": 1518188, "accuracy": 99.92},
      {"player_name": "naviraa", "score": 1499287, "accuracy": 99.38},
      {"player_name": "d", "score": 1496554, "accuracy": 99.48},
      {"player_name": "MLDP", "score": 1489494, "accuracy": 99.25},
      {"player_name": "CiiZe", "score": 1466207, "accuracy": 99.58},
      {"player_name": "SgWn", "score": 1461484, "accuracy": 98.4},
      {"player_name": "snupi", "score": 1455942, "accuracy": 97.79},
      {"player_name": "Randi", "score": 1455529, "accuracy": 99.25},
      {"player_name": "sona", "score": 1454861, "accuracy": 99.17},
      {"player_name": "Bagaschio", "score": 1450477, "accuracy": 95.12},
    ],
    "fajar_sang_idola": [
      {"player_name": "lizu", "score": 1521775, "accuracy": 99.95},
      {"player_name": "MLDP", "score": 1508582, "accuracy": 99.59},
      {"player_name": "ChaelAja", "score": 1493130, "accuracy": 99.04},
      {"player_name": "TNT", "score": 1492939, "accuracy": 99.47},
      {"player_name": "ILuvCeuELI", "score": 1484334, "accuracy": 97.84},
      {"player_name": "DurrAbdur", "score": 1482811, "accuracy": 99.53},
      {"player_name": "fandiahmad", "score": 1482373, "accuracy": 98.79},
      {"player_name": "fufufanfan", "score": 1473102, "accuracy": 98.48},
      {"player_name": "xmatsuchan", "score": 1464009, "accuracy": 98.14},
      {"player_name": "Airichi", "score": 1459730, "accuracy": 95.5},
    ],
    "heart_gata_virus": [
      {"player_name": "Uyunnn", "score": 2133184, "accuracy": 99.91},
      {"player_name": "Evenindoze", "score": 2131365, "accuracy": 99.65},
      {"player_name": "fedse", "score": 2130759, "accuracy": 99.72},
      {"player_name": "Galuh", "score": 2129547, "accuracy": 99.67},
      {"player_name": "Skye", "score": 2127122, "accuracy": 100},
      {"player_name": "Ana", "score": 2125303, "accuracy": 99.59},
      {"player_name": "MLDP", "score": 2125000, "accuracy": 99.43},
      {"player_name": "RobertJR", "score": 2124293, "accuracy": 98.02},
      {"player_name": "SgWn", "score": 2123990, "accuracy": 96.44},
      {"player_name": "UDiiNN", "score": 2121060, "accuracy": 99.5},
    ],
    "pujangga_revoice": [
      {"player_name": "Mamalgg", "score": 1693685, "accuracy": 100},
      {"player_name": "Galuh", "score": 1692702, "accuracy": 99.65},
      {"player_name": "Uyunnn", "score": 1686069, "accuracy": 99.91},
      {"player_name": "MLDP", "score": 1683858, "accuracy": 99.65},
      {"player_name": "naviraa", "score": 1683612, "accuracy": 99.5},
      {"player_name": "d", "score": 1679190, "accuracy": 99.37},
      {"player_name": "Bxhar", "score": 1665678, "accuracy": 98.83},
      {"player_name": "JovinyLily", "score": 1663467, "accuracy": 98.94},
      {"player_name": "Ngock", "score": 1647253, "accuracy": 97.98},
      {"player_name": "SgWn", "score": 1644059, "accuracy": 98.43},
    ],
    "sobakasu_no_kiss": [
      {"player_name": "MLDP", "score": 1503682, "accuracy": 99.43},
      {"player_name": "TNT", "score": 1497225, "accuracy": 99.12},
      {"player_name": "DurrAbdur", "score": 1489477, "accuracy": 98.86},
      {"player_name": "CiiZe", "score": 1488793, "accuracy": 98.79},
      {"player_name": "pekalongan", "score": 1487198, "accuracy": 98.87},
      {"player_name": "snupi", "score": 1481121, "accuracy": 97.32},
      {"player_name": "xmatsuchan", "score": 1453546, "accuracy": 96.37},
      {"player_name": "naviraa", "score": 1357403, "accuracy": 99.54},
      {"player_name": "Nagii", "score": 1317223, "accuracy": 99.17},
      {"player_name": "Uyunnn", "score": 1312231, "accuracy": 99.87},
    ],
    "eureka_milik_kita": [
      {"player_name": "TNT", "score": 1584659, "accuracy": 99.55},
      {"player_name": "Uyunnn", "score": 1577724, "accuracy": 99.79},
      {"player_name": "DurrAbdur", "score": 1569799, "accuracy": 98.81},
      {"player_name": "lizu", "score": 1561103, "accuracy": 96.58},
      {"player_name": "oshiclip", "score": 1552381, "accuracy": 97.77},
      {"player_name": "mamalgg", "score": 1547221, "accuracy": 97.31},
      {"player_name": "paldo", "score": 1546743, "accuracy": 95.43},
      {"player_name": "ILuvCeuELI", "score": 1517100, "accuracy": 90.56},
      {"player_name": "hehe", "score": 1509670, "accuracy": 91.56},
      {"player_name": "SgWn", "score": 1454826, "accuracy": 96.12},
    ],
    "persentase_meteor": [
      {"player_name": "DurrAbdur", "score": 1515563, "accuracy": 99.81},
      {"player_name": "lizu", "score": 1511341, "accuracy": 99.74},
      {"player_name": "SgWn", "score": 1504024, "accuracy": 99.7},
      {"player_name": "naviraa", "score": 1497270, "accuracy": 99.14},
      {"player_name": "d", "score": 1496707, "accuracy": 99.3},
      {"player_name": "pekalongan", "score": 1487740, "accuracy": 99.44},
      {"player_name": "snupi", "score": 1479259, "accuracy": 98.54},
      {"player_name": "MLDP", "score": 1476726, "accuracy": 98.77},
      {"player_name": "Bagaschio", "score": 1455620, "accuracy": 96.19},
      {"player_name": "vigokimmy", "score": 1409747, "accuracy": 94.48},
    ],
    "everyday_kachuusha": [
      {"player_name": "lizu", "score": 1507471, "accuracy": 98.29},
      {"player_name": "SgWn", "score": 1507106, "accuracy": 99.72},
      {"player_name": "sona", "score": 1499504, "accuracy": 99.24},
      {"player_name": "DurrAbdur", "score": 1496581, "accuracy": 99.3},
      {"player_name": "JovinyLily", "score": 1493291, "accuracy": 99.21},
      {"player_name": "naviraa", "score": 1480727, "accuracy": 99.49},
      {"player_name": "kataomoy", "score": 1468074, "accuracy": 98.42},
      {"player_name": "carissa", "score": 1463323, "accuracy": 98.29},
      {"player_name": "DwaTerbang", "score": 1447023, "accuracy": 92.73},
      {"player_name": "ROBOT", "score": 1444027, "accuracy": 91.16},
    ],
    "jejak_awan_pesawat": [
      {"player_name": "SgWn", "score": 1589728, "accuracy": 96.22},
      {"player_name": "DurrAbdur", "score": 1588182, "accuracy": 99.48},
      {"player_name": "CiiZe", "score": 1581364, "accuracy": 99.38},
      {"player_name": "TNT", "score": 1556847, "accuracy": 99.49},
      {"player_name": "DHIKAELINN", "score": 1514096, "accuracy": 97.25},
      {"player_name": "xmatsuchan", "score": 1511096, "accuracy": 97.03},
      {"player_name": "Moriya", "score": 1502278, "accuracy": 94.7},
      {"player_name": "Narendra", "score": 1437315, "accuracy": 99.24},
      {"player_name": "GOJIRA", "score": 1430454, "accuracy": 98.92},
      {"player_name": "Uyunnn", "score": 1418058, "accuracy": 99.86},
    ],
    "kusuka_hari_minggu": [
      {"player_name": "Luniere", "score": 2009661, "accuracy": 99.77},
      {"player_name": "Uyunnn", "score": 2008227, "accuracy": 99.95},
      {"player_name": "teo", "score": 2004283, "accuracy": 99.71},
      {"player_name": "SgWn", "score": 1998546, "accuracy": 99.82},
      {"player_name": "DurrAbdur", "score": 1997470, "accuracy": 99.55},
      {"player_name": "RezaMs", "score": 1986356, "accuracy": 98.96},
      {"player_name": "RezaMs", "score": 1966994, "accuracy": 98.31},
      {"player_name": "oyyssi", "score": 1963050, "accuracy": 98.54},
      {"player_name": "MLDP", "score": 1798210, "accuracy": 99.77},
      {"player_name": "Taro", "score": 1776499, "accuracy": 99.46},
    ],
    "sahabat_atau_cinta": [
      {"player_name": "SgWn", "score": 1699187, "accuracy": 100},
      {"player_name": "MLDP", "score": 1695334, "accuracy": 99.34},
      {"player_name": "23savade", "score": 1694742, "accuracy": 99.77},
      {"player_name": "Uyunnn", "score": 1694149, "accuracy": 99.92},
      {"player_name": "anom", "score": 1690593, "accuracy": 99.8},
      {"player_name": "Hatchling", "score": 1690296, "accuracy": 99.69},
      {"player_name": "Nagii", "score": 1690000, "accuracy": 99.31},
      {"player_name": "Shiroi", "score": 1687333, "accuracy": 99.52},
      {"player_name": "Luniere", "score": 1685555, "accuracy": 99.8},
      {"player_name": "xyph31", "score": 1684666, "accuracy": 98.83},
    ],
    "bagai_cinta_pertama": [
      {"player_name": "Skye", "score": 1437464, "accuracy": 99.94},
      {"player_name": "SgWn", "score": 1437162, "accuracy": 98.72},
      {"player_name": "intansynk", "score": 1437102, "accuracy": 99.87},
      {"player_name": "KAOZY", "score": 1436921, "accuracy": 99.81},
      {"player_name": "saidi48", "score": 1436377, "accuracy": 99.83},
      {"player_name": "Uyunnn", "score": 1436196, "accuracy": 99.9},
      {"player_name": "Okid", "score": 1435532, "accuracy": 99.63},
      {"player_name": "Toyaaaa", "score": 1434385, "accuracy": 99.99},
      {"player_name": "Pepen", "score": 1433842, "accuracy": 99.58},
      {"player_name": "Jekisaur48", "score": 1432755, "accuracy": 99.63},
    ],
    "balerina_dalam_sepi": [
      {"player_name": "CiiZe", "score": 1583917, "accuracy": 94.43},
      {"player_name": "SgWn", "score": 1582440, "accuracy": 99.5},
      {"player_name": "Uyunnn", "score": 1579024, "accuracy": 99.81},
      {"player_name": "DurrAbdur", "score": 1577760, "accuracy": 99.01},
      {"player_name": "sona", "score": 1568812, "accuracy": 93.82},
      {"player_name": "TNT", "score": 1564630, "accuracy": 99.21},
      {"player_name": "mamalgg", "score": 1551091, "accuracy": 99.28},
      {"player_name": "ILuvCeuELI", "score": 1550916, "accuracy": 98.18},
      {"player_name": "paldo", "score": 1542624, "accuracy": 94.86},
      {"player_name": "RR", "score": 1527191, "accuracy": 88.9},
    ],
    "cara_meminum_ramune": [
      {"player_name": "hehe", "score": 1507898, "accuracy": 99.34},
      {"player_name": "CiiZe", "score": 1507635, "accuracy": 99.33},
      {"player_name": "TNT", "score": 1504741, "accuracy": 99.58},
      {"player_name": "SgWn", "score": 1501847, "accuracy": 99.54},
      {"player_name": "JovinyLily", "score": 1495271, "accuracy": 99.06},
      {"player_name": "MLDP", "score": 1493693, "accuracy": 99.21},
      {"player_name": "xmatsuchan", "score": 1458444, "accuracy": 97.4},
      {"player_name": "DHIKAELINN", "score": 1456690, "accuracy": 97.53},
      {"player_name": "DurrAbdur", "score": 1407875, "accuracy": 99.29},
      {"player_name": "Nagii", "score": 1376967, "accuracy": 99.33},
    ],
    "laptime_masa_remaja": [
      {"player_name": "Uyunnn", "score": 1513282, "accuracy": 99.97},
      {"player_name": "oshiclip", "score": 1505919, "accuracy": 99.59},
      {"player_name": "naviraa", "score": 1504938, "accuracy": 99.63},
      {"player_name": "SgWn", "score": 1501747, "accuracy": 99.63},
      {"player_name": "pekalongan", "score": 1500602, "accuracy": 97.9},
      {"player_name": "DurrAbdur", "score": 1500029, "accuracy": 99.46},
      {"player_name": "Randi", "score": 1491848, "accuracy": 97.73},
      {"player_name": "MLDP", "score": 1491603, "accuracy": 96.34},
      {"player_name": "TNT", "score": 1487513, "accuracy": 99.3},
      {"player_name": "Moriya", "score": 1472542, "accuracy": 98.7},
    ],
    "Ponytail_dan_Shu-Shu": [
      {"player_name": "kiye", "score": 1510269, "accuracy": 99.64},
      {"player_name": "naviraa", "score": 1508850, "accuracy": 99.32},
      {"player_name": "Uyunnn", "score": 1505539, "accuracy": 99.85},
      {"player_name": "TNT", "score": 1505302, "accuracy": 99.64},
      {"player_name": "JovinyLily", "score": 1503173, "accuracy": 99.37},
      {"player_name": "paldo", "score": 1502464, "accuracy": 99.29},
      {"player_name": "d", "score": 1493239, "accuracy": 97.42},
      {"player_name": "pekalongan", "score": 1491268, "accuracy": 97.32},
      {"player_name": "SgWn", "score": 1490637, "accuracy": 99.17},
      {"player_name": "DurrAbdur", "score": 1490085, "accuracy": 96.92},
    ],
    "andai_ku_bukan_idola": [
      {"player_name": "CiiZe", "score": 1498096, "accuracy": 99.47},
      {"player_name": "Randi", "score": 1494049, "accuracy": 99.2},
      {"player_name": "ILuvCeuELI", "score": 1490081, "accuracy": 97.72},
      {"player_name": "paldo", "score": 1475875, "accuracy": 98.07},
      {"player_name": "Uyunnn", "score": 1463849, "accuracy": 99.97},
      {"player_name": "SONAPONI", "score": 1460618, "accuracy": 99.09},
      {"player_name": "MatJosjis", "score": 1458892, "accuracy": 88.67},
      {"player_name": "SONAPONI", "score": 1458060, "accuracy": 98.92},
      {"player_name": "kalyana", "score": 1457595, "accuracy": 97.57},
      {"player_name": "SgWn", "score": 1456482, "accuracy": 99.68},
    ],
    "dialog_dengan_kenari": [
      {"player_name": "Uyunnn", "score": 1508948, "accuracy": 99.71},
      {"player_name": "TNT", "score": 1502356, "accuracy": 99.61},
      {"player_name": "SgWn", "score": 1486794, "accuracy": 99.3},
      {"player_name": "DurrAbdur", "score": 1485173, "accuracy": 99.18},
      {"player_name": "CiiZe", "score": 1467991, "accuracy": 98.53},
      {"player_name": "Airichi", "score": 1405527, "accuracy": 94.91},
      {"player_name": "Nagii", "score": 1375425, "accuracy": 99.47},
      {"player_name": "Narendra", "score": 1302217, "accuracy": 99.13},
      {"player_name": "yongdon", "score": 1291630, "accuracy": 99.54},
      {"player_name": "MLDP", "score": 1290529, "accuracy": 98.85},
    ],
    "bersama_sama_semuanya": [
      {"player_name": "lizu", "score": 1501984, "accuracy": 99.36},
      {"player_name": "TNT", "score": 1488804, "accuracy": 99.33},
      {"player_name": "DurrAbdur", "score": 1480896, "accuracy": 98.82},
      {"player_name": "MLDP", "score": 1475871, "accuracy": 95.87},
      {"player_name": "hehe", "score": 1474882, "accuracy": 95.68},
      {"player_name": "JovinyLily", "score": 1456183, "accuracy": 96.48},
      {"player_name": "paldo", "score": 1455936, "accuracy": 98.01},
      {"player_name": "alfaael", "score": 1446251, "accuracy": 98.33},
      {"player_name": "xmatsuchan", "score": 1431387, "accuracy": 97.24},
      {"player_name": "Nagii", "score": 1364378, "accuracy": 99.1},
    ],
    "jurus_rahasia_teleport": [
      {"player_name": "SgWn", "score": 1510518, "accuracy": 99.79},
      {"player_name": "DurrAbdur", "score": 1509678, "accuracy": 99.45},
      {"player_name": "kalyana", "score": 1505476, "accuracy": 99.61},
      {"player_name": "KUS789", "score": 1500434, "accuracy": 99.4},
      {"player_name": "Moriya", "score": 1496233, "accuracy": 98.99},
      {"player_name": "paldo", "score": 1492965, "accuracy": 96.96},
      {"player_name": "d", "score": 1484468, "accuracy": 98.97},
      {"player_name": "v", "score": 1471584, "accuracy": 98.4},
      {"player_name": "MLDP", "score": 1468661, "accuracy": 99.06},
      {"player_name": "aerostigma", "score": 1459632, "accuracy": 97.74},
    ],
    "kenyataan_yang_ternoda": [
      {"player_name": "Bwang", "score": 1500537, "accuracy": 99.55},
      {"player_name": "SgWn", "score": 1500063, "accuracy": 99.42},
      {"player_name": "DurrAbdur", "score": 1495795, "accuracy": 99.11},
      {"player_name": "TNT", "score": 1492950, "accuracy": 99.35},
      {"player_name": "MLDP", "score": 1488366, "accuracy": 97.47},
      {"player_name": "ChaelAja", "score": 1485125, "accuracy": 98.99},
      {"player_name": "xmatsuchan", "score": 1444442, "accuracy": 94.84},
      {"player_name": "Airichi", "score": 1428932, "accuracy": 91.96},
      {"player_name": "Uyunnn", "score": 1300800, "accuracy": 97.79},
      {"player_name": "Luniere", "score": 1278896, "accuracy": 99.7},
    ],
    "musim_yang_selanjutnya": [
      {"player_name": "Bwang", "score": 1503427, "accuracy": 99.61},
      {"player_name": "SgWn", "score": 1501538, "accuracy": 99.47},
      {"player_name": "DurrAbdur", "score": 1497287, "accuracy": 99.14},
      {"player_name": "MLDP", "score": 1490359, "accuracy": 97.73},
      {"player_name": "hehe", "score": 1480361, "accuracy": 98.62},
      {"player_name": "JovinyLily", "score": 1475480, "accuracy": 93.92},
      {"player_name": "oshiclip", "score": 1474850, "accuracy": 95.29},
      {"player_name": "Bagaschio", "score": 1461703, "accuracy": 93.7},
      {"player_name": "ratstsan", "score": 1441785, "accuracy": 97.49},
      {"player_name": "xmatsuchan", "score": 1434070, "accuracy": 97.09},
    ],
    "papan_penanda_isi_hati": [
      {"player_name": "naviraa", "score": 1509794, "accuracy": 99.32},
      {"player_name": "DurrAbdur", "score": 1508802, "accuracy": 99.51},
      {"player_name": "pekalongan", "score": 1492687, "accuracy": 99.14},
      {"player_name": "MLDP", "score": 1491199, "accuracy": 99.18},
      {"player_name": "SgWn", "score": 1489711, "accuracy": 99.23},
      {"player_name": "Miiiftahnx", "score": 1299147, "accuracy": 97.72},
      {"player_name": "Gorengan", "score": 1277545, "accuracy": 99.29},
      {"player_name": "Bxhar", "score": 1273036, "accuracy": 97.98},
      {"player_name": "yongdon", "score": 1271212, "accuracy": 99.2},
      {"player_name": "RAJAPLKRD", "score": 1266961, "accuracy": 97.92},
    ],
    "bibir_yang_telah_dicuri": [
      {"player_name": "MLDP", "score": 1514355, "accuracy": 99.66},
      {"player_name": "xmatsuchan", "score": 1510197, "accuracy": 94.87},
      {"player_name": "kataomoy", "score": 1501512, "accuracy": 99.3},
      {"player_name": "mamalgg", "score": 1489281, "accuracy": 99.02},
      {"player_name": "ardamania", "score": 1485705, "accuracy": 99.7},
      {"player_name": "oshiclip", "score": 1483777, "accuracy": 98.53},
      {"player_name": "alfaael", "score": 1482859, "accuracy": 98.77},
      {"player_name": "Hatchling", "score": 1481025, "accuracy": 98.43},
      {"player_name": "SgWn", "score": 1480909, "accuracy": 99.57},
      {"player_name": "pekalongan", "score": 1469593, "accuracy": 99.5},
    ],
    "pesawat_kertas_365_hari": [
      {"player_name": "SgWn", "score": 1503128, "accuracy": 99.29},
      {"player_name": "DurrAbdur", "score": 1500983, "accuracy": 99.25},
      {"player_name": "Nagii", "score": 1383324, "accuracy": 95.91},
      {"player_name": "Narendra", "score": 1345935, "accuracy": 99.46},
      {"player_name": "lizu", "score": 1313404, "accuracy": 99.63},
      {"player_name": "Uyunnn", "score": 1311210, "accuracy": 99.88},
      {"player_name": "Miiiftahnx", "score": 1295520, "accuracy": 92.02},
      {"player_name": "Gorengan", "score": 1282761, "accuracy": 93.87},
      {"player_name": "shiaga", "score": 1276760, "accuracy": 98.86},
      {"player_name": "el", "score": 1255023, "accuracy": 99.24},
    ],
    "sakura_no_hanabiratachi": [
      {"player_name": "MLDP", "score": 1506795, "accuracy": 99.62},
      {"player_name": "OnLy", "score": 1490956, "accuracy": 98.82},
      {"player_name": "kataomoy", "score": 1481861, "accuracy": 98.68},
      {"player_name": "hehe", "score": 1478171, "accuracy": 95.77},
      {"player_name": "ILuvCeuELI", "score": 1446813, "accuracy": 94.34},
      {"player_name": "DHIKAELINN", "score": 1425250, "accuracy": 96.07},
      {"player_name": "SgWn", "score": 1407920, "accuracy": 95.35},
      {"player_name": "DurrAbdur", "score": 1401989, "accuracy": 99.28},
      {"player_name": "Narendra", "score": 1354512, "accuracy": 99.42},
      {"player_name": "Miiiftahnx", "score": 1300590, "accuracy": 99.28},
    ],
    "burung_unta_si_pembohong": [
      {"player_name": "Uyunnn", "score": 1586032, "accuracy": 99.8},
      {"player_name": "TNT", "score": 1574938, "accuracy": 99.58},
      {"player_name": "AST", "score": 1574164, "accuracy": 99.68},
      {"player_name": "MLDP", "score": 1570037, "accuracy": 99.29},
      {"player_name": "SgWn", "score": 1565221, "accuracy": 97.86},
      {"player_name": "DurrAbdur", "score": 1564619, "accuracy": 99.25},
      {"player_name": "Miiiftahnx", "score": 1562555, "accuracy": 99.19},
      {"player_name": "GOJIRA", "score": 1560319, "accuracy": 98.98},
      {"player_name": "Nau", "score": 1545270, "accuracy": 98.44},
      {"player_name": "paldo", "score": 1540110, "accuracy": 93.77},
    ],
    "dua_orang_yang_terlarang": [
      {"player_name": "23savade", "score": 1697066, "accuracy": 99.68},
      {"player_name": "CiiZe", "score": 1684302, "accuracy": 99.49},
      {"player_name": "anom", "score": 1681566, "accuracy": 99.35},
      {"player_name": "Evenindoze", "score": 1681110, "accuracy": 99.43},
      {"player_name": "Anom", "score": 1680427, "accuracy": 99.23},
      {"player_name": "Shiroi", "score": 1679971, "accuracy": 99.54},
      {"player_name": "MLDP", "score": 1675336, "accuracy": 97.67},
      {"player_name": "hanif", "score": 1674728, "accuracy": 99.04},
      {"player_name": "Luniere", "score": 1674044, "accuracy": 99.63},
      {"player_name": "d", "score": 1663179, "accuracy": 95.93},
    ],
    "langit_biru_cinta_searah": [
      {"player_name": "Uyunnn", "score": 1661732, "accuracy": 99.97},
      {"player_name": "MLDP", "score": 1657268, "accuracy": 99.72},
      {"player_name": "Cryo", "score": 1637248, "accuracy": 100},
      {"player_name": "Ngock", "score": 1621004, "accuracy": 98.69},
      {"player_name": "DurrAbdur", "score": 1606718, "accuracy": 99.62},
      {"player_name": "pia", "score": 1605104, "accuracy": 98.3},
      {"player_name": "Mamet", "score": 1595736, "accuracy": 100},
      {"player_name": "SgWn", "score": 1589327, "accuracy": 99.11},
      {"player_name": "hehe", "score": 1588476, "accuracy": 99.39},
      {"player_name": "oshiclip", "score": 1578618, "accuracy": 99.07},
    ],
    "belalang_yang_membangkang": [
      {"player_name": "SgWn", "score": 1501245, "accuracy": 99.62},
      {"player_name": "Uyunnn", "score": 1497244, "accuracy": 99.64},
      {"player_name": "TNT", "score": 1477988, "accuracy": 99.1},
      {"player_name": "milikrika", "score": 1471486, "accuracy": 98.87},
      {"player_name": "Randi", "score": 1443843, "accuracy": 99},
      {"player_name": "alfaael", "score": 1433826, "accuracy": 98.79},
      {"player_name": "ILuvCeuELI", "score": 1432686, "accuracy": 97.42},
      {"player_name": "paldo", "score": 1420878, "accuracy": 97.03},
      {"player_name": "DurrAbdur", "score": 1343116, "accuracy": 97.3},
      {"player_name": "Majid", "score": 1308824, "accuracy": 84.46},
    ],
    "kebun_binatang_saat_hujan": [
      {"player_name": "hehe", "score": 1549990, "accuracy": 99.23},
      {"player_name": "Uyunnn", "score": 1501006, "accuracy": 99.87},
      {"player_name": "DurrAbdur", "score": 1494919, "accuracy": 99.15},
      {"player_name": "SgWn", "score": 1450710, "accuracy": 98.3},
      {"player_name": "Nau", "score": 1426179, "accuracy": 99.25},
      {"player_name": "lizu", "score": 1378857, "accuracy": 97.53},
      {"player_name": "MIAWWWWWWW", "score": 1357072, "accuracy": 66.09},
      {"player_name": "pucciri", "score": 1330940, "accuracy": 96.16},
      {"player_name": "Miiiftahnx", "score": 1312140, "accuracy": 99.53},
      {"player_name": "oyyssi", "score": 1265324, "accuracy": 98.43},
    ],
    "seesaw_game_penuh_air_mata": [
      {"player_name": "SgWn", "score": 1507800, "accuracy": 99.71},
      {"player_name": "DurrAbdur", "score": 1503076, "accuracy": 99.38},
      {"player_name": "oshiclip46", "score": 1501276, "accuracy": 99.31},
      {"player_name": "TNT", "score": 1500826, "accuracy": 99.43},
      {"player_name": "mamalgg", "score": 1490026, "accuracy": 99.18},
      {"player_name": "sona", "score": 1478169, "accuracy": 99.24},
      {"player_name": "alfaael", "score": 1473227, "accuracy": 92.58},
      {"player_name": "carissa", "score": 1444129, "accuracy": 93.22},
      {"player_name": "xmatsuchan", "score": 1429354, "accuracy": 95.83},
      {"player_name": "naviraa", "score": 1355473, "accuracy": 99.5},
    ],
    "cara_ceroboh_untuk_mencinta": [
      {"player_name": "B", "score": 1514765, "accuracy": 99.91},
      {"player_name": "Uyunnn", "score": 1505354, "accuracy": 99.76},
      {"player_name": "SgWn", "score": 1504884, "accuracy": 99.71},
      {"player_name": "DurrAbdur", "score": 1489357, "accuracy": 98.97},
      {"player_name": "TNT", "score": 1488180, "accuracy": 98.79},
      {"player_name": "lizu", "score": 1488180, "accuracy": 92.61},
      {"player_name": "ChaelAja", "score": 1487004, "accuracy": 98.94},
      {"player_name": "mamalgg", "score": 1478064, "accuracy": 98.79},
      {"player_name": "Moriya", "score": 1456106, "accuracy": 93.48},
      {"player_name": "GOJIRA", "score": 1345782, "accuracy": 97.68},
    ],
    "fortune_cookie_yang_mencinta": [
      {"player_name": "SgWn", "score": 1505316, "accuracy": 99.49},
      {"player_name": "DurrAbdur", "score": 1499868, "accuracy": 99.4},
      {"player_name": "mamalgg", "score": 1492807, "accuracy": 99.29},
      {"player_name": "alfaael", "score": 1475254, "accuracy": 98.44},
      {"player_name": "yaela", "score": 1315798, "accuracy": 65.27},
      {"player_name": "lizu", "score": 1305894, "accuracy": 99.49},
      {"player_name": "xname", "score": 1288963, "accuracy": 97.63},
      {"player_name": "Miiiftahnx", "score": 1286105, "accuracy": 96.3},
      {"player_name": "yongdon", "score": 1278490, "accuracy": 99.44},
      {"player_name": "BEMSSS", "score": 1277459, "accuracy": 99.4},
    ],
    "kamulah_yang_memberi_tahu_aku": [
      {"player_name": "Uyunnn", "score": 1589401, "accuracy": 99.9},
      {"player_name": "naviraa", "score": 1505808, "accuracy": 99.5},
      {"player_name": "DurrAbdur", "score": 1502780, "accuracy": 99.65},
      {"player_name": "Ngock", "score": 1500983, "accuracy": 80.96},
      {"player_name": "SgWn", "score": 1499752, "accuracy": 99.49},
      {"player_name": "snupi", "score": 1459455, "accuracy": 97.19},
      {"player_name": "oshiclip", "score": 1441041, "accuracy": 96.34},
      {"player_name": "ombuls", "score": 1387880, "accuracy": 99.27},
      {"player_name": "k4t0sh1", "score": 1375677, "accuracy": 83.38},
      {"player_name": "lizu", "score": 1358741, "accuracy": 99.83},
    ],
    "refrain_penuh_harapan_revoice": [
      {"player_name": "Uyunnn", "score": 1585296, "accuracy": 99.86},
      {"player_name": "oshiclip", "score": 1560511, "accuracy": 98.57},
      {"player_name": "Ngock", "score": 1540366, "accuracy": 93.6},
      {"player_name": "naviraa", "score": 1499840, "accuracy": 99.26},
      {"player_name": "SgWn", "score": 1499275, "accuracy": 99.66},
      {"player_name": "DurrAbdur", "score": 1492032, "accuracy": 99.09},
      {"player_name": "MLDP", "score": 1473361, "accuracy": 99.46},
      {"player_name": "ILuvCeuELI", "score": 1442380, "accuracy": 92.82},
      {"player_name": "YutaAwan", "score": 1394233, "accuracy": 99.18},
      {"player_name": "BEMSSS", "score": 1330853, "accuracy": 96.58},
    ],
    "arah_sang_cinta_dan_balasannya": [
      {"player_name": "lizu", "score": 1518682, "accuracy": 99.88},
      {"player_name": "MatJosjis", "score": 1510841, "accuracy": 98.64},
      {"player_name": "MLDP", "score": 1501909, "accuracy": 99.56},
      {"player_name": "SgWn", "score": 1501499, "accuracy": 99.54},
      {"player_name": "DurrAbdur", "score": 1498840, "accuracy": 99.2},
      {"player_name": "hehe", "score": 1494885, "accuracy": 96.6},
      {"player_name": "paldo", "score": 1476203, "accuracy": 98.57},
      {"player_name": "TNT", "score": 1475589, "accuracy": 98.85},
      {"player_name": "bella", "score": 1464680, "accuracy": 98.26},
      {"player_name": "carissa", "score": 1446679, "accuracy": 93.65},
    ],
    "jurus_rahasia_teleport_revoice": [
      {"player_name": "Uyunnn", "score": 1554113, "accuracy": 99.97},
      {"player_name": "DurrAbdur", "score": 1539505, "accuracy": 99.57},
      {"player_name": "naviraa", "score": 1537314, "accuracy": 99.22},
      {"player_name": "d", "score": 1531958, "accuracy": 99.32},
      {"player_name": "Ngock", "score": 1491218, "accuracy": 97.7},
      {"player_name": "SgWn", "score": 1472852, "accuracy": 99.27},
      {"player_name": "oshiclip", "score": 1449803, "accuracy": 99.19},
      {"player_name": "MLDP", "score": 1438443, "accuracy": 97.77},
      {"player_name": "CiiZe", "score": 1438059, "accuracy": 98.59},
      {"player_name": "ILuvCeuELI", "score": 1427007, "accuracy": 93.9},
    ],
    "masa_depan_yang_menyilaukan_mata": [
      {"player_name": "Uyunnn", "score": 1499878, "accuracy": 99.69},
      {"player_name": "hehe", "score": 1460563, "accuracy": 99.09},
      {"player_name": "Mamet", "score": 1439570, "accuracy": 98.36},
      {"player_name": "pia", "score": 1415814, "accuracy": 97.84},
      {"player_name": "APALAmIAWW", "score": 1346981, "accuracy": 73.82},
      {"player_name": "Nau", "score": 1249715, "accuracy": 98.8},
      {"player_name": "MLDP", "score": 1228848, "accuracy": 98.75},
      {"player_name": "JovinyLily", "score": 1218513, "accuracy": 96.99},
      {"player_name": "Nagii", "score": 1202136, "accuracy": 98.69},
      {"player_name": "SgWn", "score": 1169072, "accuracy": 91.33},
    ],
    "sambil_menggandeng_erat_tanganku": [
      {"player_name": "lizu", "score": 1509644, "accuracy": 96.2},
      {"player_name": "DurrAbdur", "score": 1503752, "accuracy": 99.28},
      {"player_name": "SgWn", "score": 1495948, "accuracy": 99.25},
      {"player_name": "kalyana", "score": 1495565, "accuracy": 95.93},
      {"player_name": "TNT", "score": 1495489, "accuracy": 96.13},
      {"player_name": "d", "score": 1494953, "accuracy": 94.14},
      {"player_name": "aryodurian", "score": 1494417, "accuracy": 97.59},
      {"player_name": "sona", "score": 1492658, "accuracy": 97.55},
      {"player_name": "paldo", "score": 1491433, "accuracy": 96.88},
      {"player_name": "pekalongan", "score": 1476513, "accuracy": 95.18},
    ],
    "seesaw_game_penuh_air_mata_revoice": [
      {"player_name": "Uyunnn", "score": 1590416, "accuracy": 99.96},
      {"player_name": "naviraa", "score": 1579359, "accuracy": 99.36},
      {"player_name": "oshiclip", "score": 1567850, "accuracy": 98.99},
      {"player_name": "TNT", "score": 1567399, "accuracy": 99.35},
      {"player_name": "SgWn", "score": 1496528, "accuracy": 99.3},
      {"player_name": "DurrAbdur", "score": 1481623, "accuracy": 99.04},
      {"player_name": "mamalgg", "score": 1480978, "accuracy": 98.93},
      {"player_name": "lizu", "score": 1442355, "accuracy": 99.85},
      {"player_name": "ILuvCeuELI", "score": 1439334, "accuracy": 90.88},
      {"player_name": "Ngock", "score": 1406309, "accuracy": 90.79},
    ],
    "benang_sari_putik_dan_kupu_kupu_malam": [
      {"player_name": "Uyunnn", "score": 1555323, "accuracy": 99.63},
      {"player_name": "fufufanfan", "score": 1518498, "accuracy": 98.11},
      {"player_name": "SgWn", "score": 1484055, "accuracy": 99.23},
      {"player_name": "DurrAbdur", "score": 1482427, "accuracy": 99.14},
      {"player_name": "hehe", "score": 1461041, "accuracy": 98.93},
      {"player_name": "Aralev", "score": 1448157, "accuracy": 98.36},
      {"player_name": "ChaelAja", "score": 1438544, "accuracy": 97.63},
      {"player_name": "JovinyLily", "score": 1387014, "accuracy": 95.1},
      {"player_name": "lizu", "score": 1376821, "accuracy": 99.25},
      {"player_name": "Miiiftahnx", "score": 1360028, "accuracy": 94.08},
    ],
    "apa_yang_sang_gadis_perbuat_di_musim_panas": [
      {"player_name": "Uyunnn", "score": 1512351, "accuracy": 99.88},
      {"player_name": "oshiclip", "score": 1504478, "accuracy": 99.53},
      {"player_name": "JovinyLily", "score": 1503301, "accuracy": 99.39},
      {"player_name": "pekalongan", "score": 1497120, "accuracy": 99.32},
      {"player_name": "SgWn", "score": 1496285, "accuracy": 99.73},
      {"player_name": "TNT", "score": 1491455, "accuracy": 99.3},
      {"player_name": "DurrAbdur", "score": 1488953, "accuracy": 98.99},
      {"player_name": "mamalgg", "score": 1481080, "accuracy": 98.83},
      {"player_name": "onqil", "score": 1427887, "accuracy": 89.93},
      {"player_name": "PapaJahat", "score": 1427514, "accuracy": 96.85},
    ],
  };


  var LS_MINE = 'jeketi.lb.mine.';

  var SUPABASE_URL = 'https://gpbffmigrfacgwdjcqhj.supabase.co';
  var SUPABASE_KEY = 'sb_publishable_sAuwhgZR34XPG--2Pk6uvw_A6kpAmVR';
  var LS_SESSION = 'jeketi.lb.session';
  var LS_CLAIM = 'jeketi.lb.claimed';
  var CLAIM_GAP = 300000;
  var firstClaim = true;
  var API = SUPABASE_URL.replace(/\/+$/, '');
  var configured = SUPABASE_URL.indexOf('YOUR') === -1 && SUPABASE_KEY.indexOf('YOUR') === -1;
  var HEAD = { 'apikey': SUPABASE_KEY, 'Content-Type': 'application/json' };

  function req(url, opts) {
    return fetch(url, opts).then(function (r) {
      return r.text().then(function (t) {
        var j = null;
        try { j = t ? JSON.parse(t) : null; } catch (e) {  }
        if (!r.ok) {
          var err = new Error((j && (j.message || j.msg || j.error_description)) || ('HTTP ' + r.status));
          err.status = r.status;
          throw err;
        }
        return j;
      });
    });
  }

  function loadSession() { try { return JSON.parse(localStorage.getItem(LS_SESSION) || 'null'); } catch (e) { return null; } }
  function saveSession(s) {
    try {
      localStorage.setItem(LS_SESSION, JSON.stringify({
        access_token: s.access_token,
        refresh_token: s.refresh_token,
        expires_at: s.expires_at || (Math.floor(Date.now() / 1000) + (s.expires_in || 3600))
      }));
    } catch (e) {  }
  }

  function signInAnon() {
    return req(API + '/auth/v1/signup', { method: 'POST', headers: HEAD, body: JSON.stringify({ data: {} }) })
      .then(function (s) { saveSession(s); return s.access_token; });
  }

  function getToken() {
    var s = loadSession();
    var now = Math.floor(Date.now() / 1000);
    if (s && s.access_token && s.expires_at - 60 > now) return Promise.resolve(s.access_token);
    if (s && s.refresh_token) {
      return req(API + '/auth/v1/token?grant_type=refresh_token', { method: 'POST', headers: HEAD, body: JSON.stringify({ refresh_token: s.refresh_token }) })
        .then(function (n) { saveSession(n); return n.access_token; })
        .catch(function (e) {
          if (e.status === 400 || e.status === 401 || e.status === 403 || e.status === 422) return signInAnon();
          throw e;
        });
    }
    return signInAnon();
  }

  function claimGifts() {
    if (!configured || !loadSession()) return Promise.resolve({ points: 0, messages: [] });
    var first = firstClaim;
    firstClaim = false;
    if (!first) {
      var last = 0;
      try { last = Number(localStorage.getItem(LS_CLAIM)) || 0; } catch (e) {  }
      if (Date.now() - last < CLAIM_GAP) return Promise.resolve({ points: 0, messages: [] });
    }
    try { localStorage.setItem(LS_CLAIM, String(Date.now())); } catch (e) {  }
    return getToken().then(function (token) {
      var h = { 'apikey': SUPABASE_KEY, 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token };
      return req(API + '/rest/v1/rpc/claim_gifts', { method: 'POST', headers: h, body: '{}' });
    }).then(function (r) {
      if (typeof r === 'number') return { points: r, messages: [] };
      if (r && typeof r.points === 'number') return { points: r.points, messages: r.messages || [] };
      return { points: 0, messages: [] };
    }).catch(function () {
      try { localStorage.removeItem(LS_CLAIM); } catch (e) {  }
      return { points: 0, messages: [] };
    });
  }


  var css = '' +
    "#lb-submit{display:block;visibility:hidden;flex:none;margin:6px auto 0;font:800 17px/1.05 Fredoka,var(--font-game,sans-serif);letter-spacing:.06em;" +
      "text-align:center;color:#fff;text-shadow:0 2px 0 rgba(160,40,90,.35);padding:.42em 1em .5em;border:2px solid #fff;border-radius:999px;" +
      "background:linear-gradient(180deg,#ff9cc4,#ff66a3);box-shadow:0 3px 0 #c23b79,0 4px 10px rgba(0,0,0,.3);cursor:pointer;touch-action:manipulation}" +
    '#lb-submit:active{transform:translateY(2px);box-shadow:0 1px 0 #c23b79}' +
    '#lb-submit:disabled{background:linear-gradient(180deg,#d9d9d9,#b5b5b5);box-shadow:0 3px 0 #8a8a8a;text-shadow:none;cursor:default}' +
    '#results.show:not(.hs-view) #lb-submit.on{visibility:visible;animation:lbIn .35s ease 1.8s both}' +
    '#results.hs-view #lb-submit{display:none}' +
    '@keyframes lbIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}' +
    '@media (max-height:700px) and (min-height:501px){#lb-submit{font-size:15px}}' +
    '@media (max-height:500px){#lb-submit{font-size:12px;margin-top:3px;border-width:2px}}' +
    '.cp-lb{margin-top:8px}' +
    '.lb-ov{position:fixed;left:0;top:0;right:0;bottom:0;z-index:3000;display:none;align-items:center;justify-content:center;padding:12px;' +
      'background:rgba(5,2,10,.72);touch-action:manipulation;-webkit-tap-highlight-color:transparent}' +
    '.lb-ov.show{display:flex;animation:cp-fade .18s ease-out}' +
    '#lb-name{align-items:flex-start;padding-top:4dvh}' +
    '.lb-box{position:relative;box-sizing:border-box;width:min(90vw,520px);max-height:94dvh;overflow:hidden;display:flex;flex-direction:column;' +
      'padding:clamp(12px,3dvh,22px) clamp(14px,4vw,26px);background:var(--paper,#fdf6e3);color:#3a2140;text-align:center;border-radius:16px;' +
      'border:3px solid #fff;box-shadow:0 14px 44px rgba(0,0,0,.65),0 0 0 4px rgba(255,107,166,.55);' +
      'font-family:Fredoka,var(--font-game,sans-serif);animation:cp-pop .34s cubic-bezier(.2,1.5,.4,1)}' +
    '.lb-narrow{width:min(90vw,400px)}' +
    '.lb-title{font:900 clamp(22px,6dvh,34px)/1.05 var(--font-impact,Fredoka,sans-serif);letter-spacing:.5px;color:#e0488a;text-shadow:0 2px 0 rgba(0,0,0,.12)}' +
    '.lb-song{margin:clamp(2px,.8dvh,6px) 0 clamp(6px,1.6dvh,12px);font:700 clamp(14px,3.6dvh,20px)/1.2 Fredoka,sans-serif;overflow-wrap:anywhere}' +
    '.lb-score{font:900 clamp(26px,7dvh,40px)/1 var(--font-impact,Fredoka,sans-serif);color:#2f9e6a;margin:0 0 clamp(6px,1.6dvh,12px)}' +
    '.lb-list{flex:1 1 auto;min-height:0;overflow-y:auto}' +
    '.lb-row{display:flex;align-items:center;gap:10px;padding:clamp(3px,.9dvh,7px) 12px;border-radius:10px;font:700 clamp(14px,3.8dvh,22px)/1.15 Fredoka,sans-serif}' +
    '.lb-row:nth-child(odd){background:rgba(224,72,138,.08)}' +
    '.lb-row.me{background:#ffe9a3;box-shadow:inset 0 0 0 2px #ffcc33}' +
    '.lb-rank{flex:0 0 2.2em;text-align:right;color:#e0488a;font-family:var(--font-impact,Fredoka,sans-serif)}' +
    '.lb-pname{flex:1;min-width:0;text-align:left;letter-spacing:.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '.lb-pscore{font-variant-numeric:tabular-nums}' +
    '.lb-msg{padding:clamp(10px,3dvh,22px) 6px;font:600 clamp(15px,3.8dvh,22px)/1.3 Fredoka,sans-serif;white-space:pre-line}' +
    '.lb-note{font:500 clamp(12px,2.8dvh,15px)/1.2 Fredoka,sans-serif;opacity:.65;margin:6px 0 0}' +
    '.lb-extra{font:700 clamp(12px,3dvh,16px)/1.25 Fredoka,sans-serif;color:#b0630a;margin:0 0 6px}' +
    '.lb-extra:empty{display:none}' +
    '.lb-hint{flex:none;font:500 clamp(11px,2.6dvh,14px)/1 Fredoka,sans-serif;opacity:.5;margin-top:clamp(6px,1.6dvh,10px)}' +
    '.lb-input{width:100%;box-sizing:border-box;font:800 clamp(22px,6dvh,32px)/1.1 Fredoka,sans-serif;text-align:center;letter-spacing:2px;' +
      'padding:clamp(6px,1.6dvh,10px);border:3px solid #e0488a;border-radius:12px;background:#fff;color:#3a2140;outline:none;' +
      '-webkit-user-select:text;user-select:text;-webkit-appearance:none;appearance:none}' +
    '.lb-input:focus{border-color:#5dbcf2}' +
    '.lb-err{min-height:1.3em;font:700 clamp(12px,3dvh,16px)/1.3 Fredoka,sans-serif;color:#d0293f;margin:6px 0 2px}' +
    '.lb-btns{display:flex;gap:12px;justify-content:center;margin-top:clamp(6px,1.6dvh,12px)}' +
    '.lb-btn{flex:1 1 0;max-width:160px;min-height:clamp(40px,9dvh,52px);border-radius:999px;border:3px solid #fff;cursor:pointer;' +
      'font:900 clamp(18px,4.8dvh,24px)/1 var(--font-impact,Fredoka,sans-serif);letter-spacing:1px;color:#fff;touch-action:manipulation}' +
    '.lb-go{background:linear-gradient(180deg,#62e096,#2f9e6a);box-shadow:0 4px 0 #1f7049;text-shadow:0 2px 0 rgba(0,0,0,.25)}' +
    '.lb-cancel{background:linear-gradient(180deg,#ff9db4,#e0486a);box-shadow:0 4px 0 #a02a48;text-shadow:0 2px 0 rgba(0,0,0,.25)}' +
    '.lb-btn:active{transform:translateY(3px);box-shadow:0 1px 0 rgba(0,0,0,.35)}' +
    '.lb-btn:disabled{opacity:.6}';
  var styleEl = document.createElement('style');
  styleEl.textContent = css;
  document.head.appendChild(styleEl);

  function el(tag, cls) { var e = document.createElement(tag); if (cls) e.className = cls; return e; }

  var lbPop = el('div', 'lb-ov');
  lbPop.id = 'lb-pop';
  lbPop.innerHTML =
    '<div class="lb-box">' +
      '<div class="lb-title">LEADERBOARD</div>' +
      '<div class="lb-song"></div>' +
      '<div class="lb-extra"></div>' +
      '<div class="lb-list"></div>' +
      '<div class="lb-hint">tap anywhere to close</div>' +
    '</div>';
  document.body.appendChild(lbPop);
  var lbTitleEl = lbPop.querySelector('.lb-title');
  var lbSongEl = lbPop.querySelector('.lb-song');
  var lbExtraEl = lbPop.querySelector('.lb-extra');
  var lbListEl = lbPop.querySelector('.lb-list');
  var lbToken = 0;

  function showMsg(text) {
    lbListEl.textContent = '';
    var m = el('div', 'lb-msg');
    m.textContent = text;
    lbListEl.appendChild(m);
  }

  function renderBoard(rows, songId, song) {
    lbListEl.textContent = '';
    if (!rows || !rows.length) { showMsg((song && song.words && song.words.lbEmpty) || 'No scores were recorded\nfor this song.'); return; }
    var mine = null;
    try { mine = JSON.parse(localStorage.getItem(LS_MINE + songId) || 'null'); } catch (e) {  }
    var markedMine = false;
    rows = rows.slice(0, 10);
    rows.forEach(function (r, i) {
      var row = el('div', 'lb-row');
      if (mine && !markedMine && r.player_name === mine.name && r.score === mine.score) { row.className += ' me'; markedMine = true; }
      var rank = el('div', 'lb-rank'); rank.textContent = String(i + 1);
      var nm = el('div', 'lb-pname'); nm.textContent = r.player_name;
      var sc = el('div', 'lb-pscore'); sc.textContent = Number(r.score).toLocaleString('en-US');
      row.appendChild(rank); row.appendChild(nm); row.appendChild(sc);
      lbListEl.appendChild(row);
    });
  }

  function openBoard(song, extra) {
    lbTitleEl.textContent = (song.words && song.words.leaderboard) || 'LEADERBOARD';
    lbSongEl.textContent = song.title || song.id || '';
    lbExtraEl.textContent = extra || '';
    lbPop.classList.add('show');
    renderBoard(SNAPSHOT[song.id], song.id, song);
  }
  function closeBoard() { lbPop.classList.remove('show'); }
  lbPop.addEventListener('click', closeBoard);

  var run = null;

  var mPop = el('div', 'lb-ov');
  mPop.id = 'lb-maint';
  mPop.innerHTML =
    '<div class="lb-box lb-narrow">' +
      '<div class="lb-msg">LEADERBOARD IS CLOSED</div>' +
      '<div class="lb-btns"><button type="button" class="lb-btn lb-go" style="max-width:none;flex:1 1 auto;padding:0 18px;white-space:nowrap">SHOW FINAL RESULTS</button></div>' +
    '</div>';
  document.body.appendChild(mPop);
  var mOk = mPop.querySelector('.lb-go');

  function dismissMaint() {
    if (!mPop.classList.contains('show')) return;
    mPop.classList.remove('show');
    if (run) openBoard(run.song);
  }
  mOk.addEventListener('click', function (e) { e.stopPropagation(); dismissMaint(); });

  var submitBtn = el('button', '');
  submitBtn.id = 'lb-submit';
  submitBtn.type = 'button';
  submitBtn.innerHTML = 'SUBMIT TO<br>LEADERBOARD';
  submitBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    if (!run) return;
    mPop.classList.add('show');
    setTimeout(function () { try { mOk.focus(); } catch (x) {  } }, 60);
  });
  var resultsEl = document.getElementById('results');
  var gradeRow = resultsEl && resultsEl.querySelector('.rl-grade-row');
  if (gradeRow && gradeRow.parentNode) gradeRow.parentNode.insertBefore(submitBtn, gradeRow.nextSibling);
  else if (resultsEl) resultsEl.appendChild(submitBtn);

  function addConfirmButton() {
    var box = document.querySelector('#confirm-play .cp-box');
    if (!box) return false;
    if (box.querySelector('.cp-lb')) return true;
    var b = el('button', 'cp-hs cp-lb');
    b.type = 'button';
    b.textContent = 'LEADERBOARD';
    var hs = box.querySelector('.cp-hs');
    if (hs && hs.parentNode) hs.parentNode.insertBefore(b, hs.nextSibling); else box.appendChild(b);
    b.addEventListener('click', function (e) {
      e.stopPropagation();
      var s = (typeof confirmSong !== 'undefined') ? confirmSong : null;
      if (s) openBoard(s);
    });
    return true;
  }
  if (!addConfirmButton()) document.addEventListener('DOMContentLoaded', addConfirmButton);

  document.addEventListener('keydown', function (e) {
    var inMaint = mPop.classList.contains('show'), inBoard = lbPop.classList.contains('show');
    if (!inMaint && !inBoard) return;
    e.stopPropagation();
    if (inMaint) {
      if (e.key === 'Escape' || e.key === 'Enter') { e.preventDefault(); dismissMaint(); }
      return;
    }
    if (e.key === 'Escape') { e.preventDefault(); closeBoard(); }
  }, true);

  window.Leaderboard = {
    claimGifts: claimGifts,
    onResults: function (song, score, acc) {
      var ok = !!(song && song.id && score > 0);
      run = ok ? { song: song, score: Math.round(score), acc: Math.round((acc || 0) * 10000) / 100, sent: false } : null;
      submitBtn.innerHTML = (song && song.words && song.words.lbSubmit) || 'SUBMIT TO<br>LEADERBOARD';
      submitBtn.disabled = false;
      submitBtn.classList.toggle('on', ok);
    }
  };
})();
