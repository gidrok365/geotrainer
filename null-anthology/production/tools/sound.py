"""Recorded-style sound (ElevenLabs takes in voices/el_*) mixed the sitcom way: clean foley, music bed ducked under dialogue."""
import numpy as np, subprocess, wave
SR = 48000; FPS = 30
TRIM = 'silenceremove=start_periods=1:start_threshold=-48dB,areverse,silenceremove=start_periods=1:start_threshold=-48dB,areverse'
def load(path, peak, trim=True, start=0.0, dur=None, fin=0.01, fout=0.08):
    """mono float, leading/trailing silence removed, peak-normalised, faded"""
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(SR)] + (['-af', TRIM] if trim else []) + ['-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(np.float64)
    x = x[int(start * SR):]
    if dur: x = x[:int(dur * SR)]
    x = x / np.abs(x).max() * peak
    a, b = min(len(x), int(fin * SR)), min(len(x), int(fout * SR))
    if a: x[:a] *= np.linspace(0, 1, a)
    if b: x[-b:] *= np.linspace(1, 0, b)
    return x
def put(mix, x, at, g=1.0):
    i = int(at * SR); n = min(len(x), len(mix) - i)
    if n > 0: mix[i:i + n] += x[:n] * g
def bed(mix, music, at, end, spans, rms=0.05, duck=0.5, fin=0.6, fout=0.8):
    """music from `at` to `end`, pulled down smoothly while anybody talks (spans = [(a, b)])"""
    n = int((end - at) * SR); x = np.resize(music, n).copy(); x *= rms / np.sqrt(np.mean(x ** 2))
    g = np.ones(n); t = at + np.arange(n) / SR
    for a, b in spans: g[(t > a - 0.15) & (t < b + 0.2)] = duck
    k = int(0.25 * SR); c = np.cumsum(np.concatenate([np.full(k // 2, g[0]), g, np.full(k - k // 2, g[-1])])); g = (c[k:] - c[:-k]) / k
    x *= g; a, b = int(fin * SR), int(fout * SR); x[:a] *= np.linspace(0, 1, a); x[-b:] *= np.linspace(1, 0, b); put(mix, x, at)
def envelope(env, x, at):
    h = SR // FPS
    for f in range(int(at * FPS), min(len(env), int((at + len(x) / SR) * FPS))):
        seg = x[int((f / FPS - at) * SR):int((f / FPS - at) * SR) + h]
        if len(seg): env[f] = min(1, np.sqrt(np.mean(seg ** 2)) / 0.16)
def save(mix, path):
    raw = path.replace('.wav', '_raw.wav'); peak = np.abs(mix).max()
    with wave.open(raw, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix / max(1, peak) * 32767).astype(np.int16).tobytes())
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', raw, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', str(SR), '-ac', '2', path], check=True)
def srt(cues, path):
    ts = lambda s: f'{int(s//3600):02}:{int(s%3600//60):02}:{int(s%60):02},{int(s*1000%1000):03}'
    open(path, 'w').write(''.join(f"{i+1}\n{ts(c['a'])} --> {ts(c['b']+.2)}\n{c['spk']}: {c['text']}\n\n" for i, c in enumerate(cues)))
