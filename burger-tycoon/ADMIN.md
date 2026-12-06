# Admin-Logik einbauen (ohne Unity)

Nur `admin.js` aendern, danach die Seite neu laden. `Build/` (komprimiertes Spiel) und `index.html`
bleiben unveraendert. Eigene Logik zwischen die beiden Markierungen am Ende von `admin.js` schreiben.

## Starten
Die Dateien brauchen einen Webserver (nicht per Doppelklick):

    python -m http.server 8080

Dann http://localhost:8080 oeffnen.

## Schnittstelle
- `BurgerAdmin.run(befehl, wert)` sendet einen Befehl. Liefert `false`, solange das Spiel laedt.
- `BurgerAdmin.on("ready" | "state" | "result", fn)` meldet Antworten. Nach jedem Befehl kommen `result` und `state`.
- `state`: `{ready, panel, money, gems, served, restaurant (0-2), level, openPads, timeScale}`
- `result`: `{command, ok, message}`

`ready` kommt, sobald die Spielwelt steht. Befehle mit * wirken erst dann.

| Befehl | Wert | Wirkung |
|---|---|---|
| state | - | nur den Stand abfragen |
| money * | Zahl (auch negativ) | Geld aendern |
| gems | Zahl | Edelsteine aendern |
| build * | Anzahl | Ausbauten bauen |
| guest * | Vip, Influencer, Party, Rich | naechster Gast |
| event * | 0 Lieferwagen, 1 Mittagsansturm, 2 Kritiker | Ereignis starten |
| timeScale * | 0 bis 10 | Spieltempo |
| finish * | - | Restaurant abschliessen |
| reset * | - | alles neu mit Tutorial |
| panel | 1 oder 0 | eingebautes Admin-Panel (Knopf/F1) zeigen |
| setInt | schluessel=zahl | Spielstand-Wert setzen (nach Neuladen sicher wirksam) |
| getInt | schluessel | Wert steht in `result.message` |
| deleteKey | schluessel | Wert loeschen |

Beispiel:

    BurgerAdmin.on("ready", function () { BurgerAdmin.run("gems", 50); });

## Achtung
Wer die Seite offen hat, kann `BurgerAdmin.run` auch in der Browser-Konsole aufrufen.
Fuer eine echte Veroeffentlichung sollte die Datei `FeatureAdminBridge.cs` abgeschaltet werden.
