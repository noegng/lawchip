# LawChip 律芯 — the law, etched into a chip

**The law caps what a ride-hailing app may take from each trip. LawChip etches that rule into a TapeOut circuit on X Layer, so a driver can check any trip in seconds — and anyone can prove that a platform's pay formula obeys the law on every possible trip.**

Built for **X Layer TapeOut Accelerate** (Nov–Dec 2026). Demo data only: the platform "RideCo" is fictional. Not legal advice.

---

## The problem
- **Indonesia:** Presidential Regulation 27/2026 caps the app's take at **8 %** of a two-wheel ride fare, applied from **1 July 2026**. Fares must also stay inside the per-km band of each zone (decree KP 564/2022). Before the cap, drivers reported deductions of up to 50 %. In July 2026 a drivers' union said the real cut was **still above 20 %** because of extra fees, and a minister announced he would check the platforms.
- **India (Karnataka Act 2025), China (algorithm-rule rights, minimum-earnings guidelines), Singapore, Malaysia, the EU (Directive 2024/2831):** the same movement everywhere, toward pay rules that workers can see and check.
- **What nobody has:** a way to check *one trip*, or a whole pay formula, against the rule — without trusting the platform, and without handing your data to anyone.

## What LawChip does
| Screen | Who | What happens |
|---|---|---|
| **Cek Potongan** ("check the cut") | driver | Enters fare, passenger total, payout, distance and zone. The law circuit decides each clause (cut ≤ 8 %, fare inside the zone band, valid zone). The numbers stay in the page; optionally the **X Layer processor confirms the same answer, bit for bit**. |
| **Cross receipts** | passenger + driver | The passenger signs their half (fare, total, zone, distance) and sends a link; the data travels in the URL fragment, never sent to a server. The driver adds the payout and signs too: **a report signed by two parties with opposite interests**. |
| **Prove a formula** | association, regulator, platform | A platform's pay formula is itself a TapeOut circuit. LawChip composes **law ∘ formula** and runs **all 524,288 possible trips** through it in the browser (bit-sliced, ~0.2 s). RideCo v1 hides an extra cut on long evening trips: **59,712 illegal trips found**, the first one confirmed by the X Layer processor. RideCo v2: **compliant on all 393,216 valid trips**. |
| **Association** | drivers' association | Imports reports, re-checks both signatures and the verdict against the rule in force on the trip date, and aggregates violations and the excess taken. A tampered report is rejected. |
| **Under the hood** | everyone | Circuits, the law file, and a **stateful rule** (earnings ≥ minimum wage over a week, kept in latches) replayed step by step. |

Interface in **English and Chinese (中文)**; the receipt uses Indonesian terms.

## Why TapeOut, and not a web form or a Solidity contract
- **The rule is a frozen, versioned object.** Each law version is a circuit NFT. `RuleBook` is append-only and gives the version **in force on the trip's date**. A new decree means a new version; the old trips keep their old rule.
- **Anyone checks it for free and in private.** `eval` / `step` are read-only. The page evaluates the same netlist locally, and asks the processor only if you want a confirmation.
- **A netlist can be checked exhaustively.** Composing two pure NAND circuits and sweeping every input is natural for a netlist, and very hard for arbitrary EVM bytecode. That is what makes "this formula is legal on *every* trip" a provable statement.
- **Safe to plug in a stranger's logic.** A circuit cannot call another contract or write state (TapeOut white paper), so an association can load any platform's formula without risk.
- **The site lives on chain.** The page is served from the law circuit's own DeWEB container.

## TapeOut building blocks used
- **Our own processor "LawChip"** created with the factory's `createCPU` (transistor price 0; factory fees are paid in BEM).
- **4 circuits** (NAND + LATCH, TAP-02):

  | Circuit | Gates | Latches | In → out | Role |
  |---|---|---|---|---|
  | `ID-2W-CUT` v1 | 2,017 | 0 | 53 → 5 | the law: cut ≤ 8 %, per-km floor and ceiling per zone, minimum fares, valid zone |
  | `RIDECO-V1` | 2,237 | 0 | 19 → 42 | fictional platform formula, with a hidden extra cut |
  | `RIDECO-V2` | 1,910 | 0 | 19 → 42 | fictional platform formula, compliant |
  | `MINWAGE-DEMO` | 859 | 34 | 23 → 2 | stateful rule: weekly earnings ≥ minimum wage × active time (example wage) |
- **`eval` and `step`** in read-only calls (confirmation, replay).
- **`RuleBook`** (Solidity): append-only versions of a law, `ruleAt(date)`, netlist hash checked against the processor, and self-declared formulas.
- **DeWEB + TapeKit:** the page, one self-contained file served from the law circuit's container.

## How the law becomes a circuit
A plain-text rule file (`circuits/laws/id-2w-cut-v1.law`) is compiled to a netlist. Everything is in integers:
- **R1** `25·G ≥ 23·T` (92/100 = 23/25), with amounts in Rp 100.
- **R2** `20·T ≥ D·rmin(Z)/50` and `T ≥ min_low(Z)`.
- **R3** `20·T ≤ D·rmax(Z)/50` or `T ≤ min_high(Z)`.
- **R4** `Z ≠ 0`.

Rounding always goes in the platform's favour, so a red cross is never a rounding artefact. The same file feeds a **Python reference**, and the circuit equals it on every boundary and 204,800 random inputs.

## Verified
| Check | Result |
|---|---|
| Law circuit vs Python reference | all boundaries (exactly 92 %, exactly on the per-km band) + 204,800 random inputs |
| RideCo v1/v2 vs reference; exhaustive proof | v2: 0 violations on 393,216 valid trips; v1: 59,712, all long evening trips |
| JS engine (browser) vs Python | identical counts; 524,288 trips in ~200 ms |
| Stateful rule | 300 random weeks equal the reference; reset after each week |
| On the **real processor** (X Layer fork) | 107 `eval`/`step` calls equal the reference |
| `RuleBook` (Foundry, X Layer fork) | 8/8: append-only, version by date, hash check, publisher only, open declarations |
| Our simulator vs **official TAP-02 vectors** | 7/7 |

Run everything: `scripts/test.sh`.

## Deployments
| Network | Status |
|---|---|
| X Layer fork (local) | full deployment rehearsed: processor, 4 circuits, RuleBook, rule v1, 2 formulas, DeWEB `1.2.<n>.tape` |
| X Layer mainnet | **to be deployed by the author**. Plan, read on chain: ~0.088 OKB (of which 0.08 is the DeWEB container) + 0.12 BEM. Addresses will be listed here. |

## Honest limits
- **The circuit checks the rule, not the numbers.** The numbers are vouched for by the people who sign them; the passenger and driver signatures are what make a report strong.
- **The rule figures come from press reports** of Perpres 27/2026 and KP 564/2022. The official texts must be checked, and whether the 8 % applies to passenger-side fees is contested. That clause (R5) is left to a later version, which is exactly what versioning is for.
- **A processor confirmation is an `eth_call`**, which shows the trip numbers to the RPC node. The page only asks the processor when you press "Confirm on X Layer".
- **TapeOut processors are beacon proxies, and the factory is not sealed yet** (TAP-02, Security).
- **Reports are signed files for now.** Sending them over TapeRelay (gasless messaging) needs secp256k1, EIP-712 and sealed boxes in the browser; it is the next step.
- **RideCo is fictional.** No real platform, logo or data is used.

## Run locally
```
scripts/test.sh                                   # all tests (fork tests read https://rpc.xlayer.tech)
python3 circuits/build.py && python3 web/build.py # offline page -> web/dist/offline/index.html
anvil --fork-url https://rpc.xlayer.tech --port 8547 &
RPC=http://127.0.0.1:8547 python3 deploy/deploy.py --network fork
python3 web/build.py --deployment fork            # page wired to the fork
python3 deploy/deploy.py --network mainnet --plan --rpc https://rpc.xlayer.tech/   # read-only cost plan
```

## Repository
`circuits/` rule files, compiler, references, prover, tests · `contracts/` RuleBook + fork tests · `web/` engine, app, build · `deploy/` end-to-end deploy · `deweb/` publisher · `PREEXISTING.md` code reused from our earlier entry (Hardwired).
