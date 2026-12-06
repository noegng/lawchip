#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
(cd circuits && python3 -m unittest discover -s tests -t .)
python3 circuits/build.py
node web/test/engine.test.mjs
python3 web/build.py
(cd contracts && FORK_RPC=${FORK_RPC:-https://rpc.xlayer.tech/} forge test)
