import dex from "./anidex.js";

// Orden de evYield en anidex.js
export const EV_STATS = ["hp", "attack", "defense", "spAttack", "spDefense", "speed"];

// Animon que dan EVs: { id, name, evs: [6 números], total }
export default dex
    .filter((a) => a.evYield?.some((v) => v > 0))
    .map((a) => ({ id: a.id, name: a.name, evs: a.evYield, total: a.evYield.reduce((n, v) => n + v, 0) }));