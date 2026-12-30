#!/bin/sh
# Sosumi's public test of documentation servers, with this one in Sosumi's place: 41 Swift tasks, three times with each
# Claude model of its results table (https://github.com/nshipster/sosumi.ai/tree/main/evals/swift-api). About $10 in all.
# Needs Xcode with this year's SDKs and a built server. The results stand in <folder>/evals/swift-api/runs.
#   ANTHROPIC_API_KEY=… sh scripts/sosumi-eval.sh <new folder> [more options for its runner, such as --provider mock]
set -eu
root=$(cd "$(dirname "$0")/.." && pwd)
folder=$1; shift
port=8791

git clone --quiet https://github.com/nshipster/sosumi.ai "$folder"
cd "$folder" && git checkout --quiet eba94361de7e74e9bb7757224a32c627cd17d741 && cd evals/swift-api
# The cases name the year's first SDK, this Mac has a later one
sed -i '' "s/macosx27\.0/macosx$(xcrun --sdk macosx --show-sdk-version)/" cases/*/meta.json
npm ci --no-audit --no-fund --silent

DO_NOT_TRACK=1 npx -y supergateway --stdio "node '$root/dist/index.js'" --outputTransport streamableHttp --stateful --port "$port" --logLevel none &
trap 'kill %1' EXIT
until curl --silent --output /dev/null "http://localhost:$port/mcp"; do sleep 1; done

# One attempt at a time: each is a session with a server of its own, and Apple's search takes no two at once
for model in claude-haiku-5-5 claude-sonnet-5-5 claude-opus-5-5; do
  npm run --silent eval -- --model "$model" --condition sosumi --reps 3 --concurrency 1 --timeout-s 600 \
    --sosumi-url "http://localhost:$port" --max-usd-anthropic 15 "$@"
done
