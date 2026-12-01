#!/usr/bin/env python3
"""Erzeugt die Sprachaufnahmen der Adventsgeschichte mit Cartesia (einmalig, nur fehlende Zeilen).
Aufruf:  CARTESIA_API_KEY=... python3 tools/make_voices.py
Der Schluessel wird nur aus der Umgebung gelesen und nirgends gespeichert. Ergebnis: voices/*.mp3 und voices/index.json.
Die fertigen Dateien liegen im Repo und werden im Browser nachgeladen, es wird also nie zur Laufzeit generiert."""
import json, os, subprocess, sys, time, urllib.request, concurrent.futures as cf
KEY = os.environ.get("CARTESIA_API_KEY") or sys.exit("CARTESIA_API_KEY fehlt")
HERE = os.path.dirname(os.path.abspath(__file__)); V = os.path.join(HERE, "..", "voices")
VOICE = {  # nur noch der Erzaehler wird gesprochen
  "Erzähler": ("b7187e84-fe22-4344-ba4a-bc013fcb533e", .95, "calm"),   # Sebastian, deutscher Muttersprachler (Darius klang englisch)
}
lines = []
for n, t in json.load(open(os.path.join(V, "lines.json"))):
    if t.strip().startswith("(") or n not in VOICE or not any(c.isalpha() for c in t): continue   # Geraeuschtexte in Klammern werden nicht gesprochen
    if (n, t) not in lines: lines.append((n, t))
idx_path = os.path.join(V, "index.json"); idx = json.load(open(idx_path)) if os.path.exists(idx_path) else {}
def gen(item):
    n, t = item; k = n + "|" + t
    if k in idx and os.path.exists(os.path.join(V, idx[k]["f"])): return k, None
    f = "%03d.mp3" % (len(idx) + lines.index(item) + 1000)
    f = "v%04d.mp3" % (lines.index(item) + 1)
    vid, sp, em = VOICE[n]
    body = json.dumps({"model_id": "sonic-3", "transcript": t, "voice": {"mode": "id", "id": vid}, "language": "de",
      "generation_config": {"speed": sp, "emotion": ("excited" if n == "Pip" and t.rstrip().endswith("!") else em)},
      "output_format": {"container": "mp3", "sample_rate": 24000, "bit_rate": 64000}}).encode()
    for tries in range(6):
        try:
            req = urllib.request.Request("https://api.cartesia.ai/tts/bytes", body, {"X-API-Key": KEY, "Cartesia-Version": "2025-04-16", "Content-Type": "application/json"})
            data = urllib.request.urlopen(req, timeout=60).read(); open(os.path.join(V, f), "wb").write(data)
            d = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", os.path.join(V, f)]).decode().strip())
            return k, {"f": f, "d": round(d, 2)}
        except Exception as e:
            time.sleep(2 + tries * 3)
    return k, "FEHLER"
todo = [x for x in lines if (x[0] + "|" + x[1]) not in idx]
print(len(lines), "Zeilen,", len(todo), "neu")
bad = 0
with cf.ThreadPoolExecutor(3) as ex:
    for k, r in ex.map(gen, lines):
        if r == "FEHLER": bad += 1; print("Fehler:", k[:60])
        elif r: idx[k] = r
json.dump(idx, open(idx_path, "w"), ensure_ascii=False, separators=(",", ":"))
cl = json.load(open(os.path.join(V, "chapter_lines.json")))   # Zeilen je Kapitel, damit der Browser sie vorab laedt
json.dump({k: [x for x in l if x in idx] for k, l in cl.items()}, open(os.path.join(V, "chapters.json"), "w"), ensure_ascii=False, separators=(",", ":"))
print("fertig, Fehler:", bad, "| Gesamtdauer s:", round(sum(v["d"] for v in idx.values())))
