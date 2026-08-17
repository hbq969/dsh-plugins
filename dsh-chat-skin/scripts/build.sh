#!/usr/bin/env bash
# dsh-chat-skin build: the plugin ships plain JS, so "building" is copying the
# maintained sources from src/ to lib/ (the artifacts the profile resolves).
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p lib
cp src/index.js lib/index.js
cp src/client.js lib/client.js
echo "built lib/index.js + lib/client.js"