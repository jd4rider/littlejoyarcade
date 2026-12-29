// Each of these 48 crowded layouts was solved through legal Matter.js cuts.
// 64 total candidates passed; the first 48 are frozen to preserve numbered IDs.
// Reproduce: node tools/audit-orchard-chute.mjs --crowd-candidate 1 64
export const CROWD_SEEDS=Object.freeze(Array.from({length:48},(_,i)=>i+1));
export const CROWD_AUDIT=Object.freeze({
  "candidateCount": 64,
  "candidatePassed": 64,
  "accepted": 48,
  "firstSeed": 1,
  "lastSeed": 48,
  "firstLevelFruitCount": 23,
  "fruitCounts": {
    "17": 7,
    "18": 5,
    "19": 8,
    "20": 7,
    "21": 4,
    "22": 4,
    "23": 5,
    "24": 4,
    "25": 4
  },
  "gateCounts": {
    "1": 13,
    "2": 35
  },
  "minCuts": 6,
  "maxCuts": 28,
  "maxMassError": 6.766640581190586e-10,
  "geometryDigest": "74915e279652fa94db4b12a14606231c1ed2006960136fb295d564ca3585b52a",
  "auditDigest": "0d5bd09c32bd3af296e2eb132b0d28410671016400956ac8445af11134b54170"
});
