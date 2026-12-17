# Test results — Pump.fun 6H Paper Sprint (Dec 16), entry e5

Board state being answered (server board, 2026-12-17): our e3 at
rank 12, **+85.483 SOL**; paid-10 cutoff **+109.784 SOL**; gap
**-24.301 SOL**. Every number below is local sim, an iteration
tool only. None of it is board evidence, and no local number
here closes the board gap on paper. The final is a fresh 6h
window, so the screen weights rolling 6h windows and multi-key
stability over the single dev path.

Method: the kit pilot local engine (`tools/sim.ts` in the kit
baselines). Dev scored as the mean over failed-tx keys (4 keys
while screening, 8 for finalists), plus thirteen rolling 6h
windows cut from the dev tape (54,000 slots each, 3h step,
fresh 10 SOL, only mints created inside the window): median,
q3 (10th of 13 sorted), worst, guardrail pass (20+ round
trips, drawdown at most 50%). The dev tape spans ~44.8h
(403,023 slots); the rolling windows use a true 6h.

## Diagnosis

On the dev tape e3 averages 1.19 open positions of 5 and holds
~98% of equity in cash at every equity bucket (98.9% above
60 SOL equity). Slots and cash do not bind. Entry gates and
the add rule bind: buys cap at 1% of real reserve per batch,
adds stop at 1.4x average cost with flow at least 2, and the
25-trade / 15-buyer gates touch 28 of the 130 mints that print
25+ SOL peak reserve (35 of those 130 graduate). The entries
above the cutoff run far more fills over more mints than e3's
2,633 fills / 107 mints, so e5 works breadth and compounding
speed, not position size.

## What shipped

Inside e3's four-lane engine (momentum pullback, seed/breadth,
guardrail round trips, equity-gated sniper; entry-flow
conviction sizing; mark-latched cost targets capped at 0.6x
real reserve; bank rungs and skim):

- entry gates 15 trades / 10 buyers instead of 25/15 on
  momentum, breadth, and guardrail lanes;
- breadth decayed-flow gate 1 -> 2.5 SOL;
- time stop 350 -> 800 slots;
- guardrail promotion to the seed ladder at 1.3x mark instead
  of 1.5x;
- candidates inside a lane band ranked by decayed flow and
  reserve instead of first-traded order.

| Entry | Roll med | Roll q3 | Pass | Dev mean | Dev worst | Ex-top3 | Fills/mints |
|---|---|---|---|---|---|---|---|
| e3 (board rank 12) | +2.86 | +4.85 | 11/13 | +85.06 (4-key) | +82.78 | +42.14 | 2,633 / 107 |
| **e5 shipped** | **+2.80** | **+10.49** | **12/13** | **+85.53 (8-key)** | **+81.95** | **+45.85** | **2,640 / 109** |

Across rolling keys 11/22/33/44 e5 passes 12/11/12/12 with
medians 2.80/1.66/2.25/2.66 and q3 10.49/4.65/10.11/4.79.
Official-key sim in a fresh process: +82.688 SOL, 2,637
fills, 111 mints, 113 trips, drawdown 0.188, guardrails met;
two runs byte-identical net and fills. The same sim puts e3
at +83.770, while e3's server grade is +85.483, so the sim
runs ~1.7 SOL under the server on this tape and the official
grade-local still has to be run by whoever submits.

A second finalist (e3 gates kept, guardrail promotion 1.25x,
breadth target 12, breadth flow 1.8, guardrail bank 1.08x)
scored dev 4-key +86.58 and official-key sim +84.389, but its
dev 8-key worst key collapses to +55.49 and rolling pass
drops to 12/11/10/10. It was not shipped: the final is a
fresh window, and e5's shape holds across keys.

## Screened and rejected

Each structure below was built and measured on the same
screen. Dev figures are 2-key means unless stated; e3's base
on that screen is +86.21.

- **Pyramid adds** (proven runner, add past the 1.4x
  average-cost cap at a new high, flow 5+): dev 4-key +65.72,
  worst key +55.98. Pullback variant (0.82-0.96 of peak):
  +69.87. Soft variant: +83.95. Buying strength at crowded
  reserves gives the runner's profit back.
- **Idle-cash deployment lane** (equity 25+, reserve 12-65,
  flow 4+, ret200 60%+, capped target, bank 1.3x): +29.76.
  Restricted to equity 55+, cap 6%, bank 1.15x: dev 4-key
  +75.55. Late size into already-proven mints steals the
  sequence the momentum lane needs.
- **Proof-capped breadth** (seed target capped at 2-3% of
  equity until a 1.25-1.35x mark): +59.10. The seed target is
  the compounding engine; capping it delays every runner.
- **Churn** (guardrail target 999, bank 1.03-1.05x, tight
  stop, 30-60 slot time stop): +14.37 to +18.61 over
  310+ mints. Sniper churn from 15 SOL equity: +32.62 over
  424 mints. Fill count alone loses to curve impact and the
  sell haircut.
- **Smart-wallet / creator signals** (causal, no lookahead:
  early buyers who had early-bought a 25+ SOL runner;
  creators whose prior mints never printed 10 SOL reserve,
  1.8% of whom peak at 25+ against 11% for first-time
  creators): conviction boost 1.5x at 4+ smart buyers
  +73.82; breadth gated on smart count +59.46 to +70.02;
  creator-dud skip +86.43, inside noise and negative on
  4-key. The signal is real in aggregate and still loses
  money as a sizing rule on this tape.
- **Bigger compounding tiers** (marks 1.25/1.6/2.5/4, targets
  35/90/180/300% of equity, adds to 2.2x average cost, the
  shape shipped on a sibling sprint): +13.32 in full, +69.09
  for the tiers alone. Add cap 1.8-2.2x alone: +58.61 to
  +68.97.
- **Momentum override / lane-exit cooldown removal** (probe
  promoted on the momentum signal; probe exits do not start
  the reentry cooldown): no dev change, rolling q3
  10.49 -> 8.03 on the shipped shape. Off by default.
- **Random parameter search**, 260 draws around e3: best
  dev key-11 +79.41 against e3's +85.81 on that key. The
  shipped point is a local optimum on this tape; single
  changes mostly lose 15-30 SOL by breaking the runner
  sequence, which is why the shipped change is the one
  combination that held across keys and windows.

The rejected structures' code ships in `strategy.ts` switched
off by parameter (`pyramidMult: 0`, `deployLane: 0`,
`proofCapFrac: 0`, `smartBoost: 1`, `creatorSkipDud: 0`,
`momOverride: 0`), so every rejection above reproduces from
the shipped defaults by flipping one number.
