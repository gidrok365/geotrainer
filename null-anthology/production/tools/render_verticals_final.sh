#!/bin/bash
set -e; cd "$(dirname "$0")/.."; OUT=../output/vertical
for v in V1-notes-door V2-ticket-zero V3-plaque-edit V4-delay-funeral V5-prodigy-correction V6-look-at-their-eyes; do
  npx remotion render src/index.ts $v out/launch/$v.mp4 --crf=18 --log=error 2>&1 | tail -1
done
echo VERT_DONE
