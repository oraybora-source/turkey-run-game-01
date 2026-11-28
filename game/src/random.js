// random.js — seeded RNG for Turkey's Great Escape.
// One job: deterministic randomness from a seed, so one run can be replayed
// from its seed and every run differs from the last. No DOM, no canvas.

/** mulberry32: a small fast seeded PRNG. Seed is a 32-bit integer. */
export function createRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A fresh seed for every new game, from time + Math.random. */
export function freshSeed() {
  return ((Date.now() % 2147483647) ^ (Math.floor(Math.random() * 2147483647) >>> 0)) >>> 0;
}

/** Integer in [min, max] inclusive, from the given rng function. */
export function nextInt(rng, min, max) {
  return min + Math.floor(rng() * (max - min + 1));
}

/** Pick one element of an array, from the given rng function. */
export function pick(rng, items) {
  return items[Math.floor(rng() * items.length)];
}
