#!/bin/sh
# All LawChip tests. Fork tests need network access to https://rpc.xlayer.tech (read-only, fake balances).
set -e
cd "$(dirname "$0")/.."
echo "== circuits (Python)"; (cd circuits && python3 -m unittest discover -s tests -t . 2>&1 | tail -3)
echo "== build"; python3 circuits/build.py >/dev/null && echo "build/circuits.json ok"
echo "== engine (JS)"; node web/test/engine.test.mjs
echo "== web build"; python3 web/build.py | tail -1
echo "== contracts (Foundry, X Layer fork)"; (cd contracts && FORK_RPC=${FORK_RPC:-https://rpc.xlayer.tech/} forge test 2>&1 | grep -E "Suite result|FAIL" )
