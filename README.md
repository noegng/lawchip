# LawChip · Check a driver’s commission

A Jakarta motorbike fare is Rp32,000. The driver reports receiving Rp25,600. The difference is Rp6,400. At the encoded 8% cap the allowance is Rp2,560, leaving **Rp3,840 to review**. This receipt is fictional.

Drivers’ associations are our first users. A member can check a statement locally and request the passenger’s signature on the fare. An association imports signed reports and sees separate amounts for corroborated fares and driver-only declarations. Signatures establish control of keys. Identity, payment and the classification of fees require independent evidence.

**Try it live:** [1-2-489.tapekit.org](https://1-2-489.tapekit.org/), served from the law circuit’s DeWEB container on X Layer. English, Bahasa Indonesia and Chinese are available. Mirror without the X Layer button: [GitHub Pages](https://noegng.github.io/lawchip/web/dist/offline/).

**Watch the 2-minute demo:** [youtu.be/cHrSEXBzA18](https://youtu.be/cHrSEXBzA18)

**Building in public** on [@lawchiptape](https://x.com/lawchiptape): [auditing every input of a pay formula](https://x.com/LawChipTape/status/2129575470291472389) · [the 8% rule as 2,017 logic gates](https://x.com/LawChipTape/status/2129575622104248431) · [the 2-minute demo video](https://x.com/LawChipTape/status/2129642913512481077)

## One-minute walkthrough

1. Check the Rp3,840 difference. The calculation stays local until you request a read-only comparison with the X Layer processor, which receives the trip numbers.
2. Run the two fictional RideCo formulas. Version 1 introduces an extra cut after 20 km in the evening. **59,712 of 393,216 supported input combinations** exceed the cap. Open the first example and compare it with X Layer. Version 2 has zero breaches in that domain.
3. Request a passenger signature, add the driver signature and download the report. Try the two-device flow from an HTTPS host.
4. Import the report twice. The second import adds nothing to the total. The sample dataset also contains an altered report. Review the amount and evidence status for each row.

## The rule and its limits

The transport ministry describes an 8% platform fee cap effective July 1, 2026. The screen compares the reported driver payout with 92% of the reported trip fare. Passenger-side fees, tips, subsidies and unrelated deductions require separate reconciliation. Only amounts representable in whole Rp100 units are accepted. [Ministry announcement](https://www.kemenhub.go.id/post/read/pemerintah-terbitkan-perpres-no.-27-tahun-2026%2C-menhub-dudy--berikan-kepastian-hukum-pengemudi-ojek-online)

The immutable v1 circuit has five outputs. This release uses the commission output alone for the receipt, association flags and formula audit. The historical fare outputs embed KP 564/2022, revoked by KP 667/2022 and subsequently amended by KP 1001/2022. For a 4 km Zone II fare of Rp11,000 and payout of Rp10,200, the old floor flags the fare while the commission check passes. The regression test preserves that distinction. [Ministry tariff record](https://hubud.kemenhub.go.id/regulasi/cari/11025)

## What TapeOut contributes

The same published gates run in the browser and on processor **#489** on X Layer. The exhaustive audit composes the platform formula with the commission output. Its 19 input bits encode 524,288 combinations. Zone zero is excluded. Payment and promo bits repeat equivalent cases. The result characterizes the published formula, with no assertion about what a production platform actually paid.

| Mainnet record | Address or ID |
|---|---|
| Processor | 0xc29d42b1fc443491ab4f8c7006c8552ac767b2a8 |
| Circuits | #1 historical rule, #2 and #3 RideCo formulas, #4 weekly earnings example with latches |
| RuleBook | 0xb3c4f1e614f54bee691b969a0ac9682f33c184a6 |
| December 5 DeWEB container | 0xA3CDED1Bc0C225aaCe21842274eF0523D59E38dA |

RuleBook records append-only versions and selects a rule by effective date. The deployed record contains one rule version. The current client supports v1 and withholds chain confirmation for an unknown version. The [deployment record](deployments/mainnet.json) and [original publication manifest](deployments/deweb-mainnet.json) document that release.

## Why associations are the first users

Garda Indonesia publicly invited drivers to send screenshots, transaction breakdowns and supporting documents through a complaints channel. This establishes an existing intake process where a reviewer must compare amounts from individual trips. LawChip adds a repeatable calculation and a signed report that a member can attach to that process. We have no affiliation with Garda. [detikOto reporting on Garda’s call for evidence](https://oto.detik.com/berita/d-8483934/asosiasi-ojol-desak-gojek-grab-patuhi-aturan-komisi-8)

SPAI publicly disputed how deductions were classified after the 8% cap took effect. That is why the demo distinguishes the trip fare from the passenger’s total and treats a difference as a case for review. These are attributed complaints. Neither their prevalence nor whether a particular platform exceeded the cap can be inferred from them. [Bisnis Indonesia on the disputed deductions](https://ekonomi.bisnis.com/read/20260701/98/1984750/serikat-pekerja-kritisi-komisi-ojol-8-masih-ada-potongan-aplikasi-dan-asuransi)

## Adoption and revenue hypothesis

Drivers check and share reports free. Our proposed buyer is an association that repeatedly reconciles member statements before raising a case. The paid service would organize recurring case review and export evidence for follow-up. The prototype offers local review. There are no documented pilot users, purchases or field results. The first pilot should measure whether a member identifies the correct receipt fields and whether the reviewer can decide which report to follow up without help.

## Reproduce

Run `scripts/test.sh` with Python 3, Node, Foundry and read access to an X Layer RPC. To rebuild the chain-connected page, run `python3 circuits/build.py` and `python3 web/build.py --deployment mainnet`. To serve it locally, run `python3 -m http.server --directory web/dist/mainnet 8080`. [Pre-existing compiler and simulator](PREEXISTING.md)
