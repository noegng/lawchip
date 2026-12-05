# LawChip 律芯 — the law, etched into a chip

![LawChip: the law, etched into a chip](docs/hero.png)

**In Indonesia, a ride-hailing app may keep at most 8 % of a motorbike fare. Drivers say apps still take 20 %. LawChip turns that rule into a TapeOut circuit on X Layer, so anyone can check it: one trip at a time, or every trip a platform could ever charge.**

**Live on X Layer mainnet:** [1-2-489.tapekit.org](https://1-2-489.tapekit.org/) (the page is served from the law circuit's own DeWEB container; *Confirm on X Layer* asks the real processor). Offline copy: [noegng.github.io/lawchip](https://noegng.github.io/lawchip/web/dist/offline/).

Built for **X Layer TapeOut Accelerate** (Nov–Dec 2026). Interface in English and 中文. Demo data only: the platform "RideCo" is fictional. Not legal advice.

---

## The problem in 30 seconds
- **The rule exists.** Presidential Regulation 27/2026 caps the app's cut at **8 %** of a two-wheel fare from **1 July 2026** ([MetroTV](https://www.metrotvnews.com/read/bw6CA6Z1-perpres-ojol-terbit-biaya-platform-maksimal-8), [Hukumonline](https://www.hukumonline.com/berita/a/aturan-potongan-komisi-8-persen-untuk-ojol--gojek-dan-grab-bakal-berlakukan-1-juli-2026-lt6a3b7b353ff0e/?page=all)). Fares must also stay inside the per-km band of each zone (decree KP 564/2022).
- **Nobody can check it.** In July 2026 a drivers' union said the real cut was **still above 20 %**, and the minister said he would check the platforms ([detik](https://finance.detik.com/berita-ekonomi-bisnis/d-8565706/potongan-ojol-masih-20-menteri-umkm-akan-cek-aplikator)). Drivers' associations are pressing the apps to respect the 8 % ([detik](https://oto.detik.com/berita/d-8483934/asosiasi-ojol-desak-gojek-grab-patuhi-aturan-komisi-8)). A driver only has a receipt, and the platform's pay formula is a black box.
- **What it costs a driver.** At 20 % instead of 8 %, a driver loses 12 % of every fare: **Rp 3,840 on a Rp 32,000 Jakarta trip**, every trip, with no way to prove it.
- **It is not only Indonesia.** India (Karnataka, 2025), China (rules for delivery riders' pay and algorithms), Singapore, Malaysia and the EU (Directive 2024/2831) are all moving toward pay rules that workers can see and check.

## Who it is for, and who pays
| Who | What they get | Price |
|---|---|---|
| **Motorbike-taxi (ojol) drivers** in Indonesia | check one trip in seconds, in the browser, with no wallet and no crypto | free |
| **Drivers' associations** | reports signed by the passenger and the driver, re-checked automatically, with the total taken above the law: evidence for a complaint | dashboard (planned) |
| **Regulators** | check the cap without asking for a platform's internal data | dashboard (planned) |
| **Platforms acting in good faith** | publish their pay formula as a circuit and show it is legal on every possible trip, cheaper than an audit | paid compliance badge (planned) |

We reach drivers through their associations: one association speaks for thousands of drivers. Indonesia comes first because the law is new and contested; the same chip takes other jurisdictions as new rule files.

## Early feedback
> Collected during the hackathon (3–7 Dec 2026). Only real, attributable feedback goes here; empty slots stay empty.

| Who (role, place) | What they tried | What they said | Date |
|---|---|---|---|
| _slot: a driver or a drivers' association, Indonesia_ | | | |
| _slot: a platform-work researcher_ | | | |
| _slot: a TapeOut community member_ | | | |

Building in public on X: [@lawchiptape](https://x.com/lawchiptape). _Links to the posts will be listed here._

## The demo: 5 steps, 1 minute
The site is one page that you scroll through. Each step has one button.

| # | Step | What you see |
|---|---|---|
| 1 | **One trip, one verdict** | A Jakarta trip: fare Rp 32.000, driver paid Rp 25.600. The law chip says **Rp 3.840 taken above the legal limit** (20 % kept, 8 % allowed). **Confirm on X Layer** asks the on-chain processor, which returns the same verdict, bit for bit. You can also try your own numbers. |
| 2 | **The passenger confirms** | The driver sends a link. The page shows the passenger's phone: they check the fare and sign. Then it shows the driver's phone: they add the amount received and sign. That gives **a report signed by two people with opposite interests**, and neither of them is the platform. |
| 3 | **The association sees every case** | It receives 24 reports from members and re-checks both signatures and each verdict with the same chip. It adds up how much was taken above the law. **A report changed after signing is rejected.** Real report files can be imported. |
| 4 | **Audit the platform's formula** | The platform's pay formula is a circuit too. LawChip runs **all 524,288 possible trips** through *formula → law* in the browser, in about 0.2 s. **RideCo v1: 59,712 illegal trips** (a hidden extra cut on long evening trips), confirmed on X Layer. **RideCo v2: legal on every trip.** |
| 5 | **How it works** | The 2,017 gates of the law chip, lit up for the trip in step 1. Also the rule file and a **rule with memory**: a week's earnings against the minimum wage, kept in latches and replayed step by step. |

## For the judges: criteria at a glance
| Criterion | Where to look | Evidence |
|---|---|---|
| User value and commercial potential | [Who it is for, and who pays](#who-it-is-for-and-who-pays), [Early feedback](#early-feedback) | a sourced local need (Perpres 27/2026, drivers report 20 %); four user groups; revenue from platforms and associations, free for drivers |
| Innovation (circuit design, product, new uses of TapeOut) | [Why a TapeOut circuit](#why-a-tapeout-circuit-and-not-a-web-form-or-a-solidity-contract), [How a law becomes a circuit](#how-a-law-becomes-a-circuit) | a law as a versioned circuit; a platform formula proven legal on **all 524,288 trips**; a rule with memory in latches |
| Ecosystem integration | [What is on chain](#what-is-on-chain) | our own processor via the factory, 4 circuits, `RuleBook`, DeWEB + TapeKit (the site lives in the law circuit's container) |
| Maturity and UX | [The demo](#the-demo-5-steps-1-minute), [Verified](#verified) | one page, one button per step, English and 中文, no wallet needed; full deployment rehearsed on an X Layer fork |
| Video (≤ 3 min) | _link added after recording_ | problem, demo, users and business model, use of TapeOut |

## Why a TapeOut circuit, and not a web form or a Solidity contract
- **A law is a frozen, versioned object.** Each version of the rule is a circuit NFT. `RuleBook` is append-only and returns the version **in force on the trip's date**. A new decree is a new version; old trips keep their old rule.
- **Checking is free and private.** `eval` and `step` are read-only. The page runs the same netlist locally, and only calls the processor when you press *Confirm on X Layer*.
- **A netlist can be checked on every input.** Chaining two NAND circuits and sweeping all their inputs is natural for a netlist, and very hard for arbitrary EVM bytecode. That is what makes "this formula is legal on *every* trip" something you can prove.
- **Running someone else's logic is safe.** A circuit cannot call another contract or write state (TapeOut white paper), so an association can load any platform's formula without risk.
- **The site lives on chain.** The page is served from the law circuit's own DeWEB container.

## What is on chain
- **Our own processor, "LawChip"**, created with the factory's `createCPU`. The transistor price is 0; factory fees are paid in BEM.
- **4 circuits** (NAND + LATCH, TAP-02):

  | Circuit | Gates | Latches | In → out | Role |
  |---|---|---|---|---|
  | `ID-2W-CUT` v1 | 2,017 | 0 | 53 → 5 | the law: cut ≤ 8 %, per-km floor and ceiling per zone, minimum fares, valid zone |
  | `RIDECO-V1` | 2,237 | 0 | 19 → 42 | fictional platform formula, with a hidden extra cut |
  | `RIDECO-V2` | 1,910 | 0 | 19 → 42 | fictional platform formula, compliant |
  | `MINWAGE-DEMO` | 859 | 34 | 23 → 2 | rule with memory: weekly earnings ≥ minimum wage × active time (example wage) |
- **`RuleBook`** (Solidity): append-only versions of a law, `ruleAt(date)`, the netlist hash checked against the processor, and formulas that platforms declare themselves.
- **DeWEB + TapeKit:** the whole site is one self-contained file served from the law circuit's container.

## How a law becomes a circuit
A short text file (`circuits/laws/id-2w-cut-v1.law`) is compiled to a netlist. Everything is in whole numbers (amounts in Rp 100, distances in 0.1 km):

| Clause | Meaning | In the circuit |
|---|---|---|
| R1 | the app keeps at most 8 % | `25·G ≥ 23·T` |
| R2 | the fare is not below the zone floor | `20·T ≥ D·rmin(Z)/50` and `T ≥ min_low(Z)` |
| R3 | the fare is not above the zone ceiling | `20·T ≤ D·rmax(Z)/50` or `T ≤ min_high(Z)` |
| R4 | the zone is valid | `Z ≠ 0` |

Rounding always favours the platform, so a red cross is never a rounding artefact. The same file feeds a Python reference, and the circuit matches it on every boundary case and on 204,800 random inputs.

## Verified
| Check | Result |
|---|---|
| Law circuit vs Python reference | all boundaries (exactly 92 %, exactly on the per-km band) + 204,800 random inputs |
| Formula proof | RideCo v2: 0 violations on 393,216 valid trips; RideCo v1: 59,712, all long evening trips |
| Browser engine vs Python | identical counts; 524,288 trips in about 200 ms |
| Rule with memory | 300 random weeks match the reference; resets after each week |
| On the **real processor** (X Layer fork) | 107 `eval`/`step` calls match the reference |
| `RuleBook` (Foundry, X Layer fork) | 8/8: append-only, version by date, hash check, publisher only, open declarations |
| Our simulator vs **official TAP-02 vectors** | 7/7 |

Run everything: `scripts/test.sh`.

## Deployments
| Network | Status |
|---|---|
| X Layer fork (local) | full deployment rehearsed: processor, 4 circuits, RuleBook, rule v1, 2 formulas, DeWEB site |
| X Layer mainnet (5 Dec 2026) | **live.** Site [`1.2.489.tape`](https://1-2-489.tapekit.org/) · processor **#489** [`0xc29d…b2a8`](https://www.oklink.com/x-layer/address/0xc29d42b1fc443491ab4f8c7006c8552ac767b2a8) · circuits **#1** law `ID-2W-CUT` v1, **#2** RideCo v1, **#3** RideCo v2, **#4** minimum wage · RuleBook [`0xb3c4…a6`](https://www.oklink.com/x-layer/address/0xb3c4f1e614f54bee691b969a0ac9682f33c184a6) (rule v1 + 2 declared formulas) · DeWEB container [`0xA3CD…38dA`](https://www.oklink.com/x-layer/address/0xA3CDED1Bc0C225aaCe21842274eF0523D59E38dA) (page 222,785 B, SHA-256 `f5f5a9a9…2466`, 10 chunks). 107 on-chain evaluations equal the Python reference. Real cost: about 0.087 OKB + 0.12 BEM. Full record: `deployments/mainnet.json`. |

## Honest limits
- **The chip checks the rule, not the numbers.** People vouch for the numbers with their signatures; that is why the passenger's signature matters.
- **The rule figures come from press reports** of Perpres 27/2026 and KP 564/2022 and must be checked against the official texts. Whether the 8 % also covers passenger-side fees is disputed; that clause is left to a later version, which is what versioning is for.
- **"Confirm on X Layer" is an `eth_call`,** so the X Layer node sees the trip numbers. Without the button, nothing leaves the page.
- **Reports are signed files for now.** Sending them over TapeRelay (gasless messages) is the next step.
- **TapeOut processors are upgradeable proxies** until the factory is sealed (TAP-02, Security).
- **RideCo is fictional.** No real platform, logo or data is used.

## Run it locally
```
scripts/test.sh                                   # all tests (fork tests read https://rpc.xlayer.tech)
python3 circuits/build.py && python3 web/build.py # offline page -> web/dist/offline/index.html
anvil --fork-url https://rpc.xlayer.tech --port 8547 &
RPC=http://127.0.0.1:8547 python3 deploy/deploy.py --network fork
python3 web/build.py --deployment fork            # page wired to the fork -> web/dist/fork/index.html
python3 deploy/deploy.py --network mainnet --plan --rpc https://rpc.xlayer.tech/   # read-only cost plan
```

## Repository
| Folder | Contents |
|---|---|
| `circuits/` | rule files, compiler, Python references, prover, tests |
| `contracts/` | `RuleBook` and fork tests (Foundry) |
| `web/` | browser engine, the page, build script |
| `deploy/` | end-to-end deployment (fork and mainnet) |
| `deweb/` | publisher for the on-chain site |
| `docs/` | images for this README |

`PREEXISTING.md` lists the code reused from our earlier TapeOut entry (Hardwired).
