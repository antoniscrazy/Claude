#!/usr/bin/env python3
"""Erzeugt Klaenge und Musik fuer die Zwischensequenzen (selbst berechnet mit numpy: Glockenspiel, Spieluhr, Rauschen, Hall).
Aufruf: python3 tools/make_sfx.py   (benoetigt numpy und ffmpeg). Ergebnis: sfx/*.mp3"""
import numpy as np, subprocess, os, wave
SR = 32000; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "sfx"); rng = np.random.default_rng(7)
def t_(d): return np.arange(int(SR * d)) / SR
def fftfilt(x, lo=None, hi=None):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); m = np.ones_like(f)
    if lo: m *= 1 / (1 + (lo / np.maximum(f, 1)) ** 4)
    if hi: m *= 1 / (1 + (f / hi) ** 4)
    return np.fft.irfft(X * m, len(x))
def reverb(x, rt=1.6, wet=.28, bright=.5):
    n = int(SR * rt); ir = rng.standard_normal(n) * np.exp(-np.arange(n) / (SR * rt / 5.5)); ir = fftfilt(ir, hi=2500 + 6000 * bright)
    ir[:int(SR * .012)] *= np.linspace(0, 1, int(SR * .012)); L = len(x) + n; y = np.fft.irfft(np.fft.rfft(x, L) * np.fft.rfft(ir, L), L)
    y *= np.max(np.abs(x)) / (np.max(np.abs(y)) + 1e-9) * 1.0; out = np.zeros(L); out[:len(x)] += x * (1 - wet * .6); out += y * wet * 2.2; return out
def env(n, a=.004, d=3.0, hold=0):
    t = np.arange(n) / SR; e = np.exp(-t * d); e[:int(SR * a)] *= np.linspace(0, 1, int(SR * a)); return e
def bell(f, dur=1.5, d=3.0, gain=1.0, parts=((1, 1), (2.76, .35), (5.4, .16), (8.93, .07))):
    t = t_(dur); y = np.zeros_like(t)
    for r, a in parts: y += a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * d * (1 + .5 * (r - 1)))
    y *= env(len(t), .002, 0); return y * gain
def mbox(f, dur=1.2, gain=1.0):  # Spieluhr-Zinke
    t = t_(dur); y = (np.sin(2 * np.pi * f * t) + .28 * np.sin(2 * np.pi * f * 2 * t) * np.exp(-t * 6) + .12 * np.sin(2 * np.pi * f * 3.01 * t) * np.exp(-t * 9) + .05 * np.sin(2 * np.pi * f * 6.2 * t) * np.exp(-t * 20)) * np.exp(-t * 3.6)
    y *= env(len(t), .001, 0); return y * gain
def noise(d): return rng.standard_normal(int(SR * d))
def place(buf, snd, at, g=1.0):
    i = int(SR * at); e = min(len(buf), i + len(snd)); buf[i:e] += snd[:e - i] * g
def mid(n): return 440 * 2 ** ((n - 69) / 12)
def norm(x, peak=.85): x = x - np.mean(x); return x / (np.max(np.abs(x)) + 1e-9) * peak
def save(name, x, br="64k", fade=.02):
    x = norm(x); n = int(SR * fade); (n > 0) and x.__setitem__(slice(-n, None), x[-n:] * np.linspace(1, 0, n)); x[:int(SR * .002)] *= np.linspace(0, 1, int(SR * .002)); pcm = (x * 32767).astype(np.int16)
    w = os.path.join(OUT, name + ".wav"); f = wave.open(w, "wb"); f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes(pcm.tobytes()); f.close()
    subprocess.check_call(["ffmpeg", "-y", "-loglevel", "error", "-i", w, "-b:a", br, os.path.join(OUT, name + ".mp3")]); os.remove(w)
def seq(notes, step, fn, total, **k):
    b = np.zeros(int(SR * total))
    for i, n in enumerate(notes): place(b, fn(mid(n), **k), i * step)
    return b
# ---- Effekte ----
save("chime", reverb(seq([84, 88, 91], .13, bell, 1.8, dur=1.4, d=3.4), 1.8, .3))
sp = seq([79, 84, 88, 91, 96, 100], .075, bell, 2.2, dur=1.2, d=4); g = np.zeros(int(SR * 2.2))
for _ in range(26): place(g, bell(mid(rng.integers(96, 108)), .5, 9, .25), rng.uniform(0, 1.4))
save("spark", reverb(sp + g, 2.2, .35, .9))
t = t_(.55); f = 190 + 260 * np.exp(-t * 9); ph = 2 * np.pi * np.cumsum(f) / SR
save("boing", (np.sin(ph + 2 * np.sin(ph * .5)) * np.exp(-t * 6.5) + .15 * np.sin(2 * np.pi * 70 * t) * np.exp(-t * 14)))
t = t_(.5); save("thump", reverb(np.sin(2 * np.pi * (95 * np.exp(-t * 11) + 38) * t) * np.exp(-t * 11) + fftfilt(noise(.5), hi=700) * np.exp(-t * 16) * .35, .5, .12))
t = t_(1.0); sw = np.sin(np.pi * t / 1.0) ** 2; nz = noise(1.0); fx = np.fft.rfft(nz); fr = np.fft.rfftfreq(len(nz), 1 / SR); c = 350 + 3200 * (t.max() and 0.0)
y = np.zeros_like(nz)
for k, (lo, hi) in enumerate([(200, 500), (500, 1100), (1100, 2600), (2600, 6000)]): y += fftfilt(nz, lo, hi) * np.clip(np.sin(np.pi * np.clip(t * 1.15 - k * .14, 0, 1)), 0, 1) ** 2 * (1 - .15 * k)
save("whoosh", reverb(y * sw ** .5, .8, .15))
t = t_(1.5); cr = fftfilt(noise(1.5), 120, 5000) * np.exp(-t * 7) + np.sin(2 * np.pi * (70 * np.exp(-t * 6) + 40) * t) * np.exp(-t * 6) * .9
for _ in range(14): place(cr, bell(rng.uniform(2400, 6200), .35, 14, .22, ((1, 1), (2.3, .5))), rng.uniform(0, .5))
save("crash", reverb(cr, 1.6, .25))
save("sad", reverb(seq([67, 64, 62, 60], .42, mbox, 2.8, dur=1.6, gain=.9), 2.4, .4, .3))
save("happy", reverb(seq([72, 76, 79, 84, 88], .09, bell, 2.0, dur=1.2, d=3.6) + seq([60, 67], .09, mbox, 2.0, dur=1.2, gain=.4), 1.9, .3))
fz = np.zeros(int(SR * 1.6))
for i in range(9): place(fz, bell(mid(105 - i * 2), .8, 7, .45), i * .07)
place(fz, fftfilt(noise(1.0), 3500) * np.exp(-t_(1.0) * 4) * .12, 0); save("freeze", reverb(fz, 1.8, .4, 1))
b = np.zeros(int(SR * 3.4)); place(b, bell(mid(64), 3.2, 1.3, 1, ((.5, .5), (1, 1), (1.19, .45), (1.56, .3), (2, .35), (2.51, .15), (3.1, .1))), 0); place(b, bell(mid(71), 3.0, 1.6, .5, ((1, 1), (2.01, .2), (2.76, .12))), .02); save("bell", reverb(b, 2.6, .35))
t = t_(.14); save("blip", np.sin(2 * np.pi * np.cumsum(420 + 700 * (t / .14)) / SR) * np.exp(-t * 26))
for i in range(3): t = t_(.14); save("step%d" % (i + 1), fftfilt(noise(.14), 900 + i * 300, 7000) * np.exp(-t * 28) * (np.random.default_rng(i).uniform(.8, 1)) + fftfilt(noise(.14), 120, 420) * np.exp(-t * 40) * .5)
# ---- Musik und Atmosphaere ----
def pad(chord, dur, vol=1.0):
    t = t_(dur); y = np.zeros_like(t)
    for n in chord:
        for dt in (-.0045, 0, .0045): y += np.sin(2 * np.pi * mid(n) * (1 + dt) * t) + .3 * np.sin(2 * np.pi * mid(n) * 2 * (1 + dt) * t)
    a = np.minimum(1, t / (dur * .35)) * np.minimum(1, (dur - t) / (dur * .35)); return y * a * vol / (len(chord) * 3)
def music(name, bpm, prog, melo, bass, tense=False, bars=16):
    beat = 60 / bpm; bar = beat * 4; total = bar * bars; buf = np.zeros(int(SR * (total + 5)))
    r = np.random.default_rng(3 if not tense else 11)
    for b in range(bars):
        ch = prog[b % len(prog)]; o = b * bar
        place(buf, pad([n - 12 for n in ch] + [ch[0] - 24], bar + 1.2, 1.0), o, .5)
        place(buf, mbox(mid(ch[0] - 24), bar * .9, .7), o, .5 if not tense else .6)
        pat = melo[b % len(melo)] if not tense else [0, 2, 1, 2, 0, 1, 2, 1]
        for k in range(8):
            n = ch[pat[k % len(pat)] % len(ch)] + (12 if k % 4 == 0 and not tense else 0) + (12 if tense else 12)
            if tense and r.random() < .5: continue
            place(buf, mbox(mid(n), 1.2 if not tense else 2.0, .55 if not tense else .4), o + k * beat / 2, 1.0)
        if not tense and b % 2 == 0: place(buf, bell(mid(ch[2] + 24), 2.4, 2.4, .35), o + beat * 2 + (beat / 2 if b % 4 == 2 else 0))
        if tense: place(buf, np.sin(2 * np.pi * 55 * t_(.5)) * np.exp(-t_(.5) * 9) * .6, o); place(buf, np.sin(2 * np.pi * 55 * t_(.5)) * np.exp(-t_(.5) * 9) * .45, o + beat * 1.5)
    wind = fftfilt(noise(total + 5), 120, 700) * (0.5 + .5 * np.sin(2 * np.pi * np.arange(len(buf)) / SR / 11.0 + 1)) * (.05 if not tense else .11)
    buf = buf + wind; buf = reverb(buf, 2.4, .22 if not tense else .35, .4)[:len(buf) + int(SR * 2)]
    n = int(SR * total); y = buf[:n].copy(); tail = buf[n:n + int(SR * 3)]; y[:len(tail)] += tail  # nahtlos schleifen
    save(name, y, "56k", .0)
C = [60, 64, 67]; Am = [57, 60, 64]; F = [53, 57, 60]; G = [55, 59, 62]
music("music_warm", 76, [C, Am, F, G], [[0, 1, 2, 1, 0, 2, 1, 2], [0, 2, 1, 2, 2, 1, 0, 1]], None)
Am2 = [57, 60, 64]; F2 = [53, 57, 60]; Dm = [50, 53, 57]; E = [52, 56, 59]
music("music_tense", 58, [Am2, F2, Dm, E], None, None, True)
# Windrauschen allein (leise, fuer ruhige Szenen)
wd = fftfilt(noise(30), 150, 900) * (0.55 + .45 * np.sin(2 * np.pi * t_(30) / 9)); save("wind", wd, "40k", .0)
print("ok:", sorted(os.listdir(OUT)))
