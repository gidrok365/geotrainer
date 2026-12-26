"""Transcribe every cut line and compare it with the script (catches clipped or swapped lines)."""
import sys, os, re, difflib, numpy as np
sys.path.insert(0, os.path.dirname(__file__))
src = open('tools/episode.py').read().split('# ---------- script ----------')[0]; exec(src)
from faster_whisper import WhisperModel
m = WhisperModel('small.en', compute_type='int8')
norm = lambda s: ' '.join(re.findall(r'[a-z]+', s.lower().replace("'", '')))
for take, lines in TEXT.items():
    for i, (x, t) in enumerate(zip(CLIPS[take], lines)):
        y = np.interp(np.arange(0, len(x), 3), np.arange(len(x)), x).astype(np.float32)
        got = ' '.join(s.text for s in m.transcribe(y, language='en', beam_size=5)[0])
        r = difflib.SequenceMatcher(None, norm(got), norm(t)).ratio()
        if r < 0.85: print(f'{take}[{i}] {r:.2f} want: {t} | got: {got}')
print('checked', sum(map(len, TEXT.values())))
