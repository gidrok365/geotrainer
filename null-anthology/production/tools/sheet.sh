#!/bin/bash
# usage: tools/sheet.sh out.png frame1 frame2 ...   (contact sheet, 2 columns, 0.5 scale)
cd "$(dirname "$0")/.."; OUT=$1; shift; D=$(mktemp -d)
for f in "$@"; do npx remotion still src/index.ts Episode $D/f_$f.png --frame=$f --scale=0.5 2>&1 | grep -iE "error|Uncaught" | head -2; done
python3 - "$OUT" "$D" "$@" <<'PY'
import sys
from PIL import Image
out,d,*fr=sys.argv[1:]
ims=[Image.open(f'{d}/f_{f}.png').crop((0,60,960,480)) for f in fr]
w,h=ims[0].size; rows=(len(ims)+1)//2; sh=Image.new('RGB',(w*2,h*rows))
for i,im in enumerate(ims): sh.paste(im,((i%2)*w,(i//2)*h))
sh.save(out)
PY
