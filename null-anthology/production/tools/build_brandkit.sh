#!/bin/bash
# Rebuilds the whole NULL_BRAND_KIT from sources (overwrites files in place). usage: tools/build_brandkit.sh [OUTROOT]
set -e; cd "$(dirname "$0")/.."; OUT=${1:-../output}; K=$OUT/NULL_BRAND_KIT; mkdir -p $K
export NODE_PATH=$(npm root -g)
npx esbuild src/brandkit/export_chars.tsx --bundle --platform=node --outfile=out/exp.cjs --log-level=error --loader:.woff2=file --loader:.woff=file && mkdir -p out/svg && node out/exp.cjs out/svg
python3 tools/brand_logos.py brandkit/logos out/svg/null_static.svg >/dev/null; node tools/svg2png.js brandkit/logos
for n in 1_SYMBOL:1_symbol 2_WORDMARK:2_wordmark 3_WITH_NULL_CHARACTER:3_with_NULL_character; do d=${n%%:*}; f=${n##*:}; mkdir -p $K/LOGOS/$d/SVG $K/LOGOS/$d/PNG; cp brandkit/logos/NULL_logo_${f}_*.svg $K/LOGOS/$d/SVG/; cp brandkit/logos/NULL_logo_${f}_*.png $K/LOGOS/$d/PNG/; done
npx esbuild tools/list_assets.tsx --bundle --platform=node --outfile=out/la.cjs --log-level=error --loader:.woff2=file --loader:.json=json && node out/la.cjs
node tools/render_brandkit.mjs $K 2>&1 | grep -v "^ok\|react-dom\|BROWSER" | tail -2
mkdir -p $K/YOUTUBE_AVATARS $K/BRAND_GUIDELINES; cp brandkit/logos/NULL_youtube_watermark_150.png $K/YOUTUBE_AVATARS/youtube_watermark_150x150_transparent.png; cp brandkit/logos/NULL_youtube_watermark_150.svg $K/YOUTUBE_AVATARS/
cp ../designs/character_model_sheet_preview.png $K/BRAND_GUIDELINES/character_model_sheet_ref.png
python3 tools/brand_contact.py $K $K/BRAND_GUIDELINES/contact_sheets >/dev/null
python3 tools/brandbook.py $K && node tools/brandbook_pdf.js $K/BRAND_GUIDELINES
echo KIT_BUILT
