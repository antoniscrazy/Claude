# Browser-Spiele

Alle Spiele sind jeweils **eine eigenständige HTML-Datei** (Canvas 2D, keine Bibliotheken, nur Google Fonts). Einfach im Browser öffnen – Handy (Hochformat) und PC.

| Spiel | Datei | Speicherschlüssel |
|---|---|---|
| Flucht! | `flucht.html` | `flucht_save_v2` |
| Zombie-Highway | `zombie-highway.html` | `zombiehw_save_v1` |

---

## Zombie-Highway

Endzeit-Roadtrip: Mit einem gepanzerten Wagen über verlassene Highways, durch Zombiehorden pflügen, Treibstoff, Vorräte und Überlebende einsammeln – bevor der Tank leer ist.

**Steuerung**
- Handy: Finger ziehen = lenken (oder in den Optionen „Tasten“: linke/rechte Bildschirmhälfte). Knopf **FLAMME** halten = Flammenwerfer.
- PC: ← → (oder A/D) lenken · Leertaste/Shift/↑ Flammenwerfer · P/Esc Pause · Enter Start/Nochmal.
- Das Dachgeschütz feuert automatisch. Kletterer auf dem Dach durch schnelles Links-Rechts-Lenken abschütteln.

**Features**
- Treibstoff sinkt ständig, Kanister füllen nach; leerer Tank oder zerstörter Wagen beendet die Fahrt.
- 5 Zombie-Typen (Schlurfer, Renner, Brecher, Spucker mit Säurepfützen, Kletterer) plus Horden – detailliert gezeichnet mit Gesichtern und Outfits, 8 Laufbilder je Typ, Schritte passend zur Laufgeschwindigkeit, Leichen-Physik (wegfliegen, aufschlagen, liegen bleiben); Comic-Spritzer statt Realismus.
- Zombie-Stimmen aus der eingebetteten Aufnahme „zombie sound 2“ (Dragon Studio, Pixabay); düstere Menü- und eigene ruhige Fahrmusik.
- Hindernisse: Autowracks, Barrikaden, umgestürzte Laster, Minenfelder, brennende Fässer, Schlaglöcher.
- Waffen: Rammbock, Dachgeschütz (Schaden/Feuerrate; mit Rückstoß, Mündungsfeuer, Hülsenauswurf, Leuchtspur), Stachelräder, Flammenwerfer, Stromgitter gegen Kletterer – alle sichtbar am Fahrzeug.
- Tag/Nacht: nachts mehr und schnellere Zombies, nur der Scheinwerfer leuchtet, Zombie-Augen glimmen.
- Überlebende am Straßenrand retten (blauer Wegweiser-Pfeil mit Entfernung) → 8 dauerhafte Perks im **Lager**.
- 13 Fahrzeuge (Pick-up, Dünen-Buggy, Schulbus, Wohnmobil, Militär-Jeep, Krankenwagen, Abschleppwagen, Feuerwehrwagen, Müllwagen mit Schaufel, Tanklaster, Panzerwagen; Monster-Truck und Leichenwagen als Karriere-Belohnung) mit eigenen Fähigkeiten, 9 Upgrades à 10 Stufen, Lack/Finish (inkl. Rost & Tarnmuster)/Licht/Dekor.
- Karriere: 4 Gebiete (Vorstadt, Industriegebiet, Wüstenstraße, Verschneiter Pass) × 10 Level, Ziele wie „Erreiche das Lager“, „Rette X Überlebende“, „Überlebe die Nacht“, „Fahre ohne nachzutanken“; Bosse: Koloss / Horden-Welle / Eis-Koloss.
- Eigener Endzeit-Look: genietete Stahlplatten, Stencil- und Horror-Schrift, Schleimtropfen, Sechskant-Knöpfe.
- Events: Nebelwand, Hubschrauber-Abwurf, Tankstelle (Boxenstopp: rechts in die Zone fahren, der Wagen hält automatisch), Horden-Ansturm, Blutmond (doppelte Zombies & Beute), Minenfeld.
- Freie Fahrt (Endlos oder Lager-Hopping, 4 Schwierigkeiten, Boosts), Tages-Challenge, tägliche Belohnung, Missionen, 21 Erfolge, realistische Versorgungskisten, Level/XP, Statistik.
- Admin-Menü vollständig eingebaut; wie bei Flucht! nur für Moki-Konten sichtbar, die der Server als Admin bestätigt (`MOKI_ACC.admin`), außerhalb von Moki aus.
- Assets: `assets/zombie-highway_logo_628.png`, `assets/zombie-highway_banner_1280x720.png`, Hörprobe `assets/zombie-highway_hoerprobe.mp3`.
