#!/bin/bash
cd "$(dirname "$0")/.." || exit 1

before=$(git rev-parse HEAD)
git pull --ff-only || echo "받기 실패, 기존 코드로 실행"

if [ ! -d node_modules ] || ! git diff --quiet "$before" HEAD -- package.json package-lock.json; then
  npm ci
fi

npm start