// Moki Weihnachten: "Der Funke von Moki-Nordpol" - die 24 Kapitel und die Geheimszenen als Zwischensequenzen.
// c = Engine (storyengine.js). Wichtig: Jede Szene dauert etwa 30 bis 60 Sekunden und ist nicht ueberspringbar.
(function () {
  "use strict";
  const ST = window.MOKI_STORY; if (!ST) return;
  const S = (n, o) => { ST.chapters[n] = o; };
  const E = (c, emoji, x, y, size, name) => c.actor("x", { emoji, x, y, size, name: name || "" });
  const wait = ms => new Promise(r => setTimeout(r, ms));

  // ---------- 1 ----------
  S(1, { t: "Der zerbrochene Stern", bg: "pole", sum: "Pip, der tollpatschigste Wichtel am Nordpol, lässt den Wunschstern fallen. Er zerspringt in 24 Funken, die in die Spiele von Moki fliegen. Ein Funke findet dich. Du wirst Funkenwächter.",
    run: async c => {
      c.snow(true);
      await c.narr("Am Nordpol, drei Wochen vor Weihnachten. Heute Abend soll der große Wunschstern auf den Baum. Alles ist vorbereitet. Fast alles.");
      const blitzi = c.actor("blitzi", { x: 610, y: 470 }), pip = c.actor("pip", { x: 70, y: 464 }), star = c.actor("star", { x: 70, y: 300, s: .8 });
      c.cam(480, 330, 1.25, 2400);
      await c.par(pip.to({ x: 330 }, 2600), star.to({ x: 330, y: 300 }, 2600));
      await pip.say("Ganz ruhig, Pip. Du musst nur ein einziges Mal etwas tragen, ohne es kaputt zu machen.");
      await c.par(pip.to({ x: 500 }, 1800), star.to({ x: 500, y: 300 }, 1800));
      await blitzi.say("Zzzz… Möhre… zzzz…");
      pip.mood("s"); await pip.say("Oh. Da liegt ein Rentier. Mitten auf dem Weg. Das ist… Blitzi! Blitzi, dein Schwa—");
      pip.shake(); c.sfx("boing"); await star.to({ y: 90, s: 1.1 }, 650, "fly"); await star.to({ x: 560, y: 440 }, 600, "fly");
      c.sfx("crash"); c.flash("#fff6c0"); c.shake(700); star.hide(80); c.burst(560, 430, ["#ffd23f", "#fff", "#ffb347"], 40, 220);
      const sparks = []; for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; sparks.push(c.actor("spark", { x: 560, y: 420, s: .45 }).to({ x: 560 + Math.cos(a) * 1300, y: 420 + Math.sin(a) * 900 - 200, s: .1 }, 1800 + (i % 5) * 160, "fly")); }
      await c.par(...sparks); c.look("dim", false);
      await c.camReset(1200);
      blitzi.mood("n"); await blitzi.say("Mmh? Ist schon Weihnachten?");
      await pip.say("Nein. Und wenn es nach mir geht, auch nie wieder.");
      await c.narr("Der Wunschstern zersprang in vierundzwanzig Funken. Sie flogen durch das Fenster der Welt, mitten hinein in die Spiele von Moki.");
      await pip.say("Ohne Stern kein Licht, ohne Licht kein Weihnachten. Und alles nur, weil ich Blitzis Schwanz übersehen habe.");
      await blitzi.say("Ich sage nichts. Ich schlafe einfach weiter.");
      await pip.to({ x: 420 }, 900); pip.turn(false); pip.mood("s");
      await pip.say("Moment mal… Da ist jemand. Du! Ja, genau du, hinter dem Bildschirm!");
      const sp = c.actor("spark", { x: 480, y: 240, s: 2.4 }); c.sfx("spark"); c.camTo(480, 300, 1.3, 1500);
      await pip.say("Ein Funke ist zu dir geflogen. Siehst du ihn? Funken suchen sich immer jemand Mutigen aus.");
      pip.mood("h"); await pip.say("Ich brauche Hilfe. Wirst du mein Funkenwächter? Jeden Tag ein Türchen, jeden Tag ein Funke, bis Heiligabend.");
      await pip.jump(); await pip.say("Ich nehme das als Ja! Danke, danke, danke!");
      sp.hide(200); await c.collect(1, sp); await c.camReset(800);
      await c.narr("Funke Nummer eins. Dreiundzwanzig fehlten noch.");
    } });

  // ---------- 2 ----------
  S(2, { t: "Plätzchen-Zeit", bg: "inside", sum: "Ein Funke fällt in den Plätzchenteig und erweckt ihn zum Leben. Pip jagt ein davonlaufendes Riesenplätzchen und stellt fest: Funken sind nicht essbar.",
    run: async c => {
      const pip = c.actor("pip", { x: 200, y: 470 }), bowl = E(c, "🥣", 640, 470, 120, "Schüssel");
      await c.narr("In der Backstube duftet es nach Zimt. Und ein bisschen nach Ärger.");
      await pip.say("Der erste Funke ist weg, aber ich spüre einen zweiten. Hier irgendwo. Ich wette, er steckt im Teig.");
      await pip.to({ x: 520 }, 1500);
      const sp = c.actor("spark", { x: 640, y: 120, s: 1.2 }); c.sfx("whoosh"); await sp.to({ x: 640, y: 430, s: .4 }, 800, "fly"); sp.hide(100); await bowl.pop(); c.burst(640, 420, "#ffd23f", 16, 80);
      await c.narr("Der Funke fiel in die Schüssel. Und der Teig wurde lebendig.");
      const ck = [-120, -40, 40, 120].map((d, i) => E(c, "🍪", 640 + d, 440, 70, "Plätzchen"));
      await c.par(...ck.map((k, i) => k.to({ x: 640 + (i - 1.5) * 190, y: 470 - (i % 2) * 30 }, 900 + i * 120, "fly")));
      pip.mood("s"); await pip.say("Die Plätzchen laufen weg! Fangt sie! Wer kann sie… ich meine: Wer will sie… ich meine: STOPP!");
      await c.par(pip.to({ x: 800 }, 1200), ...ck.map(k => k.to({ x: 480 + (Math.random() - .5) * 60, y: 440 }, 1200, "fly")));
      ck.forEach(k => k.hide(150)); c.flash("#ffe9b0"); c.sfx("chime");
      const big = E(c, "🍪", 480, 470, 250, "Riesenplätzchen"); big.pop();
      pip.turn(false); await pip.say("Okay. Okay. Es hat sich zusammengebaut. Zu einem Plätzchen. Das größer ist als ich.");
      await big.say("(brummt zufrieden und riecht nach Weihnachten)");
      pip.mood("h"); await pip.say("Ich weiß, was man mit einem Plätzchen macht, das nicht aufhören will, zu wachsen. Man isst es.");
      await pip.to({ x: 380 }, 700); await pip.jump(30); c.sfx("thump"); await big.shake();
      const sp2 = c.actor("spark", { x: 480, y: 370, s: .9 }); await sp2.to({ x: 480, y: 220, s: 1.3 }, 700, "fly"); big.hide(300);
      pip.mood("s"); await pip.say("Aua. Ich habe auf den Funken gebissen. Der schmeckt nach Zimt und Mut. Und ein bisschen nach Zahnschmerz.");
      await c.collect(2, sp2);
      await c.narr("Funke Nummer zwei, mit Zahnabdruck.");
    } });

  // ---------- 3 ----------
  S(3, { t: "Heißer Kakao", bg: "inside", bgArg: ["#5a2e1c"], sum: "Der dritte Funke versteckt sich in einer riesigen Tasse Kakao. Pip fällt hinein, Blitzi paddelt zu Hilfe, und am Ende sind beide braun, glücklich und klebrig.",
    run: async c => {
      const pip = c.actor("pip", { x: 180, y: 470 }), bl = c.actor("blitzi", { x: 80, y: 470, s: .9 }), cup = E(c, "☕", 640, 480, 300, "Tasse");
      await c.narr("Der Kakaosee der Wichtel. Er ist tief, süß und streng geheim.");
      await bl.say("Pip, falls du vorhast, in den Kakao zu springen: Bitte nicht.");
      await pip.say("Ich? Niemals. Ich schaue nur nach dem Funken. Von sehr weit oben.");
      const sp = c.actor("spark", { x: 640, y: 250, s: .9 }); await c.par(pip.to({ x: 560 }, 1700), bl.to({ x: 440 }, 1700));
      c.cam(640, 340, 1.5, 1600);
      await pip.say("Da ist er! Er liegt auf dem Sahnehäubchen. Ich komme mit einem Löffel… oder einer Leiter… oder ich hüpfe einfach.");
      await bl.say("Pip. Nein. Pip. Pip!");
      await pip.to({ x: 620, y: 400 }, 800); await pip.jump(80); c.sfx("boing");
      await pip.to({ x: 640, y: 420, s: .6 }, 500, "stay"); c.burst(640, 400, "#7a3b1e", 30, 140); c.sfx("thump"); pip.hide(200);
      await bl.say("…Das war zu erwarten.");
      c.camReset(1200); await c.wait(800);
      const pip2 = c.actor("pip", { x: 640, y: 440 }); pip2.el.style.filter = "sepia(1) saturate(3) hue-rotate(-18deg) brightness(.55)"; pip2.mood("h");
      await pip2.say("Es ist warm. Es ist süß. Ich bin Kakao. Ich glaube, ich bleibe für immer hier drin.");
      await bl.say("Hol den Funken und komm raus, du Marshmallow.");
      await c.sfx("spark"); sp.to({ y: 200 }, 600); await pip2.to({ x: 520, y: 470 }, 1100, "glide"); pip2.jump(20);
      await pip2.say("Gewonnen! Aber ich brauche ein Bad. Oder einen Löffel. Für mich.");
      await c.collect(3, sp);
      await c.narr("Funke Nummer drei. Mit Schokoladengeschmack, nicht empfohlen.");
    } });

  // ---------- 4 ----------
  S(4, { t: "Barbaratag", bg: "forest", bgArg: [true], sum: "Am Barbaratag blüht ein Kirschzweig mitten im Schnee, weil ein Funke in ihm steckt. Pip hat dabei das Gefühl, jemand beobachte sie. Auf dem Hügel steht eine Gestalt aus Eis.",
    run: async c => {
      c.snow(true);
      const pip = c.actor("pip", { x: 200, y: 470 }), bl = c.actor("blitzi", { x: 90, y: 470, s: .9 });
      await c.narr("Am Barbaratag schneidet man Kirschzweige. Wenn sie bis Weihnachten blühen, bringt das Glück.");
      const twig = E(c, "🌿", 640, 470, 40, "Zweig");
      await pip.say("Ich habe einen Zweig geschnitten. Er ist noch ganz klein und ganz kahl. Und es liegt Schnee. Viel Glück damit.");
      await c.par(pip.to({ x: 540 }, 1500), bl.to({ x: 420 }, 1500));
      const sp = c.actor("spark", { x: 640, y: 150, s: .9 }); await sp.to({ x: 640, y: 440, s: .3 }, 900, "fly"); sp.hide(80); c.sfx("chime");
      c.burst(640, 430, ["#ffb7d5", "#fff"], 24, 120); await twig.to({ s: 5 }, 1800, "stay"); twig.hide(10);
      const tree = E(c, "🌸", 640, 470, 240, "Kirschbaum"); tree.pop(); c.burst(640, 340, ["#ffb7d5", "#ffd9ea", "#fff"], 50, 250);
      pip.mood("h"); await pip.say("Er blüht! Mitten im Winter! Das ist der schönste Zweig, den ich je gesehen habe.");
      await bl.say("Der Funke steckt dahinter. Er liebt Blüten. Und Überraschungen.");
      const hela = c.actor("hela", { x: 880, y: 330, s: .38, name: "" }); hela.el.style.filter = "brightness(.45) saturate(.4)"; hela.el.style.opacity = .85;
      await c.wait(900); await pip.to({ x: 480 }, 700); pip.turn(true);
      await pip.say("Hast du auch das Gefühl, dass uns jemand ansieht?");
      await bl.say("Ich sehe nur Schnee. Und einen sehr gut aussehenden Kirschbaum.");
      await hela.hide(900); c.burst(880, 320, ["#bfe6ff", "#fff"], 18, 60);
      await pip.say("Ich dachte, ich hätte da oben jemanden gesehen. Aber es war vielleicht nur der Wind.");
      await c.narr("Auf dem Hügel blieb eine Spur aus Raureif zurück. Kleine Eisblumen, mitten im Schnee.");
      await c.collect(4, sp);
      await c.narr("Funke Nummer vier. Und ein Rätsel dazu.");
    } });

  // ---------- 5 ----------
  S(5, { t: "Rentier-Fakt", bg: "forest", sum: "Ein Funke reißt ein Loch in die Urzeit. Ein Dinosaurier jagt Pip, bis Blitzi ihn mit ihrem Geweih verjagt. Und Pip lernt etwas: Blitzi ist ein Mädchen.",
    run: async c => {
      const pip = c.actor("pip", { x: 200, y: 470 }), bl = c.actor("blitzi", { x: 700, y: 470 });
      await c.narr("Ein Rentier-Fakt, den nur wenige kennen: Bei Rentieren tragen auch die Weibchen ein Geweih.");
      await pip.say("Blitzi, dein Geweih leuchtet. Da drin steckt der fünfte Funke!");
      await bl.say("Ich weiß. Es kitzelt seit heute früh. Ich habe schon überall geschüttelt.");
      await pip.to({ x: 560 }, 1300); await pip.say("Moment. Du sagst „schon überall geschüttelt“. Hast du… ich meine: Bist du… ein Mädchen?");
      bl.mood("a"); await bl.say("Seit meiner Geburt. Dachtest du, ich heiße Blitzi, weil ich ein Junge bin?");
      pip.mood("s"); await pip.say("Ich dachte, du heißt Blitzi, weil du so schnell bist. Das stimmt aber nicht ganz.");
      c.shake(900); c.flash("#c8ffb0"); c.sfx("crash");
      const dino = E(c, "🦖", 60, 470, 280, "Dinosaurier"); dino.pop(); await c.par(dino.to({ x: 200 }, 1000, "fly"));
      pip.mood("s"); await pip.say("Der Funke hat ein Loch in die Urzeit gerissen! Da ist ein Dinosaurier! Ein echter!");
      await c.par(pip.to({ x: 880 }, 1300), dino.to({ x: 600 }, 1300));
      await dino.say("RAAAAWR!");
      await bl.say("Pip. Zur Seite.");
      await pip.to({ x: 930 }, 300); await bl.to({ x: 330 }, 800, "fly"); await bl.jump(70); c.sfx("crash"); await dino.shake();
      await dino.to({ x: -300 }, 1100, "fly"); await c.wait(500);
      bl.mood("h"); await bl.say("Rentier-Geweih. Nicht nur schön, sondern auch praktisch.");
      const sp = c.actor("spark", { x: 330, y: 260, s: 1 }); await sp.to({ x: 480, y: 220, s: 1.3 }, 900, "fly");
      pip.turn(true); await pip.say("Danke, Blitzi. Und entschuldige das mit dem „Jungen“.");
      await bl.say("Schon vergessen. Aber du bleibst eine Woche lang meine Möhrenwache.");
      await c.collect(5, sp);
      await c.narr("Funke Nummer fünf. Das Loch zur Urzeit blieb zu. Jedenfalls bis Montag.");
    } });

  // ---------- 6 ----------
  S(6, { t: "Nikolaustag", bg: "inside", bgArg: ["#7a2430"], sum: "Pips Stiefel ist randvoll mit Süßigkeiten, und mittendrin steckt ein Funke. Doch bevor Pip ihn greifen kann, taucht Hela auf, die Frostkönigin, und nimmt ihn mit.", lost: [],
    run: async c => {
      c.snow(false);
      const pip = c.actor("pip", { x: 200, y: 470 }), boot = E(c, "👢", 620, 480, 100, "Stiefel");
      await c.narr("Heute ist Nikolaustag. Pip hat den Stiefel geputzt und vor die Tür gestellt.");
      await c.par(pip.to({ x: 500 }, 1200));
      await pip.say("Er ist voll! Lebkuchen, Nüsse, Schokolade, eine Mandarine… und irgendwas, das glitzert.");
      const sw = ["🍬", "🍫", "🍭", "🥜"].map((e, i) => E(c, e, 620 + (i - 1.5) * 20, 400, 52, ""));
      await c.par(...sw.map((s, i) => s.to({ x: 500 + i * 40, y: 470 }, 800, "fly")));
      pip.mood("h"); await pip.say("Ich esse nur eine kleine Nuss. Und noch eine. Und diese Schokolade. Und die Mandarine. Hmm, das war eine Menge.");
      await pip.to({ x: 500, s: 1.25 }, 500, "stay"); pip.jump(20); await pip.say("Mir ist ein bisschen kugelrund. Aber der Funke…");
      const sp = c.actor("spark", { x: 620, y: 360, s: 1 }); c.sfx("spark"); await sp.to({ x: 620, y: 300, s: 1.2 }, 800, "fly");
      c.snow(true); c.shake(500);
      const hela = c.actor("hela", { x: 880, y: 470, s: 1.1 }); c.sfx("freeze"); c.burst(880, 380, ["#bfe6ff", "#fff"], 40, 220); c.flash("#bfe6ff");
      pip.mood("s"); await pip.say("Äh… Hallo? Du bist… sehr kalt. Und sehr groß. Und sehr hübsch, für jemanden, der durch mein Fenster kommt.");
      await hela.to({ x: 730 }, 1200, "glide"); hela.mood("n");
      await hela.say("Das gehört dir nicht.");
      pip.mood("n"); await pip.say("Dir aber auch nicht. Wer bist du überhaupt?");
      await hela.say("Hela. Frostkönigin vom Eispalast. Und er gehört dem, der ihn am meisten braucht.");
      await sp.to({ x: 740, y: 330, s: .9 }, 1200, "fly"); c.sfx("freeze"); hela.mood("s");
      await hela.say("Nur ein wenig Wärme. Mehr will ich nicht.");
      await c.par(hela.to({ x: 1100 }, 1500, "glide"), sp.to({ x: 1100, y: 330 }, 1500, "fly")); c.shake(400);
      await pip.say("Warte! Das ist mein… das ist nicht mein Funke. Aber er ist auch nicht deiner!");
      await c.wait(700); c.hud(5, [6]);
      await c.narr("Funke Nummer sechs war fort. Und im Schnee vor dem Fenster blieb der Abdruck eines einzigen, kalten Fingers.");
      await pip.say("Wir holen ihn zurück. Gleich morgen. Nachdem ich die letzte Mandarine gegessen habe.");
    } });

  // ---------- 7 ----------
  S(7, { t: "Schnee-Witz", bg: "village", sum: "Karl, der Schneemann, erzählt furchtbare Witze, aber auch den Weg: Hela wohnt hinter den Sechs-Eck-Bergen. Und in Karls Nase steckt der siebte Funke.",
    run: async c => {
      c.snow(true); c.hud(6, [6]);
      const pip = c.actor("pip", { x: 140, y: 470 }), karl = c.actor("karl", { x: 700, y: 470 });
      await c.narr("Auf dem Dorfplatz lebt Karl, der Schneemann. Er ist der freundlichste Zuhörer des Nordpols. Und der schlechteste Witzeerzähler.");
      await c.par(pip.to({ x: 560 }, 1700));
      await pip.say("Karl, ich suche das Eispalast-Schloss. Weißt du, wo Hela wohnt?");
      karl.mood("h"); await karl.say("Hela? Klar! Aber erst ein Witz. Was sagt ein Schneemann zum anderen?");
      await pip.say("Karl, es ist wichtig.");
      await karl.say("„Riechst du auch Karotten?“ Hahaha! Verstehst du? Er hat selbst eine!");
      pip.mood("s"); await pip.say("…Das ist der schlechteste Witz seit der Erfindung des Windes.");
      karl.mood("n"); await karl.say("Das sagt Hela auch immer. Sie hat sich früher jeden Winter einen Witz von mir gewünscht. Ganz leise. Als niemand zusah.");
      await pip.say("Wirklich? Ich dachte, sie wäre nur… frostig.");
      await karl.say("Frost ist nur das, was man sieht. Ihr Palast liegt hinter den Sechs-Eck-Bergen. Dort haben Schneeflocken sechs Ecken. Und die Kälte keine.");
      const hexs = ["⬡", "⬢", "⬡"].map((h, i) => E(c, h, 200 + i * 280, 120 + i * 40, 56, ""));
      hexs.forEach((h, i) => h.to({ y: 90 + i * 30 }, 2000, "glide"));
      await c.wait(800);
      await karl.say("Aber was ist das? Meine Nase fühlt sich heiß an. Fast… wie ein Herd.");
      const sp = c.actor("spark", { x: 790, y: 395, s: .5 }); karl.shake(); c.sfx("chime");
      pip.mood("h"); await pip.say("Karl! Da steckt der siebte Funke in deiner Karotte!");
      await karl.say("Ich dachte schon, es sei Mitleid. Zieh ihn raus, aber bitte vorsichtig. Es ist meine einzige Nase.");
      await pip.to({ x: 680 }, 700); await sp.to({ x: 680, y: 250, s: 1 }, 800, "fly"); karl.mood("h");
      await karl.say("Was sagt ein Schneemann, der seine Nase zurückbekommt? „Das wurde auch Zeit, ich hatte sie fast verloren!“");
      await pip.say("Ich nehme den Funken und den Weg. Den Witz lasse ich hier.");
      await c.collect(7, sp);
      await c.narr("Funke Nummer sieben. Und ein neues Ziel: der Eispalast.");
    } });

  // ---------- 8 ----------
  S(8, { t: "Lichterglanz", bg: "inside", bgArg: ["#1f6b49"], sum: "Im Stall lässt ein Funke die Lichterketten tanzen. Am Fenster beobachtet Hela die Wärme, traurig und allein. Pip sieht sie, doch sie flieht. Er ahnt: Sie ist nicht böse. Sie ist einsam.",
    run: async c => {
      c.hud(7, [6]);
      const pip = c.actor("pip", { x: 150, y: 470 }), cows = [E(c, "🐄", 560, 470, 190, "Kuh"), E(c, "🐄", 700, 470, 190, "Kuh")], bl = c.actor("blitzi", { x: 300, y: 470, s: .8 });
      cows.forEach(k => k.turn(true));
      await c.narr("Im Wichtel-Stall gibt es Kühe, Lichterketten und viel zu wenig Steckdosen.");
      await pip.say("Alles ist festlich geschmückt. Nur eine Lichterkette will nicht leuchten.");
      await bl.say("Vielleicht, weil du sie rückwärts angeschlossen hast.");
      const sp = c.actor("spark", { x: 480, y: 80, s: .8 }); c.sfx("whoosh"); await sp.to({ x: 620, y: 360, s: .4 }, 900, "fly"); sp.hide(60);
      c.flash("#ffe9b0"); c.sfx("chime"); c.burst(620, 350, ["#ff4d6d", "#ffd23f", "#3ddc84", "#4da6ff"], 40, 200);
      await c.narr("Plötzlich begann der ganze Stall zu leuchten. Rot, Gelb, Grün, Blau. Sogar die Kühe schimmerten.");
      cows.forEach(k => k.jump(40));
      await pip.jump(60); pip.mood("h"); await pip.say("Der achte Funke steckt in der Lichterkette! Wie wunderschön!");
      await bl.say("Das nächste Mal bitte nicht so viel Strom.");
      await c.wait(400);
      const hela = c.actor("hela", { x: 880, y: 360, s: 1.7 }); hela.mood("s"); hela.el.style.opacity = .9; c.camTo(860, 250, 1.8, 2000);
      await c.narr("Draußen vor dem kleinen Fenster stand jemand. Sehr still, sehr weit weg von all dem Licht.");
      await hela.say("So hell. So warm. Alle sind beisammen, und niemand sieht mich an.");
      c.burst(880, 330, ["#bfe6ff", "#fff"], 14, 60);
      await c.wait(1000); await pip.to({ x: 780 }, 800); pip.mood("s");
      await pip.say("Hela? Bist du das? Hallo?!");
      await hela.hide(500); c.burst(880, 360, ["#bfe6ff", "#fff"], 30, 120);
      await c.camReset(1200);
      pip.mood("n"); await pip.say("Sie hat kurz geweint, glaube ich. Eine kleine Träne, ganz gefroren.");
      await bl.say("Eine Frostkönigin, die weint? Das ist neu.");
      await pip.say("Ich glaube, sie ist gar nicht böse. Sie ist einsam.");
      await c.collect(8, sp);
      await c.narr("Funke Nummer acht. Und eine Frage, die bleibt: Wer lädt eine Frostkönigin zum Fest ein?");
    } });

  // ---------- 9 ----------
  S(9, { t: "Weihnachtsmarkt-Gefühl", bg: "village", sum: "Auf dem Weihnachtsmarkt wird ein Funke in gebrannten Mandeln zum Jagdziel. Pip rast mit einem Fahrrad über Buden und Dächer und lernt: Bremsen ist überbewertet.",
    run: async c => {
      c.snow(true); c.hud(8, [6]);
      const pip = c.actor("pip", { x: 90, y: 470 });
      await c.narr("Gebrannte Mandeln, heißer Punsch, Lichterglanz. Auf dem Weihnachtsmarkt ist Pip im Himmel. Und im Weg.");
      await pip.say("Ich rieche gebrannte Mandeln. Und einen Funken. Es sind die Mandeln!");
      const nuts = E(c, "🥜", 820, 470, 80, "Mandeln"), bike = E(c, "🚲", 200, 478, 105, "Fahrrad");
      await pip.say("Da vorne! Ein Fahrrad. Perfekt. Ich bin noch nie Fahrrad gefahren, aber wie schwer kann das sein?");
      await c.par(pip.to({ x: 200, y: 450 }, 600, "stay"), bike.pop());
      await pip.say("Los geht's!");
      c.look("speed", true);
      await c.par(pip.to({ x: 520, y: 450 }, 1200, "fly"), bike.to({ x: 520, y: 478 }, 1200, "fly"));
      await pip.say("Wo sind die Bremsen? Wo sind die Bremsen? WO SIND DIE BREMSEN?");
      await c.par(pip.to({ x: 620, y: 330 }, 800, "fly"), bike.to({ x: 620, y: 360 }, 800, "fly"));
      pip.tilt(-18, 400); c.sfx("whoosh"); await c.par(pip.to({ x: 740, y: 250 }, 700, "fly"), bike.to({ x: 740, y: 280 }, 700, "fly"));
      await pip.say("Ich fliege! Über die Buden! Ich bin der erste Wichtel auf zwei Rädern in der Luft!");
      await c.par(pip.to({ x: 830, y: 440 }, 900, "fly"), bike.to({ x: 830, y: 470 }, 900, "fly"));
      pip.tilt(0, 100); c.sfx("crash"); c.shake(600); nuts.shake(); c.burst(820, 440, ["#c88a3a", "#ffd23f"], 40, 200);
      const stall = E(c, "🎪", 700, 470, 200, "Bude"); stall.hide(1200);
      pip.mood("s"); await pip.say("Ich glaube, ich habe eine Bude umgefahren.");
      await nuts.say("(rattelt vor sich hin, aber es glimmt von innen)");
      await c.look("speed", false);
      await pip.to({ x: 690 }, 600); pip.mood("h");
      const sp = c.actor("spark", { x: 820, y: 400, s: .7 }); await sp.to({ x: 780, y: 270, s: 1.2 }, 900, "fly");
      await pip.say("Die Mandeln waren unbeschädigt. Der Funke auch. Nur die Bude… ich zahle es später ab. In Plätzchen.");
      await c.collect(9, sp);
      await c.narr("Funke Nummer neun. Und ein Rechnungsbrief vom Marktbudenverein.");
    } });

  // ---------- 10 ----------
  S(10, { t: "Zehn Türchen offen", bg: "desert", sum: "Der zehnte Funke führt in eine Wüste. Hela folgt Pip und taucht aus einer Düne auf. Die beiden sprechen zum ersten Mal wirklich miteinander: Wärme gehört denen, die sie festhalten? Oder denen, die sie teilen?",
    run: async c => {
      c.hud(9, [6]);
      const pip = c.actor("pip", { x: 150, y: 480 }), bl = c.actor("blitzi", { x: 70, y: 490, s: .8 });
      await c.narr("Zehn Türchen sind offen. Und Funke Nummer zehn liegt dort, wo man ihn am wenigsten erwartet: mitten in der Wüste.");
      await pip.say("Ich bin ein Nordpol-Wichtel. Ich gehöre in den Schnee. Warum ist mir so heiß?");
      await bl.say("Ich glaube, ich bekomme einen Sonnenbrand auf dem Geweih.");
      c.burst(150, 400, ["#7ad1ff"], 8, 40); await c.par(pip.to({ x: 420 }, 1700), bl.to({ x: 300 }, 1700));
      await pip.say("Ich sehe da etwas funkeln. Auf der Düne. Wie Eis in der Sonne.");
      c.sfx("freeze"); c.burst(700, 400, ["#bfe6ff", "#fff"], 30, 140);
      const cr = E(c, "💎", 700, 470, 90, "Eiskristall"); cr.pop(); const sp = c.actor("spark", { x: 700, y: 400, s: .8 });
      await pip.to({ x: 600 }, 1000); c.camTo(700, 380, 1.4, 1500);
      c.shake(400); const hela = c.actor("hela", { x: 780, y: 480, s: 1.1 }); c.flash("#bfe6ff"); c.sfx("freeze"); c.burst(780, 400, ["#bfe6ff", "#fff"], 40, 180);
      await hela.say("Du bist mir gefolgt.");
      await pip.say("Ich dachte, du folgst uns. Du bist ja bis in die Wüste gekommen.");
      hela.mood("a"); await hela.say("Du bist der Wichtel, der alles zerbricht.");
      pip.mood("s"); await pip.say("…Ja. Das stimmt. Ich habe den Stern fallen lassen. Es tut mir wirklich leid.");
      hela.mood("n"); await hela.say("Du hast es nicht abgestritten.");
      await pip.say("Warum sollte ich lügen? Es war mein Fehler. Ich will ihn nur wieder gutmachen.");
      hela.mood("s"); await hela.say("Wärme gehört denen, die sie festhalten. Alle anderen verlieren sie ohnehin.");
      pip.mood("n"); await pip.say("Ich glaube, sie gehört denen, die sie teilen. Sonst wird sie nur kalt.");
      await hela.say("…");
      await c.wait(800); c.sfx("sad"); c.burst(780, 420, ["#bfe6ff", "#fff"], 18, 80);
      await hela.hide(900); c.burst(780, 460, ["#bfe6ff"], 30, 150);
      await c.camReset(1200);
      await pip.say("Sie ist gegangen, ohne den Funken mitzunehmen. Obwohl sie ihn so leicht hätte nehmen können.");
      await bl.say("Das ist ein gutes Zeichen. Glaube ich.");
      await sp.to({ x: 560, y: 300, s: 1.2 }, 900, "fly");
      await c.collect(10, sp);
      await c.narr("Funke Nummer zehn. Und die Wüste war ein klein wenig kühler geworden.");
    } });

  // ---------- 11 ----------
  S(11, { t: "Zahlenzauber", bg: "road", sum: "Ein Wettrennen im Dunkeln: Pip auf seinem Schlitten, Hela auf Eiskufen. In einer Kurve schleudert Hela fast in den Abgrund. Pip hilft ihr, ohne zu zögern, und Hela versteht die Welt nicht mehr.",
    run: async c => {
      c.snow(true); c.hud(10, [6]);
      const pip = c.actor("pip", { x: 120, y: 470 }), sl = E(c, "🛷", 120, 478, 140, "Schlitten");
      await c.narr("Ein Funke rast durch die Nacht. Pip folgt ihm auf dem Schlitten. Und er ist nicht allein.");
      await pip.say("Das ist der Zahlenzauber. Je schneller man in die Kurve geht, desto mehr Punkte gibt es. Oder desto mehr Zähne fehlen.");
      const hela = c.actor("hela", { x: 120, y: 420, s: .9 }); hela.el.style.zIndex = 5; const ice = E(c, "⛸️", 120, 430, 120, "Eisschlitten");
      await hela.say("Ein Wettrennen, Wichtel? Wenn du verlierst, bekomme ich den Funken.");
      await pip.say("Und wenn ich gewinne, redest du mit mir. Einfach so. Ohne Eis.");
      await c.sfx("whoosh"); c.look("speed", true);
      await c.par(pip.to({ x: 500 }, 1500, "fly"), sl.to({ x: 500 }, 1500, "fly"), hela.to({ x: 560, y: 410 }, 1500, "fly"), ice.to({ x: 560, y: 420 }, 1500, "fly"));
      sl.tilt(-22, 400); pip.tilt(-14, 400); await c.par(pip.to({ x: 740, y: 480 }, 1000, "fly"), sl.to({ x: 740, y: 486 }, 1000, "fly"));
      sl.tilt(0, 300); pip.tilt(0, 300);
      ice.tilt(50, 300); c.sfx("freeze"); await c.par(hela.to({ x: 860, y: 340 }, 900, "fly"), ice.to({ x: 860, y: 350 }, 900, "fly"));
      c.look("speed", false); hela.mood("s"); await hela.say("Ich verliere die Kontrolle! Der Abgrund!");
      pip.mood("s"); await pip.say("HELA!");
      await c.par(pip.to({ x: 840, y: 440 }, 700, "fly"), sl.to({ x: 840, y: 446 }, 700, "fly"));
      c.shake(500); c.sfx("thump"); ice.tilt(0, 400); await c.par(hela.to({ x: 840, y: 420 }, 700, "fly"), ice.to({ x: 840, y: 430 }, 700, "fly"));
      await c.wait(600); pip.mood("n");
      await pip.say("Geht's dir gut? Nichts gebrochen?");
      hela.mood("n"); await hela.say("Du hast mich gerettet. Obwohl ich dir den Funken wegnehmen wollte?");
      await pip.say("Naja, du hast ja das Rennen verloren, weil ich dir geholfen habe. Also unentschieden. Das zählt nicht.");
      await hela.say("Warum hilfst du mir? Obwohl ich…");
      await pip.say("Weil man das so macht. Wenn jemand fällt, hilft man ihm hoch.");
      hela.mood("s"); await hela.say("Das hat… sonst noch nie jemand getan.");
      const sp = c.actor("spark", { x: 700, y: 440, s: .7 }); await sp.to({ x: 560, y: 320, s: 1.2 }, 900, "fly");
      await hela.say("Nimm ihn. Ich habe ihn nicht verdient.");
      await c.collect(11, sp);
      await c.narr("Funke Nummer elf. Und zum ersten Mal ein ganz leises Danke aus dem Mund einer Frostkönigin.");
    } });

  // ---------- 12 ----------
  S(12, { t: "Halbzeit!", bg: "ice", bgArg: [true], sum: "Halbzeit! In Helas Eishöhle toben niedliche Frostmonster. In einer Erinnerung erfährt Pip die Wahrheit: Hela wurde früher von den Wichteln gemieden und nie zum Fest eingeladen.",
    run: async c => {
      c.hud(11, [6]);
      const pip = c.actor("pip", { x: 140, y: 470 }), hela = c.actor("hela", { x: 780, y: 470, s: 1.2 });
      await c.narr("Halbzeit im Advent. Elf Funken sind gerettet. Einer ist verloren. Und ein neuer Ort wartet: Helas Eishöhle.");
      await c.par(pip.to({ x: 520 }, 1800)); hela.mood("s");
      await hela.say("Da wir schon hier sind, kannst du auch meine Freunde kennenlernen. Sie sind etwas schüchtern.");
      const mons = [E(c, "👾", 260, 440, 90, "Frostmonster"), E(c, "🐙", 340, 450, 110, "Frostmonster"), E(c, "👹", 600, 440, 96, "Frostmonster"), E(c, "🦑", 700, 450, 100, "Frostmonster")];
      mons.forEach((m, i) => { m.jump(30 + i * 8); });
      await pip.say("Die sind ja niedlich! Gar nicht gruselig! Wer ist das mit den Tentakeln?");
      await hela.say("Das ist Pünktchen. Und der da ist Frost-Herbert. Ich habe sie aus Schnee gebaut. Damit hier jemand ist.");
      await pip.say("Wir spielen Memory! Wer findet zuerst zwei gleiche Monster?");
      await c.wait(500);
      for (const [i, j] of [[0, 3], [1, 2]]) { mons[i].jump(40); mons[j].jump(40); await c.wait(300); c.sfx("chime"); c.burst(mons[i].x, mons[i].y - 60, "#ffd23f", 10, 50); }
      pip.mood("h"); await pip.say("Zwei Paare! Du bist richtig gut darin.");
      hela.mood("h"); await hela.say("Ich hatte viel Zeit zum Üben.");
      hela.mood("s"); await hela.say("Soll ich dir zeigen, warum ich hier lebe?");
      await c.fade(1, 900); c.look("sepia", true); await c.bg("pole", 10); mons.forEach(m => m.hide(1)); pip.hide(1); hela.hide(1);
      c.snow(true); await c.fade(0, 900);
      await c.narr("Vor langer Zeit. Hela war die Hüterin des Wunschsterns. Sie polierte ihn jeden Abend, damit er für alle leuchtete.");
      const young = c.actor("hela", { x: 220, y: 470, s: .8 }); young.mood("h"); const w1 = c.actor("pip", { x: 640, y: 470, s: .8, hat: "#d6263b", coat: "#2f8f5b" }), w2 = c.actor("pip", { x: 740, y: 470, s: .8, hat: "#4da6ff", coat: "#ffd23f" });
      await young.say("Ich habe den Stern für das Fest poliert! Darf ich mitkommen?");
      w1.mood("s"); await w1.say("Brr! Wo sie hingeht, wird es kalt. Schnell weg!");
      w2.mood("a"); await w2.say("Sie macht alle Plätzchen steif. Die Suppe gefriert auch schon!");
      await c.par(w1.to({ x: 1100 }, 1100), w2.to({ x: 1200 }, 1300));
      young.mood("s"); c.sfx("sad"); await young.say("…Niemand hat mich gefragt, ob ich mitfeiern möchte.");
      await young.to({ x: 100 }, 1800, "glide");
      await c.fade(1, 900); c.look("sepia", false); await c.bg("ice", 10, true); young.hide(1); w1.hide(1); w2.hide(1); await c.fade(0, 900);
      const pip2 = c.actor("pip", { x: 480, y: 470 }), h2 = c.actor("hela", { x: 780, y: 470, s: 1.2 }); h2.mood("s"); pip2.mood("s");
      await pip2.say("Ich wusste nicht… dass sie dich einfach stehen gelassen haben. Das war gemein von uns Wichteln.");
      await h2.say("Es ist lange her. Ich habe aufgehört, darauf zu warten.");
      await pip2.say("Dann fangen wir von vorn an. Ab sofort bist du eingeladen. Zu allem.");
      await h2.say("…Das glaube ich erst, wenn es wirklich so ist.");
      const sp = c.actor("spark", { x: 330, y: 400, s: .8 }); await c.par(sp.to({ x: 480, y: 300, s: 1.3 }, 900, "fly"));
      await c.collect(12, sp);
      await c.narr("Funke Nummer zwölf. Und ein Versprechen, das noch gehalten werden muss.");
    } });

  // ---------- 13 ----------
  S(13, { t: "Schwung holen", bg: "lake", sum: "Auf dem gefrorenen See lädt Pip Hela zu einer Rutschpartie ein. Hela lehnt ab, fährt aber doch heimlich mit. Als das Eis bricht, rettet sie ihn mit einer Eisbrücke und behauptet, es sei ein Versehen gewesen.",
    run: async c => {
      c.hud(12, [6]);
      const pip = c.actor("pip", { x: 120, y: 480 }), hela = c.actor("hela", { x: 780, y: 470, s: 1.1 }); c.snow(true);
      await c.narr("Der große See. Er ist zugefroren, spiegelglatt und ideal zum Schwungholen.");
      await pip.to({ x: 300 }, 1200); hela.turn(true);
      await pip.say("Hela! Komm mit! Wir rutschen über den See, Motorschlitten und so. Ich habe zwei.");
      await hela.say("Ich feiere nicht.");
      await pip.say("Das ist kein Fest, das ist eine Rutschpartie. Da muss man nicht feiern. Man muss nur kreischen.");
      hela.mood("s"); await hela.say("…Ich überlege es mir. Vielleicht.");
      const bike = E(c, "🏍️", 300, 480, 130, "Motorschlitten"); await c.par(pip.to({ x: 300, y: 460 }, 300, "stay"));
      c.sfx("whoosh"); c.look("speed", true); await c.par(pip.to({ x: 640 }, 1400, "fly"), bike.to({ x: 640 }, 1400, "fly"));
      const h2 = E(c, "🏍️", 640, 490, 120, "Motorschlitten"); await hela.to({ x: 680, y: 470 }, 900, "glide");
      await pip.say("Ha! Du fährst ja doch mit!");
      await hela.say("Ich fahre nur zufällig in dieselbe Richtung.");
      c.sfx("crash"); c.shake(700); c.look("speed", false);
      const crk = E(c, "🕳️", 800, 500, 120, "Eisloch"); crk.pop();
      pip.mood("s"); await c.par(pip.to({ x: 800, y: 530 }, 600, "stay"), bike.to({ x: 800, y: 540 }, 600, "stay"));
      await pip.say("Das Eis bricht! Hilfe! Ich kann nicht schwimmen! Ich bin ein Wichtel, kein Pinguin!");
      await hela.to({ x: 740, y: 470 }, 500, "glide"); c.sfx("freeze"); c.flash("#bfe6ff");
      const br = E(c, "🧊", 800, 540, 150, "Eisbrücke"); br.pop(); c.burst(800, 520, ["#bfe6ff", "#fff"], 40, 170);
      await pip.to({ x: 760, y: 470 }, 700, "fly"); bike.hide(1);
      pip.mood("h"); await pip.say("Du hast mich gerettet!");
      hela.mood("a"); await hela.say("Das war ein Versehen. Meine Hand ist abgerutscht.");
      await pip.say("Dann ist deine Hand wirklich sehr, sehr gut im Abrutschen. Danke, Hela.");
      hela.mood("h"); await hela.say("Sag das nicht noch einmal. Sonst… sonst gewöhne ich mich daran.");
      const sp = c.actor("spark", { x: 800, y: 530, s: .7 }); await sp.to({ x: 600, y: 300, s: 1.2 }, 900, "fly");
      await c.collect(13, sp);
      await c.narr("Funke Nummer dreizehn. Und die erste Rutschpartie der Frostkönigin.");
    } });

  // ---------- 14 ----------
  S(14, { t: "Schleim-Treffer", bg: "inside", bgArg: ["#1f4f7a"], sum: "In der Eishalle spielt die Truppe Schleim-Basketball. Ein Wurf geht schief, und ausgerechnet Hela bekommt die volle Ladung ab. Sie lacht. Zum ersten Mal.",
    run: async c => {
      c.hud(13, [6]);
      const pip = c.actor("pip", { x: 150, y: 470 }), karl = c.actor("karl", { x: 330, y: 470, s: .9 }), bl = c.actor("blitzi", { x: 520, y: 470, s: .8 }), hoop = E(c, "🏀", 800, 250, 70, "Korb");
      await c.narr("In der Eishalle spielen sie Schleim-Basketball. Die Regeln sind einfach: Wer trifft, gewinnt. Wer nicht trifft, wird nass.");
      await karl.say("Ich habe den Schleimball! Pass auf, Pip! Ein Wurf, so elegant wie ein Eiszapfen!");
      const slime = E(c, "🟢", 330, 400, 60, "Schleim");
      await slime.to({ x: 700, y: 180 }, 900, "fly"); c.sfx("boing");
      await pip.say("Daneben! Das war nicht mal in der Nähe!");
      const hela = c.actor("hela", { x: 940, y: 470, s: 1.1 }); await hela.to({ x: 800, y: 470 }, 1200, "glide");
      await hela.say("Was macht ihr da?");
      await slime.to({ x: 800, y: 380, s: 1.6 }, 600, "fly"); c.sfx("crash"); c.burst(800, 380, ["#6aff6a", "#2fcf2f"], 40, 160); c.shake(400);
      hela.mood("s"); await hela.shake();
      await c.wait(900);
      pip.mood("s"); karl.mood("s"); bl.mood("s");
      await pip.say("Oh nein. Hela, das… das war nicht mit Absicht.");
      await c.wait(900); hela.mood("h"); c.sfx("happy");
      await hela.say("Hihihi… Haha! Hahahaha!");
      await hela.jump(40); c.burst(800, 330, ["#ffd23f", "#bfe6ff", "#fff"], 40, 220);
      pip.mood("h"); await pip.say("Du kannst lachen!");
      hela.mood("a"); await hela.say("Das nimmst du sofort zurück. Das habe ich nie getan.");
      hela.mood("h"); await hela.say("…Wirf noch einmal.");
      await karl.say("Mit Vergnügen! Diesmal ziele ich auf dich!");
      const sp = c.actor("spark", { x: 700, y: 170, s: .8 }); await sp.to({ x: 560, y: 300, s: 1.2 }, 900, "fly");
      await bl.say("Hat jemand den Funken gesehen? Er hat gerade getroffen. Mitten in den Korb.");
      await c.collect(14, sp);
      await c.narr("Funke Nummer vierzehn. Und ein Lachen, das lange gefehlt hat.");
    } });

  // ---------- 15 ----------
  S(15, { t: "Stapelzeit", bg: "inside", bgArg: ["#6a2e5a"], sum: "Pip und Hela bauen einen Turm aus Geschenken. Als er wackelt, hält Hela ihn mit Eis. Und der Funke auf der Spitze taut etwas in ihr auf. Im Fenster beobachtet sie ein schwarzer Vogel.",
    run: async c => {
      c.hud(14, [6]);
      const pip = c.actor("pip", { x: 200, y: 470 }), hela = c.actor("hela", { x: 760, y: 470, s: 1.1 });
      await c.narr("Geschenke stapelt man am besten in der richtigen Reihenfolge. Das weiß jeder Wichtel. Und jede Frostkönigin, die gern aufräumt.");
      await hela.say("Die schweren zuerst. Dann die mittleren. Dann die kleinen. Und oben eine Schleife.");
      await pip.say("Ich habe die kleinen zuerst gestapelt. Es sieht trotzdem gut aus.");
      const gifts = ["🎁", "🎁", "🎁", "🎁", "🎁"].map((e, i) => E(c, e, 480, 470, 130 - i * 14, "Geschenk"));
      for (let i = 0; i < 5; i++) { await c.par(gifts[i].to({ x: 480 + (i % 2) * 6 - 3, y: 470 - i * 80 }, 600, "fly")); c.sfx("thump"); }
      await c.wait(400);
      await pip.say("Fünf Stockwerke! Wir sind ein Team, oder? Wir bauen ein Weihnachtsgeschenk-Hochhaus!");
      c.sfx("boing"); c.shake(300); gifts.forEach((g, i) => g.tilt(i % 2 ? 12 : -12, 300));
      pip.mood("s"); await pip.say("Der Turm wackelt! Er kippt! Alle Geschenke!");
      hela.mood("n"); await hela.to({ x: 600 }, 300, "glide"); c.sfx("freeze"); c.flash("#bfe6ff"); gifts.forEach(g => g.tilt(0, 200)); c.burst(480, 300, ["#bfe6ff", "#fff"], 50, 200);
      await c.wait(700); pip.mood("h");
      await pip.say("Du hast ihn mit Eis festgehalten! Er steht!");
      const sp = c.actor("spark", { x: 480, y: 110, s: .6 }); await sp.to({ x: 480, y: 70, s: 1 }, 600, "fly");
      hela.mood("s"); await hela.say("Der Funke oben… ich habe ihn berührt. Und meine Finger… sie tauen.");
      c.camTo(600, 320, 1.8, 1500); c.burst(600, 330, ["#ffd9a0", "#fff"], 18, 40);
      await hela.say("Es ist warm. Es ist wirklich warm. Und es tut nicht weh.");
      await pip.say("Weil du es nicht festhältst. Du hast es nur kurz berührt. Wärme muss man weitergeben, sonst wird sie sauer.");
      await c.camReset(1200);
      const raven = c.actor("graupel", { x: 900, y: 150, s: .8 }); raven.el.style.filter = "brightness(.55)"; raven.flip = true; raven.place();
      await c.narr("Und draußen vor dem Fenster saß ein schwarzer Vogel. Er hatte alles gesehen. Und er war gar nicht erfreut.");
      await raven.say("Krah. Das wird die Majestät bereuen.");
      await raven.hide(600);
      await c.collect(15, sp);
      await c.narr("Funke Nummer fünfzehn. Und ein Schatten, der näher kam.");
    } });

  // ---------- 16 ----------
  S(16, { t: "Winterkampf", bg: "road", sum: "Graupel, Helas Frostrabe, schickt seine Frostgarde gegen Pip. Der Rabe flüstert Hela ein, die Wichtel würden über sie lachen. Pip beweist ihr das Gegenteil und gewinnt den Kampf mit Freundschaft statt Fäusten.",
    run: async c => {
      c.snow(true); c.hud(15, [6]);
      const pip = c.actor("pip", { x: 150, y: 470 }), karl = c.actor("karl", { x: 70, y: 470, s: .9 }), hela = c.actor("hela", { x: 800, y: 470, s: 1.1 });
      await c.narr("Die Straße zum Eispalast. Schneewehen, Dunkelheit und plötzlich ein Krächzen.");
      const g = c.actor("graupel", { x: 700, y: 180, s: 1.3 }); await g.say("Majestät, seht Euch das an. Ein Wichtel, der es wagt, Euer Reich zu betreten.");
      hela.mood("s"); await hela.say("Graupel. Er will doch nur spielen.");
      await g.say("Ein Wichtel will nie nur spielen. Er will lachen. Über Euch. Wie damals.");
      pip.mood("a"); await pip.say("Das stimmt nicht! Ich lache nicht über Hela. Ich lache mit ihr!");
      await g.say("Frostgarde! Antreten!");
      const guards = [0, 1, 2].map(i => E(c, "⛄", 800 + i * 60, 470 - (i % 2) * 14, 100, "Frostgarde"));
      guards.forEach(x => x.turn(true));
      await c.par(...guards.map((x, i) => x.to({ x: 420 + i * 70 }, 1300, "fly")));
      await karl.say("Hey! Das sind meine Cousins! Äh, Frostgarde, hört mal, wir sind alle aus Schnee!");
      c.sfx("crash"); c.shake(500); await c.par(karl.to({ x: 330 }, 500), guards[0].to({ x: 400 }, 500)); c.burst(380, 430, ["#fff"], 30, 130);
      await guards[0].shake(); guards[0].hide(300);
      pip.mood("a"); await pip.say("Wir wollen nicht kämpfen! Wir wollen nur reden!");
      await g.say("Reden? Wichtel reden nur, bis sie wieder lachen. Fragt Eure Majestät.");
      const hel = hela; hel.mood("s"); await hel.say("Graupel, es reicht. Ich glaube… er meint es wirklich ernst.");
      await g.say("Majestät, Wärme macht weich. Wärme macht schwach. Wollt Ihr schwach sein, wenn Euch erneut jemand verlässt?");
      hel.mood("a"); await hel.say("Nein. Ich will nicht mehr allein sein. Aber ich will auch nicht mehr kämpfen.");
      await pip.to({ x: 560 }, 1000); pip.mood("h");
      await pip.say("Du musst nicht kämpfen. Ich stelle mich einfach neben dich. Dann sind wir zu zweit.");
      await hel.say("…");
      guards.slice(1).forEach(x => x.hide(500)); c.sfx("chime");
      await g.say("Krah. Das war ein Fehler, Wichtel.");
      await g.to({ x: 1100, y: 100 }, 1100, "fly");
      const sp = c.actor("spark", { x: 500, y: 450, s: .7 }); await sp.to({ x: 480, y: 280, s: 1.3 }, 900, "fly");
      await c.collect(16, sp);
      await c.narr("Funke Nummer sechzehn. Und ein Rabe, der sich nicht geschlagen gab.");
    } });

  // ---------- 17 ----------
  S(17, { t: "Truppenverstärkung", bg: "village", sum: "Pip trommelt das ganze Dorf zusammen. Viele kleine Wichtel verschmelzen zu einem einzigen Riesen. Zusammen ist man stärker, und manchmal sehr, sehr groß.",
    run: async c => {
      c.snow(true); c.hud(16, [6]);
      const pip = c.actor("pip", { x: 480, y: 470 });
      await c.narr("Graupel wird nicht aufgeben. Also braucht Pip Hilfe. Viel Hilfe.");
      await pip.say("Wichtel des Nordpols! Hört mir zu! Wir müssen zusammenhalten, wenn der Rabe wiederkommt!");
      const cols = [["#d6263b", "#2f8f5b"], ["#4da6ff", "#ffd23f"], ["#ff8a1f", "#7a3aff"], ["#3ddc84", "#d6263b"]], el2 = cols.map((k, i) => c.actor("pip", { x: i % 2 ? 1020 : -60, y: 470 + (i % 2) * 10, s: .6, hat: k[0], coat: k[1] }));
      await c.par(...el2.map((e, i) => e.to({ x: 200 + i * 170 }, 1300 + i * 150)));
      await pip.say("Also gut. Ihr seid viele, aber jeder für sich ist klein. Wir müssen uns verbinden.");
      await c.par(...el2.map((e, i) => e.to({ x: 480 + (i - 1.5) * 20 }, 1200)));
      c.sfx("whoosh"); c.flash("#fff");
      el2.forEach(e => e.hide(100));
      const big = c.actor("pip", { x: 480, y: 470, s: 2, hat: "#ffd23f", coat: "#ff8a1f", name: "Riesen-Wichtel" }); big.pop(); c.shake(400); c.sfx("thump"); c.burst(480, 400, ["#ffd23f", "#fff", "#ff8a1f"], 50, 260);
      pip.mood("s"); await pip.say("Ich glaube, das war nicht ganz der Plan. Aber es ist beeindruckend.");
      await big.say("HALLO PIP. WIR SIND JETZT ZUSAMMEN SEHR GROSS.");
      await pip.say("Fantastisch. Bitte tritt nicht auf meine Mütze.");
      await big.say("ICH KANN DIE WOLKEN ZÄHLEN. ES SIND SIEBEN.");
      const sp = c.actor("spark", { x: 600, y: 200, s: .7 }); c.camTo(480, 280, 1.2, 1500);
      await big.say("UND ICH SEHE EINEN FUNKEN IN MEINEM OHR.");
      await pip.say("Das nenne ich Teamarbeit. Der Funke war in einem Wichtelohr. Von uns allen.");
      await sp.to({ x: 560, y: 250, s: 1.3 }, 900, "fly"); await c.camReset(1000);
      await c.collect(17, sp);
      await c.narr("Funke Nummer siebzehn. Und eine Armee aus Freunden. Bei der niemand genau wusste, wer wen mitgebracht hatte.");
    } });

  // ---------- 18 ----------
  S(18, { t: "Kugeln!", bg: "road", sum: "Der Funke steckt in einer rollenden Weihnachtskugel. Pip und Blitzi hetzen hinterher, bis die Kugel vor dem Tor des Eispalastes liegt. Graupel verschließt es. Die Eishalle bleibt zu.",
    run: async c => {
      c.snow(true); c.hud(17, [6]);
      const pip = c.actor("pip", { x: 100, y: 470 }), bl = c.actor("blitzi", { x: 80, y: 470, s: .8 }); const ball = E(c, "🔴", 500, 470, 90, "Kugel");
      await c.narr("Weihnachtskugeln fallen normalerweise vom Baum. Diese hier rollt allein und viel zu schnell.");
      const sp = c.actor("spark", { x: 500, y: 410, s: .5 }); sp.fade(.9);
      await pip.say("Das ist sie! Die Kugel mit dem achtzehnten Funken! Aufhalten!");
      await c.par(ball.to({ x: 900 }, 1800, "fly"), sp.to({ x: 900, y: 420 }, 1800, "fly"), pip.to({ x: 500 }, 1800), bl.to({ x: 380 }, 1800));
      await bl.say("Sie ist zu schnell! Sie rollt über die Schlucht!");
      c.look("speed", true); await c.par(ball.to({ x: 600, y: 560 }, 700, "fly"), sp.to({ x: 600, y: 560 }, 700, "fly"));
      await pip.say("Sie fällt! Nein, sie springt!");
      await c.par(ball.to({ x: 780, y: 380 }, 700, "fly"), sp.to({ x: 780, y: 380 }, 700, "fly"), pip.to({ x: 660, y: 470 }, 700), bl.to({ x: 560, y: 470 }, 700));
      c.look("speed", false);
      await c.par(ball.to({ x: 890, y: 460 }, 600, "fly"), sp.to({ x: 890, y: 460 }, 600, "fly")); c.sfx("thump");
      const gate = E(c, "🏰", 900, 480, 280, "Tor"); gate.pop();
      const g = c.actor("graupel", { x: 880, y: 140, s: 1.2 }); g.turn(true);
      await g.say("Das Tor schließt sich. Auf Befehl der Frostkönigin.");
      pip.mood("a"); await pip.say("Das glaube ich nicht. Hela würde das nicht tun.");
      await g.say("Sie hat sich entschieden. Hier ist kein Platz für Wichtel.");
      c.sfx("crash"); c.shake(700); gate.shake();
      bl.mood("a"); await bl.say("Er lügt. Ich rieche es.");
      await pip.say("Pass auf, Rabe. Wir kommen wieder. Und dann ist das Tor ganz schnell auf.");
      await g.hide(500);
      await ball.shake(); await sp.to({ x: 700, y: 300, s: 1.1 }, 900, "fly");
      await c.collect(18, sp);
      await c.narr("Funke Nummer achtzehn. Und ein Tor, das sich nur von innen öffnen ließ.");
    } });

  // ---------- 19 ----------
  S(19, { t: "Winterfahrt", bg: "road", sum: "Eine wilde Autojagd zum Palast: Pip und Blitzi im Wagen, Graupels Eisautos hinterher. Über eine Brücke, durch einen Tunnel, mitten ins Chaos. Und am Ende steht das Tor offen.",
    run: async c => {
      c.snow(true); c.hud(18, [6]);
      const pip = c.actor("pip", { x: 100, y: 450, s: .8 }), bl = c.actor("blitzi", { x: 90, y: 450, s: .6 }); const car = E(c, "🚗", 120, 478, 190, "Wagen");
      await c.narr("Das Tor ist zu. Es gibt nur einen Weg: außen herum. Mit Vollgas.");
      await pip.say("Ich bin zwar noch nie Auto gefahren. Aber Blitzi hat gesagt, es sei wie Schlittenfahren.");
      await bl.say("Ich habe nie gesagt, dass es genauso ist. Ich habe gesagt, dass es ungefähr genauso ist.");
      c.look("speed", true); c.sfx("whoosh");
      await c.par(pip.to({ x: 420, y: 450 }, 1100, "fly"), bl.to({ x: 410, y: 450 }, 1100, "fly"), car.to({ x: 440, y: 478 }, 1100, "fly"));
      const foes = [0, 1].map(i => E(c, "🚙", -80 - i * 140, 478, 170, "Eisauto")); foes.forEach(f => f.tilt(0));
      await c.par(...foes.map((f, i) => f.to({ x: 260 - i * 120 }, 1100, "fly")));
      await pip.say("Wir werden verfolgt! Von Eisautos!");
      await bl.say("Links! Rechts! Nein, das andere Links!");
      await c.par(pip.to({ x: 700, y: 360 }, 800, "fly"), bl.to({ x: 690, y: 360 }, 800, "fly"), car.to({ x: 700, y: 400 }, 800, "fly"), ...foes.map((f, i) => f.to({ x: 560 - i * 100 }, 800, "fly")));
      car.tilt(-20, 300); c.sfx("boing"); await c.par(pip.to({ x: 860, y: 300 }, 700, "fly"), bl.to({ x: 850, y: 300 }, 700, "fly"), car.to({ x: 860, y: 340 }, 700, "fly"));
      await pip.say("Wir fliegen über die Brücke! Wir fliegen! Wir fliegen nicht mehr!");
      car.tilt(15, 200); c.look("speed", false); c.sfx("crash"); c.shake(600); await c.par(pip.to({ x: 880, y: 460 }, 700, "fly"), bl.to({ x: 870, y: 460 }, 700, "fly"), car.to({ x: 880, y: 478 }, 700, "fly"), ...foes.map(f => f.to({ x: 600, y: 520 }, 700, "fly")));
      foes.forEach(f => f.hide(800)); c.burst(700, 500, ["#bfe6ff", "#fff"], 40, 160);
      pip.mood("s"); await pip.say("Wir haben… es überlebt? Und die Eisautos?");
      await bl.say("Sind im Schnee stecken geblieben. Ich glaube, sie sind nicht sehr gut im Autofahren.");
      const sp = c.actor("spark", { x: 700, y: 430, s: .7 }); c.sfx("chime");
      await sp.to({ x: 560, y: 300, s: 1.2 }, 900, "fly");
      pip.mood("h"); await pip.say("Da liegt der Funke! Im Seitenfach! Das war er die ganze Zeit.");
      await c.collect(19, sp);
      await c.narr("Funke Nummer neunzehn. Und eine Beule im Auto, die nie wieder weggeht.");
    } });

  // ---------- 20 ----------
  S(20, { t: "Stress abbauen", bg: "ice", bgArg: [true], sum: "Hinter einer Eismauer liegen die gestohlenen Funken. Pip zerlegt sie Stein für Stein. Doch die Funken im Palast werden schwächer, denn Kälte löscht sie. Hela erkennt es, und ihr Weltbild bricht.",
    run: async c => {
      c.hud(19, [6]);
      const pip = c.actor("pip", { x: 140, y: 470 }), bl = c.actor("blitzi", { x: 70, y: 470, s: .8 });
      await c.narr("Der Palast ist nah. Doch vor dem Saal steht eine Wand aus Eis. Dick, hoch und ziemlich unfreundlich.");
      await pip.say("Wir haben nichts dabei, um sie einzureißen. Außer… diesem Ball.");
      const wall = []; for (let r = 0; r < 3; r++) for (let k = 0; k < 8; k++) wall.push(E(c, "🧊", 340 + k * 62, 300 + r * 60, 60, ""));
      const ball = E(c, "⚪", 200, 470, 40, "Ball");
      await bl.say("Breakout. Das Spiel, bei dem man sich Ärger vom Leib prellt.");
      for (let i = 0; i < 7; i++) { const w = wall[(i * 5) % wall.length]; await ball.to({ x: w.x, y: w.y + 20 }, 520, "fly"); c.sfx("thump"); c.burst(w.x, w.y, ["#bfe6ff", "#fff"], 12, 60); w.hide(150); await ball.to({ x: 200 + i * 40, y: 470 }, 360, "fly"); }
      wall.forEach((w, i) => { if (i % 2) w.hide(300 + i * 30); });
      await c.wait(800); wall.forEach(w => w.hide(10));
      await bl.say("Geschafft. Mit nur sieben Schlägen. Das war fast zu einfach.");
      await c.bg("ice", 700, true);
      const hela = c.actor("hela", { x: 730, y: 470, s: 1.2 }), g = c.actor("graupel", { x: 840, y: 200, s: 1 });
      const lamps = [E(c, "✨", 640, 320, 56, "Funke"), E(c, "✨", 700, 280, 56, "Funke"), E(c, "✨", 760, 320, 56, "Funke")];
      lamps.forEach((l, i) => l.fade(.5 - i * .1)); await pip.to({ x: 500 }, 1200);
      await pip.say("Das sind sie! Die gestohlenen Funken! Aber… warum sind sie so grau?");
      hela.mood("s"); await hela.say("Ich habe sie nur gewärmt. Mit meiner Nähe. Sie sollten doch glücklich sein, bei mir.");
      await g.say("Sie schlafen nur, Majestät. Das ist ein ganz normales Verhalten.");
      await pip.say("Sie schlafen nicht, Hela. Sie sterben. Kälte löscht sie aus. Ich habe es gesehen, bei jedem Funken, den wir gerettet haben.");
      hela.mood("s"); await hela.say("…Aber ich wollte nur ein wenig Licht. Nur für mich.");
      await c.wait(700); await lamps[2].to({ x: 760, y: 360 }, 800, "stay"); lamps[2].fade(.15);
      await g.say("Er lügt. Er will Euch den Rest wegnehmen.");
      hela.mood("a"); await hela.say("Graupel. Sei still.");
      const sp = c.actor("spark", { x: 700, y: 450, s: .7 }); await sp.to({ x: 560, y: 290, s: 1.2 }, 900, "fly");
      await pip.say("Das hier ist deiner, oder? Der letzte, den ich fand. Er ist noch warm. Er möchte nach Hause.");
      await c.collect(20, sp);
      await c.narr("Funke Nummer zwanzig. Und eine Königin, die zum ersten Mal begriff, was sie getan hatte.");
    } });

  // ---------- 21 ----------
  S(21, { t: "Längste Nacht", bg: "roofs", sum: "In der längsten Nacht flieht Graupel mit den schwindenden Funken über die Dächer. Hela stellt sich gegen ihn. Pips ruhige Hand trifft mit einem Schneeball. Und Hela bringt den sechsten Funken zurück.",
    run: async c => {
      c.snow(true); c.hud(20, [6]);
      const pip = c.actor("pip", { x: 120, y: 420, s: .9 }), bl = c.actor("blitzi", { x: 60, y: 420, s: .7 });
      await c.narr("Heute ist die längste Nacht des Jahres. Und oben auf den Dächern steht jemand, der sie noch länger machen will.");
      const g = c.actor("graupel", { x: 790, y: 280, s: 1.5 }); const sparks = [E(c, "✨", 760, 220, 52, "Funke"), E(c, "✨", 830, 180, 52, "Funke")];
      await g.say("In der längsten Nacht gehört der Stern der Kälte! Gebt die Funken auf, alle! Dann wird es nie wieder Weihnachten!");
      await pip.say("Graupel, hör auf! Du verlierst auch etwas, wenn es nie wieder Licht gibt!");
      await g.say("Ich verliere nichts. Ich habe nie etwas besessen.");
      const hela = c.actor("hela", { x: 400, y: 440, s: 1.2 }); c.sfx("freeze"); c.flash("#bfe6ff");
      await hela.say("Graupel. Gib mir die Funken zurück.");
      await g.say("Majestät! Ihr habt mich immer beschützt, und jetzt wollt Ihr…");
      hela.mood("s"); await hela.say("Ich habe mich getäuscht. In allem. Mein Platz ist nicht hier oben im Dunkeln. Mein Platz ist beim Fest, wenn sie mich dort wollen.");
      pip.mood("h"); await pip.say("Wir wollen dich dort. Das habe ich dir doch gesagt.");
      await g.say("Dann sehe ich zu, wie Ihr es bereut! Krah!");
      await g.to({ x: 900, y: 150 }, 600, "fly");
      await pip.say("Warte. Ich brauche ganz ruhige Hände. Ganz ruhig. Wie damals beim Plätzchen.");
      const snowball = E(c, "⚪", 140, 400, 40, "Schneeball"); await c.wait(900);
      c.cam(700, 250, 1.6, 1500); await snowball.to({ x: 880, y: 180 }, 900, "fly"); c.sfx("thump"); c.burst(880, 170, ["#fff"], 40, 150); await g.shake(); c.shake(300);
      await g.say("Aua! Krah! Mein Stolz!");
      sparks.forEach((s, i) => s.to({ x: 600 - i * 60, y: 400 }, 1200, "fly")); await g.to({ x: 1200, y: 100 }, 1100, "fly");
      await c.camReset(1000);
      await hela.to({ x: 560 }, 1000, "glide");
      const six = c.actor("spark", { x: 560, y: 320, s: 1.2 }); six.fade(.7);
      await hela.say("Hier. Der sechste. Der, den ich dir am Nikolaustag weggenommen habe. Es tut mir leid.");
      pip.mood("h"); await pip.say("Entschuldigung angenommen. Du hast ihn doch selbst zurückgebracht.");
      await c.collect(6, six);
      c.hud(20, []); await pip.say("Jetzt fehlt keiner mehr aus dem Gebiet. Nur noch zwei. Und die längste Nacht.");
      await c.narr("Funke Nummer einundzwanzig. Und der sechste kehrte endlich zurück. Dort, wo er hingehörte.");
      await c.collect(21, sparks[0]);
    } });

  // ---------- 22 ----------
  S(22, { t: "Vorfreude", bg: "village", sum: "Graupel greift ein letztes Mal an. Hela hält die Zeit an, doch sie läuft nur, wenn Pip sich bewegt. Mit einem Schneeball und viel Mut geht Pip durch die erstarrte Welt und findet den zweiundzwanzigsten Funken im Schnee.",
    run: async c => {
      c.snow(true);
      const pip = c.actor("pip", { x: 140, y: 470 }), hela = c.actor("hela", { x: 90, y: 470, s: 1.1 });
      await c.narr("Nur noch zwei Nächte. Die Stimmung im Dorf ist festlich. Und dann kommt ein Krächzen.");
      const g = c.actor("graupel", { x: 700, y: 180, s: 1.4 }); await g.say("Ich habe ein letztes Mal Frostgarde mitgebracht. Hunderte.");
      const guards = [0, 1, 2, 3, 4].map(i => E(c, "⛄", 1050 + i * 70, 470 - (i % 2) * 14, 100, "Frostgarde")); guards.forEach(x => x.turn(true));
      await c.par(...guards.map((x, i) => x.to({ x: 560 + i * 60 }, 1400, "fly")));
      await pip.say("Das sind mehr als beim letzten Mal.");
      await hela.say("Pip, bleib stehen. Ich versuche etwas.");
      c.sfx("freeze"); c.flash("#bfe6ff"); c.freeze(true);
      await c.narr("Hela hielt die Zeit an. Alles erstarrte. Die Schneeflocken, die Lichter, die Garde. Alles.");
      await c.wait(900);
      await hela.say("Ich kann sie nur so lange halten, wie du still stehst. Sobald du dich bewegst, läuft die Zeit weiter.");
      await pip.say("Das heißt, ich darf mich nur bewegen, wenn es wirklich nötig ist.");
      c.freeze(false); await pip.to({ x: 260 }, 700); c.freeze(true);
      await pip.say("Okay. Kleine Schritte.");
      for (let i = 0; i < 4; i++) { c.freeze(false); await pip.to({ x: 330 + i * 70 }, 600); c.freeze(true); await c.wait(500); }
      await pip.say("Die Garde sieht aus wie eine Reihe Eisskulpturen. Das ist wunderschön.");
      c.freeze(false); await pip.to({ x: 620 }, 700); c.freeze(true);
      const sp = c.actor("spark", { x: 640, y: 440, s: .8 });
      await pip.say("Da. Ein Funke, ganz still. Er schwebt zwischen zwei Schneeflocken.");
      c.freeze(false); await pip.to({ x: 650 }, 400); await sp.to({ x: 650, y: 300, s: 1.2 }, 800, "fly"); c.freeze(true);
      await hela.say("Jetzt, Graupel. Schau, wie es ist, wenn man sich nicht bewegen kann.");
      await g.say("Das ist… nicht fair!");
      await hela.say("Das war es für mich auch nie.");
      c.freeze(false); guards.forEach(x => x.hide(500)); await c.wait(600); c.sfx("chime");
      await g.say("Krah. Ich komme wieder. Eines Tages.");
      await g.to({ x: 1200, y: 100 }, 1000, "fly");
      await c.collect(22, sp);
      await c.narr("Funke Nummer zweiundzwanzig. Und zwei Freunde, die Zeit anhalten konnten.");
    } });

  // ---------- 23 ----------
  S(23, { t: "Letzte Besorgungen", bg: "space", sum: "Der vorletzte Funke hat sich in den Sternenstaub verirrt. Pip fliegt mit Blitzi und einem Raumschiff dorthin und begegnet Graupel ein letztes Mal. Mit einem Schal macht Pip ihm zum ersten Mal ein Geschenk.",
    run: async c => {
      c.hud(22, []);
      const pip = c.actor("pip", { x: 140, y: 400, s: .7 }), bl = c.actor("blitzi", { x: 90, y: 410, s: .55 }); const ship = E(c, "🚀", 160, 420, 170, "Raumschiff");
      await c.narr("Alles ist eingepackt, nur ein Funke fehlt noch vor dem letzten. Und der hat sich in den Sternenstaub verirrt.");
      await bl.say("Ich fliege seit Jahren als Rentier. Ich wusste nie, dass es auch Raumschiffe gibt.");
      c.sfx("whoosh"); await c.par(pip.to({ x: 480, y: 250 }, 1800, "fly"), bl.to({ x: 430, y: 260 }, 1800, "fly"), ship.to({ x: 480, y: 270 }, 1800, "fly"));
      const rocks = ["☄️", "🪐", "☄️"].map((e, i) => E(c, e, 1050, 120 + i * 140, 80, "")); await c.par(...rocks.map((r, i) => r.to({ x: -100, y: 120 + i * 140 }, 2200 + i * 300, "fly")));
      await pip.say("Wir fliegen durch einen Meteoritenschwarm! Das ist schöner, als ich dachte. Und lauter.");
      await c.par(ship.to({ x: 700, y: 330 }, 1200, "fly"), pip.to({ x: 700, y: 310 }, 1200, "fly"), bl.to({ x: 650, y: 320 }, 1200, "fly"));
      const sp = c.actor("spark", { x: 820, y: 360, s: .7 });
      await pip.say("Da! Funke dreiundzwanzig! Er hängt an einem Kometen!");
      const g = c.actor("graupel", { x: 820, y: 240, s: 1.2 }); g.flip = true; g.place();
      await g.say("Du bist mir bis hierher gefolgt, kleiner Wichtel.");
      await pip.say("Ich bin dir gefolgt, weil ich dich nicht allein lassen möchte. Hier draußen ist es sehr kalt.");
      g.mood("s"); await g.say("Mir war nie jemand warm. Weder zu Hause noch sonst wo. Ich war immer nur der Rabe der Königin.");
      await pip.say("Dann bekommst du etwas von mir. Hier. Ein Schal. Selbst gestrickt, ein bisschen schief, aber warm.");
      const scarf = E(c, "🧣", 700, 280, 60, "Schal"); await scarf.to({ x: 820, y: 250 }, 900, "fly");
      await g.say("…Das… ist für mich?");
      pip.mood("h"); await pip.say("Ja. Einfach so. Weil man das so macht.");
      c.sfx("chime"); c.burst(820, 250, ["#ffd23f", "#fff"], 30, 100); scarf.hide(500);
      await g.say("Krah. …Danke. Nicht dass ich es jemals zugeben würde.");
      await g.to({ x: 1100, y: 160 }, 1100, "fly");
      await sp.to({ x: 560, y: 260, s: 1.2 }, 800, "fly");
      await c.collect(23, sp);
      await c.narr("Funke Nummer dreiundzwanzig. Und ein Rabe, dem zum ersten Mal ein bisschen warm war.");
    } });

  // ---------- 24 ----------
  S(24, { t: "Bescherung!", bg: "pole", sum: "Der letzte Funke war nie verloren: Er gehörte dem Funkenwächter. Mit allen 24 Funken erstrahlt der Wunschstern heller als je zuvor. Hela feiert mit, Graupel auch, und der Weihnachtsmann kommt. Frohe Weihnachten!",
    run: async c => {
      c.snow(true); c.hud(23, []);
      const pip = c.actor("pip", { x: 140, y: 464 }), bl = c.actor("blitzi", { x: 60, y: 470, s: .9 }), hela = c.actor("hela", { x: 260, y: 470, s: 1.1 }), karl = c.actor("karl", { x: 360, y: 470, s: .9 });
      await c.narr("Heiligabend am Nordpol. Der große Baum steht bereit. Nur sein Stern fehlt noch.");
      c.cam(640, 300, 1.1, 2000);
      await pip.say("Dreiundzwanzig Funken sind hier. Aber der Stern braucht vierundzwanzig. Einer fehlt.");
      await hela.say("Ich habe jede Ecke der Welt abgesucht. Alle anderen sind in Sicherheit.");
      await bl.say("Moment. War der erste Funke nicht der, der zu dir geflogen ist? Der zu dem Funkenwächter?");
      pip.mood("s"); await pip.say("Der erste! Er hat dich an Tag eins gefunden! Er war nie verloren. Er wartete auf dich!");
      pip.turn(false); await pip.to({ x: 480 }, 700);
      const mine = c.actor("spark", { x: 480, y: 260, s: 2.2 }); c.sfx("spark");
      await pip.say("Du, Funkenwächter. Du hast ihn die ganze Zeit gehütet. Würdest du ihn auf den Stern setzen?");
      await c.wait(600);
      const tree = c.actor("x", { emoji: "🌲", x: 850, y: 484, size: 330, name: "" }); tree.fade(0);
      const star = c.actor("star", { x: 850, y: 120, s: 1 }); star.fade(0);
      const flyers = [];
      for (let i = 0; i < 23; i++) { const a = i / 23 * 6.283; flyers.push(c.actor("spark", { x: 480 + Math.cos(a) * 560, y: 270 + Math.sin(a) * 380, s: .3 }).to({ x: 850, y: 120, s: .2 }, 1800 + (i % 6) * 120, "fly")); }
      c.sfx("whoosh"); await mine.to({ x: 850, y: 120, s: .4 }, 1600, "fly");
      await c.par(...flyers);
      star.fade(1); c.flash("#fff6c0"); c.sfx("bell"); c.burst(850, 120, ["#ffd23f", "#fff", "#ffb347", "#ff6b5a", "#3ddc84"], 120, 420); c.shake(800);
      await c.collect(24, mine); c.hud(24, []);
      await c.camReset(1400);
      await c.narr("Und dann leuchtete er. So hell wie nie zuvor. Weil jeder einzelne Funke ein Stück Freundschaft in sich trug.");
      await hela.say("Er ist wunderschön. Und er wärmt mich. Genau dort, wo ich es am wenigsten erwartet habe.");
      pip.mood("h"); await pip.say("Frohe Weihnachten, Hela. Ab heute gehörst du zu uns. Dein Platz am Tisch ist schon gedeckt.");
      hela.mood("h"); await hela.say("Ich wurde noch nie eingeladen. Danke, Pip. Danke… euch allen.");
      const g = c.actor("graupel", { x: 880, y: 150, s: 1 }); const sc = E(c, "🧣", 880, 130, 50, "Schal");
      await g.say("Krah. Ich… ich bin nur zufällig vorbeigekommen. Wegen des Lichts. Der Schal ist übrigens sehr bequem.");
      await karl.say("Kommt schon, Graupel. Dein Stuhl steht neben meinem. Ich erzähle euch alle meine Witze von heute!");
      await bl.say("Nein. Bitte nicht. Es ist Weihnachten. Habt Mitleid.");
      c.sfx("bell"); await c.wait(500);
      const sl = E(c, "🛷", 1100, 120, 170, "Schlitten");
      const rd = ["🦌", "🦌", "🦌"].map((e, i) => E(c, e, 1100 + i * 90, 120 + i * 6, 110, ""));
      c.sfx("whoosh"); await c.par(sl.to({ x: 560, y: 420 }, 2400, "fly"), ...rd.map((r, i) => r.to({ x: 440 - i * 90, y: 440 + i * 6 }, 2400, "fly")));
      c.sfx("thump"); c.burst(560, 440, ["#fff", "#dfe9f5"], 30, 120); c.shake(400);
      const santa = c.actor("santa", { x: 600, y: 474, s: 1 }); santa.mood("h"); await santa.pop(); await c.wait(400);
      await santa.say("Ho ho ho! Das war aber knapp. Wer hat da bei meinem Stern geholfen?");
      await pip.say("Alle zusammen. Auch Hela, Karl, Blitzi, Graupel… und ein Funkenwächter. Ohne euch gäbe es kein Weihnachten.");
      await santa.say("Dann habe ich ein Geschenk für euch alle. Und für den besten Helfer ein ganz besonderes.");
      pip.mood("h"); await pip.say("Dein Geschenk ist ein Spiel. Ich habe es selbst ausgesucht. Es heißt Flucht! und handelt von einer wilden Nacht und einer langen Verfolgungsjagd. Ein bisschen so wie unsere.");
      await pip.say("Es ist etwas ganz Besonderes. Viel Spaß beim Auspacken!");
      await hela.say("Frohe Weihnachten, Funkenwächter. Von uns allen. Wir sehen uns im nächsten Winter wieder.");
      await c.narr("Und so endet die Geschichte vom Funken von Moki-Nordpol. Der Stern leuchtete, der Tisch war gedeckt, und es blieb keiner allein.");
      await c.narr("Frohe Weihnachten.");
    } });

  // ---------- Geheimszenen (durch Glücksflocken freigeschaltet) ----------
  const B = (n, o) => { ST.bonus[n] = o; };
  B(0, { id: "tagebuch", need: 6, t: "Pips Tagebuch", d: "Pip schreibt Tagebuch. Und nichts davon ist wirklich ernst gemeint.", bg: "inside",
    run: async c => {
      const pip = c.actor("pip", { x: 480, y: 470 }); pip.mood("h");
      await c.narr("Ein stiller Abend. Pip sitzt am Schreibtisch und blättert in einem kleinen, gestohlenen Notizbuch.");
      await pip.say("Liebes Tagebuch. Heute habe ich ein Plätzchen gegessen, das größer war als ich. Ich würde es jederzeit wieder tun.");
      await pip.say("Tag vier. Ich bin in Kakao gefallen. Ich schmeckte danach drei Tage lang nach Schokolade. Das war die schönste Woche meines Lebens.");
      pip.mood("n"); await pip.say("Tag acht. Hela hat am Fenster gestanden. Ich glaube, sie war traurig. Ich werde sie nicht vergessen.");
      pip.mood("h"); await pip.say("Tag neun. Ich bin Fahrrad gefahren, ohne zu bremsen. Ich glaube, die Marktbude vermisst mich nicht.");
      await pip.say("Tag zehn. Ich habe eine Frostkönigin zum Lächeln gebracht. Noch nicht ganz. Aber fast.");
      await pip.say("Wenn du das liest, Funkenwächter: Danke, dass du da bist. Du bist der beste Freund, den ein Wichtel haben kann.");
      await c.narr("Und Pip schlief mit dem Tagebuch auf dem Gesicht ein.");
    } });
  B(1, { id: "blitzi", need: 14, t: "Blitzis großer Tag", d: "Blitzi will endlich beweisen, dass sie fliegen kann.", bg: "pole",
    run: async c => {
      c.snow(true); const bl = c.actor("blitzi", { x: 140, y: 470 }), pip = c.actor("pip", { x: 280, y: 470 });
      await c.narr("Seit drei Wochen versucht Blitzi zu fliegen. Bis jetzt ohne Erfolg. Aber heute ist es soweit.");
      await bl.say("Ich fliege heute. Ich habe es mir fest vorgenommen. Nach dem Frühstück. Mit Möhre.");
      await pip.say("Du schaffst das! Und wenn nicht, fange ich dich auf. Ich habe dafür ein sehr weiches Kissen. Es ist meine Mütze.");
      await bl.to({ x: 700 }, 1500); bl.jump(40); await bl.say("Eins, zwei… drei!");
      await c.par(bl.to({ x: 780, y: 360 }, 1100, "fly")); c.sfx("boing"); await bl.shake();
      await bl.to({ x: 800, y: 470 }, 700, "fly"); c.sfx("thump");
      pip.mood("s"); await pip.say("Das war… ein sehr guter Sprung.");
      bl.mood("a"); await bl.say("Nochmal. Ich bin ein Rentier. Ich bin ein Weihnachts-Rentier. Ich war einfach zu früh.");
      c.sfx("whoosh"); await bl.to({ x: 200, y: 460 }, 1100); await c.par(bl.to({ x: 560, y: 100 }, 1500, "fly"), c.camTo(560, 160, 1.2, 1500));
      c.sfx("chime"); c.burst(560, 110, ["#ffd23f", "#fff", "#7ad1ff"], 60, 260);
      bl.mood("h"); await bl.say("Pip! Ich fliege! Ich fliege tatsächlich! Ich kann die Wolken berühren!");
      await pip.say("Das sehe ich! Du bist wunderschön, Blitzi!");
      await bl.to({ x: 880, y: 130 }, 1100, "fly"); await bl.to({ x: 100, y: 170 }, 1400, "fly");
      await c.camReset(900);
      await c.narr("Von diesem Tag an flog Blitzi jeden Abend über den Nordpol. Meistens mit Schwung. Manchmal mit einer Bruchlandung. Immer mit einem Lächeln.");
    } });
  B(2, { id: "brief", need: 24, t: "Helas Brief", d: "Hela schreibt einen Brief. An alle, die sie vermisst hat.", bg: "ice", bgArg: [true],
    run: async c => {
      const hela = c.actor("hela", { x: 480, y: 470, s: 1.3 }); hela.mood("s");
      await c.narr("In der Nacht nach dem Fest sitzt Hela in ihrem Palast. Es ist leise. Aber es ist keine Einsamkeit mehr.");
      await hela.say("Liebe Wichtel. Ihr kennt mich nur als die Frostkönigin, die alles gefrieren lässt.");
      hela.mood("n"); await hela.say("Ich weiß, ihr hattet Angst vor mir. Und ich hatte Angst vor euch. Wir haben beide viel zu lange nicht miteinander gesprochen.");
      c.burst(480, 330, ["#bfe6ff", "#fff"], 12, 60);
      await hela.say("Ein kleiner Wichtel hat mir gezeigt, dass Wärme nichts ist, das man festhält. Sie wird erst dann echt, wenn man sie teilt.");
      hela.mood("h"); await hela.say("Ich möchte euch einladen. Zu einem Fest im Eispalast. Mit heißem Kakao. Und einem Schneeball-Turnier. Ich lasse euch gewinnen.");
      await hela.say("Keine Sorge, ich friere euch nicht ein. Fast nie. Eure Hela.");
      const sp = c.actor("spark", { x: 480, y: 250, s: .8 }); c.sfx("happy");
      await c.narr("Der Brief wurde noch in derselben Nacht abgeschickt. Und am nächsten Morgen standen Hunderte Wichtel vor dem Eispalast. Alle mit Schals.");
    } });
  B(3, { id: "ende", need: 40, t: "Der Stern der Funkenwächter", d: "Das wahre Ende. Der Stern erzählt, wem er sein Licht verdankt.", bg: "pole", needChapter: 24,
    run: async c => {
      c.snow(true); const star = c.actor("star", { x: 480, y: 220, s: 2 }); const pip = c.actor("pip", { x: 300, y: 470 }), hela = c.actor("hela", { x: 640, y: 470, s: 1.1 });
      await c.narr("Eine Woche nach Weihnachten. Der Wunschstern leuchtet noch immer, jeden Abend ein wenig heller.");
      await pip.say("Hela, sieh mal. In der Mitte des Sterns. Da ist ein kleiner Funke, der anders leuchtet als die anderen.");
      await hela.say("Ich sehe ihn. Er ist golden. Und er hat keinen Namen.");
      await pip.say("Doch. Er hat einen. Es ist der Funke, den der Funkenwächter jeden Tag gehütet hat. Der immer wieder Mut gemacht hat, wenn wir müde waren.");
      c.camTo(480, 220, 1.6, 2000); c.sfx("bell"); c.burst(480, 220, ["#ffd23f", "#fff"], 70, 260);
      await hela.say("Dann soll er für immer da oben bleiben. Als Dank. Für jeden, der nicht aufgegeben hat.");
      await pip.say("Danke, Funkenwächter. Dass du jeden Tag da warst. Dass du immer weitergemacht hast. Auch wenn es schwer wurde. Du hast Weihnachten gerettet.");
      await c.camReset(1500);
      await c.narr("Und wenn du im Winter nachts zum Himmel schaust und einen ganz besonders warmen Stern siehst, dann weißt du: Er leuchtet auch für dich.");
      await c.narr("Danke fürs Spielen. Frohe Weihnachten, von Moki.");
    } });
})();
