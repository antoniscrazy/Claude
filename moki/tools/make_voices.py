#!/usr/bin/env python3
"""Erzeugt die Sprachaufnahmen der Adventsgeschichte mit Cartesia (einmalig, nur fehlende Zeilen).
Aufruf:  CARTESIA_API_KEY=... python3 tools/make_voices.py
Der Schluessel wird nur aus der Umgebung gelesen und nirgends gespeichert. Ergebnis: voices/*.mp3 und voices/index.json.
Die fertigen Dateien liegen im Repo und werden im Browser nachgeladen, es wird also nie zur Laufzeit generiert."""
import json, os, subprocess, sys, time, urllib.request, concurrent.futures as cf
KEY = os.environ.get("CARTESIA_API_KEY") or sys.exit("CARTESIA_API_KEY fehlt")
HERE = os.path.dirname(os.path.abspath(__file__)); V = os.path.join(HERE, "..", "voices")
VOICE = {  # Sprecher -> (Stimme, Tempo, Stimmung)
  "Erzähler": ("23112795-d54e-4560-9568-791a87c30201", .95, "calm"),          # Darius, Erzaehler
  "Pip": ("afa425cf-5489-4a09-8a3f-d3cb1f82150d", 1.08, "excited"),            # Nico
  "Hela": ("9b4d08b6-0494-4301-ab92-9150f4ee2718", .93, "calm"),               # Marlene
  "Blitzi": ("8d8ce8c9-44a4-46c4-b10f-9a927b99a853", 1.05, "happy"),           # Connie
  "Karl": ("f6f315e4-4fb3-4440-92ea-2edb01f9bf1b", 1.0, "happy"),              # Hermann
  "Graupel": ("5ee9feff-1265-424a-9d7f-8e4d431a12c7", .95, "angry"),           # Ronald
  "Weihnachtsmann": ("b7187e84-fe22-4344-ba4a-bc013fcb533e", .9, "happy"),     # Sebastian
  "Riesen-Wichtel": ("f6f315e4-4fb3-4440-92ea-2edb01f9bf1b", .8, "excited"),
  "Dinosaurier": ("5ee9feff-1265-424a-9d7f-8e4d431a12c7", .8, "angry"),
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
print("fertig, Fehler:", bad, "| Gesamtdauer s:", round(sum(v["d"] for v in idx.values())))
