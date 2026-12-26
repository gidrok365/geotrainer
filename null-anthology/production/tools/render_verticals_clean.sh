#!/bin/bash
# Verticals must be rendered with --concurrency=1: with parallel tabs some frames lose their blur/light layers (flicker).
set -e; cd "$(dirname "$0")/.."; O=../output/vertical; mkdir -p out/clean
for v in "$@"; do
  npx remotion render src/index.ts $v out/clean/$v.mp4 --concurrency=1 --crf=18 --log=error 2>&1 | tail -1
  ffmpeg -y -loglevel error -i out/clean/$v.mp4 -i out/audio_norm/$v.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart $O/$v.mp4
  echo done $v
done; echo CLEAN_DONE
