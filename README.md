# LawChip · Check a ride commission and audit a pay formula

LawChip helps drivers’ associations review disputed commissions. A driver can check one receipt. An association can test every supported input of a published pay formula against the same rule.

- **One receipt.** On a fictional Jakarta motorcycle trip, the fare is Rp32,000 and the driver reports receiving Rp25,600. The gap is Rp6,400. The encoded 8% cap allows Rp2,560, leaving **Rp3,840 to review**.
- **One formula.** Fictional RideCo v1 exceeds the cap on **59,712 of 393,216 supported input combinations**. RideCo v2 has **zero breaches** across the same inputs. Anyone can check a counterexample against the published circuit on X Layer.

[Open the live demo](https://1-2-489.tapekit.org/) · [Watch the 2-minute video](https://youtu.be/cHrSEXBzA18) · [Open the browser-only mirror](https://noegng.github.io/lawchip/web/dist/offline/)

## Try the audit

1. **Check the example receipt.** Compare the reported payout with the minimum payout under the encoded rule. The calculation runs locally. Requesting X Layer confirmation sends the trip numbers to the processor for a read-only comparison.
2. **Find a counterexample.** Run the RideCo v1 audit and open the first flagged trip. The formula takes an extra cut on evening trips over 20 km. Confirm that example on X Layer, then run v2 to see how the result changes.

## Review a signed report

1. Request the passenger’s signature on the fare, add the driver’s signature and download the report. Use the HTTPS demo to try signing across two devices.
2. Import the report twice in the association view. The total stays the same on the second import. Load the sample dataset to inspect an altered report and compare passenger-corroborated fares with driver-only declarations.

Signatures establish control of the signing keys. A reviewer still needs independent evidence to verify identities, actual transfers and the classification of fees. The demo supports English, Bahasa Indonesia and Chinese.

## What TapeOut contributes

The same published gates run in the browser and on processor **#489** on X Layer. The exhaustive audit composes the platform formula with the commission output. Its 19 input bits encode 524,288 combinations. Zone zero is excluded. Payment and promo bits repeat equivalent cases. The result characterizes the published formula, with no assertion about what a production platform actually paid.

| Mainnet record | Address or ID |
|---|---|
| Processor | 0xc29d42b1fc443491ab4f8c7006c8552ac767b2a8 |
| Circuits | #1 historical rule, #2 and #3 RideCo formulas, #4 weekly earnings example with latches |
| RuleBook | 0xb3c4f1e614f54bee691b969a0ac9682f33c184a6 |
| December 5 DeWEB container | 0xA3CDED1Bc0C225aaCe21842274eF0523D59E38dA |

RuleBook records append-only versions and selects a rule by effective date. The deployed record contains one rule version. The current client supports v1 and withholds chain confirmation for an unknown version. The [deployment record](deployments/mainnet.json) and [original publication manifest](deployments/deweb-mainnet.json) document that release.

## The rule and its limits

The transport ministry describes an 8% platform fee cap effective July 1, 2026. The screen compares the reported driver payout with 92% of the reported trip fare. Passenger-side fees, tips, subsidies and unrelated deductions require separate reconciliation. Only amounts representable in whole Rp100 units are accepted. [Ministry announcement](https://www.kemenhub.go.id/post/read/pemerintah-terbitkan-perpres-no.-27-tahun-2026%2C-menhub-dudy--berikan-kepastian-hukum-pengemudi-ojek-online)

The immutable v1 circuit has five outputs. This release uses the commission output alone for the receipt, association flags and formula audit. The historical fare outputs embed KP 564/2022, revoked by KP 667/2022 and subsequently amended by KP 1001/2022. For a 4 km Zone II fare of Rp11,000 and payout of Rp10,200, the old floor flags the fare while the commission check passes. The regression test preserves that distinction. [Ministry tariff record](https://hubud.kemenhub.go.id/regulasi/cari/11025)

## Why associations are the first users

Garda Indonesia publicly invited drivers to send screenshots, transaction breakdowns and supporting documents through a complaints channel. This establishes an existing intake process where a reviewer must compare amounts from individual trips. LawChip adds a repeatable calculation and a signed report that a member can attach to that process. We have no affiliation with Garda. [detikOto reporting on Garda’s call for evidence](https://oto.detik.com/berita/d-8483934/asosiasi-ojol-desak-gojek-grab-patuhi-aturan-komisi-8)

SPAI publicly disputed how deductions were classified after the 8% cap took effect. That is why the demo distinguishes the trip fare from the passenger’s total and treats a difference as a case for review. These are attributed complaints. Neither their prevalence nor whether a particular platform exceeded the cap can be inferred from them. [Bisnis Indonesia on the disputed deductions](https://ekonomi.bisnis.com/read/20260701/98/1984750/serikat-pekerja-kritisi-komisi-ojol-8-masih-ada-potongan-aplikasi-dan-asuransi)

## Adoption and revenue hypothesis

Drivers check and share reports free. Our proposed buyer is an association that repeatedly reconciles member statements before raising a case. The paid service would organize recurring case review and export evidence for follow-up. The prototype offers local review. There are no documented pilot users, purchases or field results. The first pilot should measure whether a member identifies the correct receipt fields and whether the reviewer can decide which report to follow up without help.

## Reproduce

Run `scripts/test.sh` with Python 3, Node, Foundry and read access to an X Layer RPC. To rebuild the chain-connected page, run `python3 circuits/build.py` and `python3 web/build.py --deployment mainnet`. To serve it locally, run `python3 -m http.server --directory web/dist/mainnet 8080`. [Pre-existing compiler and simulator](PREEXISTING.md)

**Building in public** on [@lawchiptape](https://x.com/lawchiptape): [auditing every input of a pay formula](https://x.com/LawChipTape/status/2129575470291472389) · [the 8% rule as 2,017 logic gates](https://x.com/LawChipTape/status/2129575622104248431) · [the 2-minute demo video](https://x.com/LawChipTape/status/2129642913512481077)
