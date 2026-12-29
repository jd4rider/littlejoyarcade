// Frozen release bank; every seed 1 through 2,752 was solved through actual physics.
// The extra 64 candidate layouts also passed, but are not exposed as numbered stages.
// Reproduce locally with: node tools/audit-orchard-chute.mjs --candidate 1 2816
// Physical signatures exclude cosmetic fruit types and ellipse phase.
export const VERIFIED_SEEDS=Object.freeze(Array.from({length:2752},(_,i)=>i+1));
export const RELEASE_AUDIT=Object.freeze({
  "verifiedWith": "Matter.js 0.20.0 — legal finite swipe solver",
  "candidateCount": 2816,
  "candidatePassed": 2816,
  "accepted": 2752,
  "firstSeed": 1,
  "lastSeed": 2752,
  "fruitCounts": {
    "3": 237,
    "4": 570,
    "5": 728,
    "6": 538,
    "7": 522,
    "8": 157
  },
  "gateCounts": {
    "1": 740,
    "2": 2012
  },
  "minCuts": 1,
  "maxCuts": 23,
  "maxMassError": 3.310560714453459e-10,
  "simulationTicks": 3615166,
  "orderedGeometryDigest": "81b3516ca2fa3fdea8417025320fbd3ef381b50056605348b6a4c40e99e330b7",
  "releaseAuditDigest": "dd7f82fef593654432f4be0f042d4a38d71dbd3c66fd09f031a817780882229e"
});
