#!/bin/bash
# Renders every launch asset (sequential, 4 cores) and muxes sound. Output goes to ../output (kept out of git).
set -e; cd "$(dirname "$0")/.."; OUT=../output; mkdir -p $OUT/{frames,thumbnails,posters,quotes,brand,vertical,trailer,characters,hooks,animatic} out/launch out/audio
python3 tools/launch_audio.py out/audio
R="npx remotion"
stills() { id=$1; f=$2; dest=$3; $R still src/index.ts $id $dest --frame=$f --scale=${4:-1} 2>&1 | grep -iE "error" || true; }
for n in 1 2 3; do stills Thumb$n 0 $OUT/thumbnails/thumbnail_$n.png; stills Poster$n 0 $OUT/posters/poster_$n.png; done
for n in 1 2 3 4 5; do stills Quote$n 0 $OUT/quotes/quote_$n.png; done
for w in null eva series; do stills Avatar-$w 0 $OUT/brand/avatar_$w.png; done
stills Banner-youtube 0 $OUT/brand/banner_youtube_2560x1440.png; stills Banner-facebook 0 $OUT/brand/banner_facebook_1640x624.png
python3 - <<'PY' > out/frames.txt
import json; t=json.load(open('src/data/timeline.json')); s={x['id']:x['start'] for x in t['shots']}
for i,(sh,off) in enumerate([('02-010',4.5),('03-017',4.0),('04-032',3.0),('06-046',6.0),('06-051',3.5)],1): print(i,int(s[sh]+off*24))
PY
while read i f; do stills Episode $f $OUT/frames/frame_$i.png; done < out/frames.txt
vid() { id=$1; $R render src/index.ts $id out/launch/$id.mp4 --crf=20 2>&1 | tail -1; ffmpeg -y -loglevel error -i out/launch/$id.mp4 -i out/audio/${3:-$id}.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart $2; }
vid IntroNULL $OUT/characters/NULL_character_introduction.mp4
vid IntroEVA $OUT/characters/EVA_character_introduction.mp4
vid Trailer $OUT/trailer/NULL_Ep01_trailer_30s.mp4
for h in HOOK-A-notes-and-door HOOK-B-museum-first HOOK-C-late-wave; do vid $h $OUT/hooks/$h.mp4; done
for v in V1-notes-door V2-ticket-zero V3-plaque-edit V4-delay-funeral V5-prodigy-correction V6-look-at-their-eyes V7-phone-call-life V8-you-brought-you; do vid $v $OUT/vertical/$v.mp4; done
echo LAUNCH_DONE
