// Seeded liveness challenge sequences and verification of the observed actions.
export const DEFAULT_POOL = ["blink", "turn_left", "turn_right", "look_up", "look_down", "smile", "open_mouth"];

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeChallenges(n, seed, pool = null) {
  const items = [...(pool || DEFAULT_POOL)];
  if (n < 1 || n > items.length) return { ok: false, error: `n must be between 1 and ${items.length}`, challenges: [] };
  const next = rng(seed);
  for (let i = 0; i < n; i++) {
    const j = i + Math.floor(next() * (items.length - i));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return { ok: true, error: null, challenges: items.slice(0, n) };
}

export function verifySequence(challenges, observed, timeoutMs = 5000) {
  let prevAt = 0;
  let pos = 0;
  for (let idx = 0; idx < challenges.length; idx++) {
    const action = challenges[idx];
    let found = null;
    while (pos < observed.length) {
      const ev = observed[pos++];
      if (ev.action === action && ev.at_ms >= prevAt) {
        found = ev;
        break;
      }
    }
    if (found === null) return { passed: false, completed: idx, failed_at: idx, reason: `no ${action} observed` };
    if (found.at_ms - prevAt > timeoutMs) return { passed: false, completed: idx, failed_at: idx, reason: `${action} came too late` };
    prevAt = found.at_ms;
  }
  return { passed: true, completed: challenges.length, failed_at: null, reason: null };
}
