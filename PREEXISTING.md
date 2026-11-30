# Pre-existing code (declared)

LawChip was started on 30 Nov 2026 during X Layer TapeOut Accelerate. It reuses, with changes, code we wrote earlier in the same hackathon for our previous entry **Hardwired** (github.com/noegng/hardwired, commit recorded in `.hardwired-commit`):

- `circuits/lawchip/netlist.py`, `sim.py`, `chain.py`, `arith.py` (first part): optimising NAND/LATCH builder, TAP-02 encoder, reference simulator. New in LawChip: `mul_const`, `mux_word`, `ge_words` and everything in `law.py`, `rideco.py`, `minwage.py`.
- `circuits/vendor/tap02/`: the official TAP-02 reference implementation and test vectors, copied unchanged from `TapeOutProtocol/TAPs`.
- `contracts/lib/forge-std`: Foundry standard library.
- `deweb/publish.py`: DeWEB publisher, adapted.

Everything else (the rule format, the law circuit, the platform formulas, the exhaustive prover, `RuleBook`, the web app) was written for LawChip.
