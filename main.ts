// Pump.fun 6H Paper Sprint (Dec 16), entry e5.
//
// Wiring only. All trading decisions live in strategy.ts; this
// file hands the strategy to the kit SDK shim in
// vendor/makefun-bot.ts and does nothing else.
//
// Board state: e3 at rank 12 with +85.483 SOL, paid-10 cutoff
// +109.784 SOL, gap -24.301 SOL (server board, 2026-12-17).
// e5 widens breadth inside e3's four-lane engine: entry gates
// 15 trades / 10 buyers instead of 25/15, breadth flow gate
// 2.5 SOL decayed, time stop 800 slots instead of 350, and
// guardrail probes promote to the seed ladder at 1.3x instead
// of 1.5x so proven coins compound earlier. Candidates inside
// a lane rank by decayed flow and reserve. Pyramid adds, an
// idle-cash deployment lane, proof-capped breadth, churn
// lanes, and smart-wallet boosts were screened on the dev
// tape and rejected; the code for them ships switched off.
// Local sim only, not board evidence: dev 8-key mean +85.53
// SOL (worst key +81.95, ex-top3 +45.85), rolling 6h median
// +2.80 / q3 +10.49, guardrails 12/13 on the first key and
// 12/11/12/12 across four keys, against e3's +85.06 dev
// 4-key mean, median +2.86, q3 +4.85, 11/13. The final is a
// fresh 6h window; TEST_RESULTS.md has the full screen.
//
// Harness terms: 10 SOL paper capital, at most 5 open
// positions, buys capped at 1% of a coin's real reserve per
// batch, 2-slot fill latency, guardrails of 20 round-tripped
// coins and max drawdown at most 50%. No clock, environment,
// randomness, or network reads anywhere in the entry.

import { runBot } from './vendor/makefun-bot.ts';
import { createStrategy, DEFAULT_PARAMS, type Params } from './strategy.ts';

// Seed floor pinned at 2.4 SOL in the entrypoint, the centre
// of the plateau measured for e3 (2.30-2.48 grade alike on
// the dev tape; 2.55 falls off a cliff), so a later edit to
// the strategy defaults cannot silently move the shipped
// floor onto the edge.
const PARAMS: Params = { ...DEFAULT_PARAMS, seedFloor: 2.4 };

await runBot({ onBatch: createStrategy(PARAMS) });
