#!/bin/bash
# two-pass EBU R128 normalisation: loudnorm2.sh in.wav out.wav LUFS [TP]
in=$1; out=$2; I=${3:--16}; TP=${4:--1.5}
m=$(ffmpeg -nostats -i "$in" -af loudnorm=I=$I:TP=$TP:LRA=14:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g() { echo "$m" | python3 -c "import sys,json;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -y -loglevel error -i "$in" -af "loudnorm=I=$I:TP=$TP:LRA=14:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true" -ar 48000 "$out"
