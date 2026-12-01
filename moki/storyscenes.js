// Moki Weihnachten: "Der Funke von Moki-Nordpol" - 24 Kapitel und 4 Geheimszenen als kurze Zwischensequenzen (je etwa 15 Sekunden).
// Gesprochen wird nur vom Erzaehler. c = Engine (storyengine.js). Die Szenen sind nicht ueberspringbar.
(function () {
  "use strict";
  const ST = window.MOKI_STORY; if (!ST) return;
  const S = (n, o) => { ST.chapters[n] = o; };
  const E = (c, emoji, x, y, size, name) => c.actor("x", { emoji, x, y, size, name: name || "" });
  const both = (a, b) => Promise.all([a, b]);   // Bild und Erzaehlerzeile laufen gleichzeitig

  S(1, { t: "Der zerbrochene Stern", bg: "pole", sum: "Pip lässt den Wunschstern fallen. Er zerspringt in 24 Funken, die in die Spiele von Moki fliegen. Ein Funke findet dich. Du wirst Funkenwächter.",
    run: async c => {
      c.snow(true);
      const blitzi = c.actor("blitzi", { x: 650, y: 470 }), pip = c.actor("pip", { x: 90, y: 470 }), star = c.actor("star", { x: 90, y: 320, s: .7 });
      c.cam(480, 330, 1.15, 2200);
      await both((async () => { await c.par(pip.to({ x: 500 }, 2800), star.to({ x: 500, y: 320 }, 2800)); pip.mood("s"); })(), c.narr("Am Nordpol stolpert Pip und lässt den Wunschstern fallen."));
      await star.to({ y: 110, s: 1 }, 450, "fly"); await star.to({ x: 560, y: 440 }, 450, "fly");
      c.sfx("crash"); c.flash("#fff6c0"); c.shake(500); star.hide(60); c.burst(560, 430, ["#ffd23f", "#fff", "#ffb347"], 40, 220);
      const sp = []; for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; sp.push(c.actor("spark", { x: 560, y: 420, s: .45 }).to({ x: 560 + Math.cos(a) * 1300, y: 420 + Math.sin(a) * 900 - 200, s: .1 }, 1500 + (i % 5) * 140, "fly")); }
      await both(c.par(...sp), c.narr("Er zerspringt in 24 Funken. Du wirst Pips Funkenwächter."));
      await c.camReset(500); const mine = c.actor("spark", { x: 480, y: 260, s: 2 }); await c.collect(1, mine);
    } });

  S(2, { t: "Plätzchen-Zeit", bg: "inside", sum: "Ein Funke fällt in den Plätzchenteig und erweckt ihn zum Leben. Pip fängt ein Riesenplätzchen und stellt fest: Funken sind nicht essbar.",
    run: async c => {
      const pip = c.actor("pip", { x: 200, y: 470 }), bowl = E(c, "🥣", 640, 470, 110, "Schüssel"); const ck = [];
      await both((async () => { const sp = c.actor("spark", { x: 640, y: 100, s: 1.2 }); pip.to({ x: 480 }, 1800); await sp.to({ x: 640, y: 430, s: .4 }, 800, "fly"); sp.hide(80); bowl.pop(); c.burst(640, 420, "#ffd23f", 14, 80);
        for (const d of [-120, -40, 40, 120]) ck.push(E(c, "🍪", 640 + d, 440, 70, "Plätzchen")); await c.par(...ck.map((k, i) => k.to({ x: 640 + (i - 1.5) * 190, y: 470 - (i % 2) * 30 }, 800, "fly"))); })(), c.narr("Ein Funke fällt in den Teig, und die Plätzchen laufen davon."));
      await both((async () => { await c.par(...ck.map(k => k.to({ x: 520, y: 440 }, 900, "fly"))); ck.forEach(k => k.hide(120)); c.flash("#ffe9b0"); c.sfx("chime"); const big = E(c, "🍪", 520, 470, 220, "Riesenplätzchen"); big.pop();
        await pip.to({ x: 400 }, 600); await pip.jump(30); c.sfx("thump"); await big.shake(); big.hide(300); })(), c.narr("Pip beißt hinein und findet den Funken mittendrin."));
      await c.collect(2, c.actor("spark", { x: 520, y: 380, s: 1 }));
    } });

  S(3, { t: "Heißer Kakao", bg: "inside", bgArg: ["#5a2e1c"], sum: "Der dritte Funke versteckt sich in einer riesigen Tasse Kakao. Pip springt hinein und taucht braun und glücklich wieder auf.",
    run: async c => {
      const pip = c.actor("pip", { x: 180, y: 470 }), cup = E(c, "☕", 640, 480, 290, "Tasse"), sp = c.actor("spark", { x: 640, y: 250, s: .9 });
      await both(pip.to({ x: 540 }, 2600), c.narr("Im Kakaosee leuchtet der dritte Funke."));
      await both((async () => { await pip.to({ x: 620, y: 400 }, 600); await pip.jump(70); c.burst(640, 400, "#7a3b1e", 30, 140); c.sfx("thump"); pip.hide(150); await c.wait(500);
        const p2 = c.actor("pip", { x: 640, y: 450 }); p2.el.style.filter = "sepia(1) saturate(3) hue-rotate(-18deg) brightness(.55)"; p2.mood("h"); await p2.to({ x: 500, y: 470 }, 900, "glide"); p2.jump(24); })(), c.narr("Pip springt hinterher und taucht braun und glücklich auf."));
      await c.collect(3, sp);
    } });

  S(4, { t: "Barbaratag", bg: "forest", bgArg: [true], sum: "Am Barbaratag blüht ein Zweig mitten im Schnee, weil ein Funke in ihm steckt. Auf dem Hügel steht jemand und schaut zu.",
    run: async c => {
      c.snow(true);
      const pip = c.actor("pip", { x: 200, y: 470 }), bl = c.actor("blitzi", { x: 60, y: 470, s: .9 }), twig = E(c, "🌿", 640, 470, 40, "Zweig");
      await both((async () => { await c.par(pip.to({ x: 540 }, 1500), bl.to({ x: 400 }, 1500)); const sp = c.actor("spark", { x: 640, y: 150, s: .9 }); await sp.to({ x: 640, y: 440, s: .3 }, 700, "fly"); sp.hide(60); c.sfx("chime"); c.burst(640, 430, ["#ffb7d5", "#fff"], 24, 120); await twig.to({ s: 5 }, 900, "stay"); twig.hide(10);
        const tree = E(c, "🌸", 640, 470, 240, "Kirschbaum"); tree.pop(); c.burst(640, 340, ["#ffb7d5", "#ffd9ea", "#fff"], 50, 250); })(), c.narr("Am Barbaratag blüht ein Zweig mitten im Schnee."));
      const hela = c.actor("hela", { x: 884, y: 384, s: .3, name: "" }); hela.el.style.filter = "brightness(.5) saturate(.4)";
      await both((async () => { await pip.to({ x: 480 }, 600); pip.turn(true); pip.mood("s"); await c.wait(1800); await hela.hide(700); c.burst(884, 380, ["#bfe6ff", "#fff"], 18, 60); })(), c.narr("Der Funke steckt darin. Auf dem Hügel schaut jemand zu."));
      await c.collect(4, c.actor("spark", { x: 640, y: 330, s: .8 }));
    } });

  S(5, { t: "Rentier-Fakt", bg: "forest", sum: "Ein Funke reißt ein Loch in die Urzeit. Ein Dinosaurier jagt Pip, bis Blitzi ihn mit ihrem Geweih verjagt. Und Pip lernt: Blitzi ist ein Mädchen.",
    run: async c => {
      const pip = c.actor("pip", { x: 200, y: 470 }), bl = c.actor("blitzi", { x: 700, y: 470 }); let dino = null;
      await both((async () => { c.shake(500); c.flash("#c8ffb0"); c.sfx("crash"); dino = E(c, "🦖", 60, 470, 250, "Dinosaurier"); dino.pop(); pip.mood("s"); await c.par(pip.to({ x: 880 }, 1800), dino.to({ x: 620 }, 1800)); })(), c.narr("Ein Funke reißt ein Loch in die Urzeit, und ein Dinosaurier kommt."));
      await both((async () => { await c.wait(200); await bl.to({ x: 420 }, 700, "fly"); await bl.jump(70); c.sfx("crash"); dino.shake(); await dino.to({ x: -300 }, 900, "fly"); bl.mood("h"); })(), c.narr("Blitzi verjagt ihn mit dem Geweih. Und sie ist ein Mädchen."));
      await c.collect(5, c.actor("spark", { x: 420, y: 260, s: 1 }));
    } });

  S(6, { t: "Nikolaustag", bg: "inside", bgArg: ["#7a2430"], sum: "Pips Stiefel ist voller Süßigkeiten, und mittendrin glüht ein Funke. Doch dann erscheint Hela, die Frostkönigin, und nimmt ihn mit.",
    run: async c => {
      const pip = c.actor("pip", { x: 200, y: 470 }), boot = E(c, "👢", 620, 480, 100, "Stiefel"), sp = c.actor("spark", { x: 620, y: 360, s: 1 });
      await both((async () => { await pip.to({ x: 480 }, 1400); const sw = ["🍬", "🍫", "🍭", "🥜"].map((e, i) => E(c, e, 620 + (i - 1.5) * 20, 400, 52, "")); await c.par(...sw.map((s, i) => s.to({ x: 500 + i * 36, y: 470 }, 700, "fly"))); pip.mood("h"); await pip.jump(20); })(), c.narr("Pips Stiefel ist voller Süßigkeiten, und mittendrin glüht ein Funke."));
      c.snow(true); c.shake(400); const hela = c.actor("hela", { x: 880, y: 470, s: 1 }); c.sfx("freeze"); c.burst(880, 380, ["#bfe6ff", "#fff"], 40, 220); c.flash("#bfe6ff"); pip.mood("s");
      await both((async () => { await hela.to({ x: 730 }, 1000, "glide"); await sp.to({ x: 740, y: 330, s: .9 }, 900, "fly"); await c.par(hela.to({ x: 1100 }, 1200, "glide"), sp.to({ x: 1100, y: 330 }, 1200, "fly")); c.hud(5, [6]); })(), c.narr("Da erscheint die Frostkönigin Hela und nimmt ihn mit."));
    } });

  S(7, { t: "Schnee-Witz", bg: "village", sum: "Karl, der Schneemann, erzählt furchtbare Witze, aber er kennt den Weg: Hela wohnt hinter den Sechs-Eck-Bergen. Und in Karls Nase steckt der siebte Funke.",
    run: async c => {
      c.snow(true); c.hud(6, [6]);
      const pip = c.actor("pip", { x: 140, y: 470 }), karl = c.actor("karl", { x: 700, y: 470 });
      await both((async () => { await pip.to({ x: 580 }, 1800); karl.mood("h"); const hx = ["⬡", "⬢", "⬡"].map((h, i) => E(c, h, 220 + i * 260, 130 + i * 30, 56, "")); hx.forEach((h, i) => h.to({ y: 100 + i * 30 }, 2200, "glide")); })(), c.narr("Karl der Schneemann erzählt schlechte Witze, aber er kennt den Weg."));
      const sp = c.actor("spark", { x: 790, y: 395, s: .5 });
      await both((async () => { karl.shake(); c.sfx("chime"); await sp.to({ x: 680, y: 250, s: 1 }, 800, "fly"); pip.mood("h"); karl.mood("h"); })(), c.narr("Hinter den Eisbergen wohnt Hela. Der Funke glüht in der Karotte."));
      await c.collect(7, sp);
    } });

  S(8, { t: "Lichterglanz", bg: "inside", bgArg: ["#1f6b49"], sum: "Im Stall lässt ein Funke die Lichterketten tanzen. Am Fenster steht Hela, traurig und allein. Pip merkt: Sie ist nicht böse, sie ist einsam.",
    run: async c => {
      c.hud(7, [6]);
      const pip = c.actor("pip", { x: 150, y: 470 }), cows = [E(c, "🐄", 560, 470, 190, "Kuh"), E(c, "🐄", 700, 470, 190, "Kuh")], sp = c.actor("spark", { x: 480, y: 80, s: .8 }); cows.forEach(k => k.turn(true));
      await both((async () => { await c.wait(600); c.sfx("whoosh"); await sp.to({ x: 620, y: 360, s: .4 }, 800, "fly"); sp.hide(60); c.flash("#ffe9b0"); c.sfx("chime"); c.burst(620, 350, ["#ff4d6d", "#ffd23f", "#3ddc84", "#4da6ff"], 40, 200); cows.forEach(k => k.jump(40)); pip.mood("h"); await pip.jump(50); })(), c.narr("Ein Funke lässt die Lichterketten im Stall tanzen."));
      const hela = c.actor("hela", { x: 880, y: 470, s: 1.15 }); hela.mood("s"); c.cam(800, 340, 1.4, 1500);
      await both((async () => { await c.wait(800); pip.mood("s"); await pip.to({ x: 700 }, 800); await c.wait(900); await hela.hide(600); c.burst(880, 400, ["#bfe6ff", "#fff"], 30, 120); await c.camReset(600); })(), c.narr("Am Fenster steht Hela. Sie sieht traurig aus und ist ganz allein."));
      await c.collect(8, c.actor("spark", { x: 620, y: 350, s: 1 }));
    } });

  S(9, { t: "Weihnachtsmarkt-Gefühl", bg: "village", sum: "Auf dem Weihnachtsmarkt jagt Pip den Funken in den gebrannten Mandeln. Mit einem Fahrrad ohne Bremsen fährt er eine Bude um.",
    run: async c => {
      c.snow(true); c.hud(8, [6]);
      const pip = c.actor("pip", { x: 90, y: 470 }), nuts = E(c, "🥜", 840, 470, 80, "Mandeln"), bike = E(c, "🚲", 190, 478, 105, "Fahrrad");
      await both((async () => { await pip.to({ x: 190, y: 452 }, 700, "stay"); bike.pop(); c.look("speed", true); await c.par(pip.to({ x: 520, y: 452 }, 1000, "fly"), bike.to({ x: 520, y: 478 }, 1000, "fly")); await c.par(pip.to({ x: 700, y: 330 }, 800, "fly"), bike.to({ x: 700, y: 360 }, 800, "fly")); })(), c.narr("Auf dem Weihnachtsmarkt jagt Pip den Funken in den Mandeln."));
      await both((async () => { pip.tilt(-18, 300); await c.par(pip.to({ x: 830, y: 452 }, 700, "fly"), bike.to({ x: 830, y: 478 }, 700, "fly")); pip.tilt(0, 100); c.sfx("crash"); c.shake(500); nuts.shake(); c.burst(820, 440, ["#c88a3a", "#ffd23f"], 40, 200); c.look("speed", false); pip.mood("s"); })(), c.narr("Mit dem Fahrrad ohne Bremsen: Die Bude hält nicht lange."));
      const sp = c.actor("spark", { x: 820, y: 400, s: .7 }); await sp.to({ x: 780, y: 280, s: 1.2 }, 500, "fly"); await c.collect(9, sp);
    } });

  S(10, { t: "Zehn Türchen offen", bg: "desert", sum: "In der Wüste taucht Hela auf. Pip und sie sprechen zum ersten Mal wirklich miteinander: Wärme gehört denen, die sie teilen.",
    run: async c => {
      c.hud(9, [6]);
      const pip = c.actor("pip", { x: 150, y: 480 }), bl = c.actor("blitzi", { x: 40, y: 490, s: .85 }), cr = E(c, "💎", 700, 470, 90, "Eiskristall"), sp = c.actor("spark", { x: 700, y: 400, s: .8 }); let h = null;
      await both((async () => { await c.par(pip.to({ x: 430 }, 1800), bl.to({ x: 290 }, 1800)); pip.mood("s"); c.burst(780, 430, ["#bfe6ff", "#fff"], 30, 140); c.sfx("freeze"); h = c.actor("hela", { x: 790, y: 480, s: 1 }); c.flash("#bfe6ff"); })(), c.narr("In der Wüste folgt Hela den beiden und spricht mit Pip."));
      await both((async () => { h.mood("s"); await pip.jump(20); await c.wait(1400); c.sfx("sad"); await h.hide(700); c.burst(790, 440, ["#bfe6ff"], 30, 150); })(), c.narr("Wärme gehört denen, die sie teilen, sagt Pip. Hela schweigt."));
      await sp.to({ x: 560, y: 300, s: 1.2 }, 500, "fly"); await c.collect(10, sp);
    } });

  S(11, { t: "Zahlenzauber", bg: "road", sum: "Ein Wettrennen im Dunkeln: Hela schleudert fast in den Abgrund. Pip hilft ihr, ohne zu zögern, und Hela versteht die Welt nicht mehr.",
    run: async c => {
      c.snow(true); c.hud(10, [6]);
      const pip = c.actor("pip", { x: 120, y: 470 }), sl = E(c, "🛷", 120, 478, 140, "Schlitten"), hela = c.actor("hela", { x: 120, y: 420, s: .9 }), ice = E(c, "⛸️", 120, 430, 120, "Eisschlitten");
      c.look("speed", true);
      await both(c.par(pip.to({ x: 560 }, 1700, "fly"), sl.to({ x: 560 }, 1700, "fly"), hela.to({ x: 620, y: 410 }, 1700, "fly"), ice.to({ x: 620, y: 420 }, 1700, "fly")), c.narr("Beim Wettrennen schleudert Hela fast in den Abgrund."));
      await both((async () => { ice.tilt(50, 300); hela.mood("s"); await c.par(hela.to({ x: 860, y: 340 }, 700, "fly"), ice.to({ x: 860, y: 350 }, 700, "fly")); c.look("speed", false); await c.par(pip.to({ x: 840, y: 440 }, 700, "fly"), sl.to({ x: 840, y: 446 }, 700, "fly")); c.shake(400); c.sfx("thump"); ice.tilt(0, 300); await c.par(hela.to({ x: 840, y: 420 }, 700, "fly"), ice.to({ x: 840, y: 430 }, 700, "fly")); hela.mood("n"); })(), c.narr("Pip rettet sie. Zum ersten Mal sagt sie leise danke."));
      await c.collect(11, c.actor("spark", { x: 700, y: 440, s: .8 }));
    } });

  S(12, { t: "Halbzeit!", bg: "ice", bgArg: [true], sum: "Halbzeit! In Helas Eishöhle spielen ihre Frostmonster Memory. In einer Erinnerung erfährt Pip: Hela wurde nie zum Fest eingeladen.",
    run: async c => {
      c.hud(11, [6]);
      const pip = c.actor("pip", { x: 140, y: 470 }), hela = c.actor("hela", { x: 780, y: 470, s: 1.1 }), mons = [E(c, "👾", 270, 440, 90, "Frostmonster"), E(c, "🐙", 350, 450, 110, "Frostmonster"), E(c, "👹", 600, 440, 96, "Frostmonster"), E(c, "🦑", 690, 450, 100, "Frostmonster")];
      await both((async () => { await pip.to({ x: 520 }, 1600); mons.forEach((m, i) => m.jump(30 + i * 8)); await c.wait(500); mons[0].jump(40); mons[3].jump(40); c.sfx("chime"); pip.mood("h"); hela.mood("h"); })(), c.narr("In Helas Eishöhle spielen ihre Frostmonster Memory."));
      await both((async () => { await c.wait(500); hela.mood("s"); await c.fade(1, 700); c.look("sepia", true); await c.bg("pole", 10); mons.forEach(m => m.hide(1)); pip.hide(1); hela.hide(1); c.snow(true); await c.fade(0, 600);
        const y = c.actor("hela", { x: 220, y: 470, s: .8 }); y.mood("s"); const w1 = c.actor("pip", { x: 600, y: 470, s: .8, hat: "#d8283e", coat: "#2f9a63" }); await c.par(w1.to({ x: 1100 }, 1000), y.to({ x: 90 }, 1800, "glide")); })(), c.narr("Pip erfährt: Sie wurde nie zum Fest eingeladen."));
      c.look("sepia", false); await c.collect(12, c.actor("spark", { x: 480, y: 300, s: 1.2 }));
    } });

  S(13, { t: "Schwung holen", bg: "lake", sum: "Auf dem gefrorenen See bricht das Eis unter Pip. Hela rettet ihn mit einer Eisbrücke und behauptet, es sei ein Versehen gewesen.",
    run: async c => {
      c.hud(12, [6]); c.snow(true);
      const pip = c.actor("pip", { x: 120, y: 480 }), hela = c.actor("hela", { x: 780, y: 470, s: 1.1 }), bike = E(c, "🏍️", 120, 480, 130, "Motorschlitten");
      c.look("speed", true);
      await both((async () => { await pip.to({ x: 120, y: 462 }, 300, "stay"); await c.par(pip.to({ x: 640 }, 1500, "fly"), bike.to({ x: 640 }, 1500, "fly")); })(), c.narr("Auf dem Eis bricht der See unter Pip."));
      c.look("speed", false); c.sfx("crash"); c.shake(500); const hole = E(c, "🕳️", 800, 500, 120, "Eisloch"); hole.pop(); pip.mood("s");
      await both((async () => { await c.par(pip.to({ x: 800, y: 520 }, 500, "stay"), bike.to({ x: 800, y: 530 }, 500, "stay")); await hela.to({ x: 740, y: 470 }, 400, "glide"); c.sfx("freeze"); c.flash("#bfe6ff"); const br = E(c, "🧊", 800, 540, 150, "Eisbrücke"); br.pop(); c.burst(800, 520, ["#bfe6ff", "#fff"], 40, 170); await pip.to({ x: 760, y: 470 }, 600, "fly"); bike.hide(1); pip.mood("h"); hela.mood("a"); })(), c.narr("Hela rettet ihn und behauptet, es war Zufall."));
      await c.collect(13, c.actor("spark", { x: 800, y: 520, s: .8 }));
    } });

  S(14, { t: "Schleim-Treffer", bg: "inside", bgArg: ["#1f4f7a"], sum: "Beim Schleim-Basketball trifft der Ball ausgerechnet Hela. Und die Frostkönigin lacht zum ersten Mal.",
    run: async c => {
      c.hud(13, [6]);
      const pip = c.actor("pip", { x: 150, y: 470 }), karl = c.actor("karl", { x: 340, y: 470, s: .9 }), bl = c.actor("blitzi", { x: 540, y: 470, s: .8 }), hoop = E(c, "🏀", 880, 478, 250, "Korb"), hela = c.actor("hela", { x: 960, y: 470, s: 1.1 }), slime = E(c, "🟢", 340, 400, 60, "Schleim");
      await both((async () => { karl.mood("h"); await slime.to({ x: 884, y: 318 }, 900, "fly"); c.sfx("boing"); await hela.to({ x: 800, y: 470 }, 1200, "glide"); })(), c.narr("Beim Schleim-Basketball trifft der Ball ausgerechnet Hela."));
      await both((async () => { await slime.to({ x: 800, y: 380, s: 1.6 }, 500, "fly"); c.sfx("crash"); c.burst(800, 380, ["#6aff6a", "#2fcf2f"], 40, 160); c.shake(300); hela.mood("s"); pip.mood("s"); await c.wait(700); hela.mood("h"); c.sfx("happy"); await hela.jump(40); c.burst(800, 330, ["#ffd23f", "#bfe6ff", "#fff"], 40, 220); })(), c.narr("Und die Frostkönigin lacht. Zum ersten Mal."));
      await c.collect(14, c.actor("spark", { x: 700, y: 170, s: .8 }));
    } });

  S(15, { t: "Stapelzeit", bg: "inside", bgArg: ["#6a2e5a"], sum: "Pip und Hela bauen einen Turm aus Geschenken. Als er wackelt, hält Hela ihn mit Eis. Draußen beobachtet sie ein schwarzer Vogel.",
    run: async c => {
      c.hud(14, [6]);
      const pip = c.actor("pip", { x: 220, y: 470 }), hela = c.actor("hela", { x: 760, y: 470, s: 1.1 }), g = Array.from({ length: 5 }, (_, i) => E(c, "🎁", 480, 470, 130 - i * 14, "Geschenk"));
      await both((async () => { for (let i = 0; i < 5; i++) { await g[i].to({ x: 480 + (i % 2) * 6 - 3, y: 470 - i * 80 }, 380, "fly"); c.sfx("thump"); } pip.mood("h"); })(), c.narr("Pip und Hela stapeln Geschenke, bis der Turm wackelt."));
      await both((async () => { c.shake(300); g.forEach((x, i) => x.tilt(i % 2 ? 12 : -12, 250)); pip.mood("s"); await hela.to({ x: 600 }, 400, "glide"); c.sfx("freeze"); c.flash("#bfe6ff"); g.forEach(x => x.tilt(0, 200)); c.burst(480, 300, ["#bfe6ff", "#fff"], 50, 200); hela.mood("h");
        const rv = c.actor("graupel", { x: 900, y: 150, s: .9 }); rv.el.style.filter = "brightness(.55)"; rv.turn(true); await c.wait(1500); await rv.hide(500); })(), c.narr("Hela hält ihn mit Eis. Draußen sitzt ein schwarzer Rabe."));
      await c.collect(15, c.actor("spark", { x: 480, y: 90, s: .9 }));
    } });

  S(16, { t: "Winterkampf", bg: "road", sum: "Graupel, Helas Rabe, hetzt seine Frostgarde auf Pip. Pip kämpft nicht, er stellt sich neben Hela. Der Rabe flieht.",
    run: async c => {
      c.snow(true); c.hud(15, [6]);
      const pip = c.actor("pip", { x: 150, y: 470 }), karl = c.actor("karl", { x: 60, y: 470, s: .9 }), hela = c.actor("hela", { x: 810, y: 470, s: 1.1 }), g = c.actor("graupel", { x: 700, y: 180, s: 1.2 });
      const guards = [0, 1, 2].map(i => E(c, "⛄", 960 + i * 60, 470 - (i % 2) * 14, 100, "Frostgarde")); guards.forEach(x => x.turn(true));
      await both(c.par(...guards.map((x, i) => x.to({ x: 420 + i * 70 }, 1500, "fly"))), c.narr("Graupel, Helas Rabe, hetzt seine Frostgarde auf Pip."));
      await both((async () => { pip.mood("a"); c.sfx("crash"); await c.par(karl.to({ x: 340 }, 450), guards[0].to({ x: 400 }, 450)); c.burst(380, 430, ["#fff"], 30, 130); guards[0].hide(250); await pip.to({ x: 600 }, 800); pip.mood("h"); guards.slice(1).forEach(x => x.hide(400)); c.sfx("chime"); await g.to({ x: 1100, y: 100 }, 900, "fly"); })(), c.narr("Pip kämpft nicht. Er stellt sich neben Hela. Der Rabe flieht."));
      await c.collect(16, c.actor("spark", { x: 500, y: 450, s: .8 }));
    } });

  S(17, { t: "Truppenverstärkung", bg: "village", sum: "Pip trommelt das ganze Dorf zusammen. Viele kleine Wichtel verschmelzen zu einem einzigen Riesen.",
    run: async c => {
      c.snow(true); c.hud(16, [6]);
      const pip = c.actor("pip", { x: 480, y: 470 }); const cols = [["#d8283e", "#2f9a63"], ["#4da6ff", "#ffd23f"], ["#ff8a1f", "#7a3aff"], ["#3ddc84", "#d8283e"]];
      const el = cols.map((k, i) => c.actor("pip", { x: i % 2 ? 1020 : -60, y: 470 + (i % 2) * 10, s: .6, hat: k[0], coat: k[1] }));
      await both(c.par(...el.map((e, i) => e.to({ x: 220 + i * 150 }, 1700 + i * 150))), c.narr("Pip ruft alle Wichtel des Dorfes zusammen."));
      await both((async () => { await c.par(...el.map((e, i) => e.to({ x: 480 + (i - 1.5) * 20 }, 900))); c.sfx("whoosh"); c.flash("#fff"); el.forEach(e => e.hide(100)); const big = c.actor("pip", { x: 480, y: 470, s: 2, hat: "#ffd23f", coat: "#ff8a1f", name: "Riesen-Wichtel" }); big.pop(); c.shake(400); c.sfx("thump"); c.burst(480, 400, ["#ffd23f", "#fff", "#ff8a1f"], 50, 260); pip.mood("s"); })(), c.narr("Sie verschmelzen zu einem Riesen. Zusammen sind sie stark."));
      await c.collect(17, c.actor("spark", { x: 560, y: 250, s: 1.2 }));
    } });

  S(18, { t: "Kugeln!", bg: "road", sum: "Der Funke steckt in einer rollenden Weihnachtskugel. Sie rollt bis vor den Eispalast. Graupel verschließt das Tor.",
    run: async c => {
      c.snow(true); c.hud(17, [6]);
      const pip = c.actor("pip", { x: 100, y: 470 }), bl = c.actor("blitzi", { x: 40, y: 470, s: .8 }), ball = E(c, "🔴", 500, 470, 90, "Kugel"), sp = c.actor("spark", { x: 500, y: 410, s: .5 });
      await both(c.par(ball.to({ x: 880 }, 2200, "fly"), sp.to({ x: 880, y: 420 }, 2200, "fly"), pip.to({ x: 520 }, 2200), bl.to({ x: 380 }, 2200)), c.narr("Eine Weihnachtskugel mit Funke rollt davon."));
      const gate = E(c, "🏰", 900, 480, 280, "Tor"); gate.pop(); const g = c.actor("graupel", { x: 880, y: 140, s: 1.2 }); g.turn(true);
      await both((async () => { c.sfx("crash"); c.shake(600); gate.shake(); pip.mood("a"); bl.mood("a"); await c.wait(1000); await g.hide(500); })(), c.narr("Sie stoppt vor dem Eispalast. Graupel schließt das Tor."));
      await sp.to({ x: 700, y: 300, s: 1.1 }, 500, "fly"); await c.collect(18, sp);
    } });

  S(19, { t: "Winterfahrt", bg: "road", sum: "Eine wilde Autojagd zum Palast: Pip und Blitzi im Wagen, Graupels Eisautos hinterher. Am Ende steht das Tor offen.",
    run: async c => {
      c.snow(true); c.hud(18, [6]);
      const pip = c.actor("pip", { x: 100, y: 450, s: .8 }), bl = c.actor("blitzi", { x: 90, y: 450, s: .6 }), car = E(c, "🚗", 120, 478, 170, "Wagen"), foes = [0, 1].map(i => E(c, "🚙", -80 - i * 140, 478, 160, "Eisauto"));
      c.look("speed", true); c.sfx("whoosh");
      await both(c.par(pip.to({ x: 560, y: 450 }, 1700, "fly"), bl.to({ x: 550, y: 450 }, 1700, "fly"), car.to({ x: 580, y: 478 }, 1700, "fly"), ...foes.map((f, i) => f.to({ x: 340 - i * 120 }, 1700, "fly"))), c.narr("Pip und Blitzi rasen im Auto zum Eispalast."));
      await both((async () => { await c.par(pip.to({ x: 860, y: 300 }, 800, "fly"), bl.to({ x: 850, y: 300 }, 800, "fly"), car.to({ x: 860, y: 340 }, 800, "fly")); car.tilt(15, 200); c.look("speed", false); c.sfx("crash"); c.shake(500); await c.par(pip.to({ x: 880, y: 460 }, 600, "fly"), bl.to({ x: 870, y: 460 }, 600, "fly"), car.to({ x: 880, y: 478 }, 600, "fly"), ...foes.map(f => f.to({ x: 600, y: 520 }, 600, "fly"))); foes.forEach(f => f.hide(500)); c.burst(700, 500, ["#bfe6ff", "#fff"], 40, 160); pip.mood("h"); })(), c.narr("Die Eisautos bleiben im Schnee stecken. Das Tor steht offen."));
      await c.collect(19, c.actor("spark", { x: 700, y: 430, s: .8 }));
    } });

  S(20, { t: "Stress abbauen", bg: "ice", bgArg: [true], sum: "Hinter einer Eismauer liegen die gestohlenen Funken. Pip zerlegt sie Stein für Stein. Doch die Funken werden schwächer, denn Kälte löscht sie. Hela erschrickt.",
    run: async c => {
      c.hud(19, [6]);
      const pip = c.actor("pip", { x: 140, y: 470 }), bl = c.actor("blitzi", { x: 50, y: 470, s: .8 }), wall = [], ball = E(c, "⚪", 200, 470, 40, "Ball");
      for (let r = 0; r < 3; r++) for (let k = 0; k < 8; k++) wall.push(E(c, "🧊", 340 + k * 62, 340 + r * 60, 60, ""));
      await both((async () => { for (let i = 0; i < 6; i++) { const w = wall[(i * 5) % wall.length]; await ball.to({ x: w.x, y: w.y + 20 }, 340, "fly"); c.sfx("thump"); c.burst(w.x, w.y, ["#bfe6ff", "#fff"], 12, 60); w.hide(120); await ball.to({ x: 200 + i * 40, y: 470 }, 240, "fly"); } wall.forEach((w, i) => w.hide(200 + i * 20)); })(), c.narr("Pip zerlegt die Eiswand vor dem Palast Stein für Stein."));
      await c.bg("ice", 500, true); const hela = c.actor("hela", { x: 740, y: 470, s: 1.1 }); const lamps = [E(c, "✨", 640, 320, 56, "Funke"), E(c, "✨", 700, 280, 56, "Funke"), E(c, "✨", 760, 320, 56, "Funke")]; lamps.forEach((l, i) => l.fade(.5 - i * .12));
      await both((async () => { await pip.to({ x: 500 }, 900); hela.mood("s"); await c.wait(1200); lamps[2].fade(.15); })(), c.narr("Dahinter werden die gestohlenen Funken schwach. Hela erschrickt."));
      await c.collect(20, c.actor("spark", { x: 700, y: 450, s: .8 }));
    } });

  S(21, { t: "Längste Nacht", bg: "roofs", sum: "In der längsten Nacht flieht Graupel mit den Funken über die Dächer. Hela stellt sich gegen ihn, ein Schneeball trifft, und sie bringt den sechsten Funken zurück.",
    run: async c => {
      c.snow(true); c.hud(20, [6]);
      const pip = c.actor("pip", { x: 120, y: 450, s: .9 }), g = c.actor("graupel", { x: 790, y: 280, s: 1.5 }), sparks = [E(c, "✨", 760, 220, 52, "Funke"), E(c, "✨", 830, 180, 52, "Funke")]; let hela = null;
      await both((async () => { await c.wait(600); hela = c.actor("hela", { x: 400, y: 450, s: 1.1 }); c.sfx("freeze"); c.flash("#bfe6ff"); pip.mood("s"); })(), c.narr("In der längsten Nacht flieht Graupel mit den Funken über die Dächer."));
      await both((async () => { const sb = E(c, "⚪", 140, 400, 40, "Schneeball"); c.cam(700, 250, 1.4, 900); await c.wait(500); await sb.to({ x: 880, y: 180 }, 700, "fly"); c.sfx("thump"); c.burst(880, 170, ["#fff"], 40, 150); await g.shake(); sparks.forEach((s, i) => s.to({ x: 600 - i * 60, y: 400 }, 900, "fly")); await g.to({ x: 1200, y: 100 }, 900, "fly"); await c.camReset(500); await hela.to({ x: 560 }, 700, "glide"); hela.mood("h"); })(), c.narr("Hela stellt sich gegen ihn und bringt den sechsten Funken zurück."));
      await c.collect(6, c.actor("spark", { x: 560, y: 320, s: 1.2 })); c.hud(20, []); await c.collect(21, sparks[0]);
    } });

  S(22, { t: "Vorfreude", bg: "village", sum: "Graupel greift ein letztes Mal an. Hela hält die Zeit an, doch sie läuft nur, wenn Pip sich bewegt. Mit viel Mut findet er den Funken.",
    run: async c => {
      c.snow(true);
      const pip = c.actor("pip", { x: 140, y: 470 }), hela = c.actor("hela", { x: 90, y: 470, s: 1.1 }), g = c.actor("graupel", { x: 700, y: 180, s: 1.4 }), guards = [0, 1, 2, 3].map(i => E(c, "⛄", 1050 + i * 70, 470 - (i % 2) * 14, 100, "Frostgarde")); guards.forEach(x => x.turn(true));
      await both((async () => { await c.par(...guards.map((x, i) => x.to({ x: 560 + i * 60 }, 1300, "fly"))); c.sfx("freeze"); c.flash("#bfe6ff"); c.freeze(true); })(), c.narr("Hela hält die Zeit an. Sie läuft nur, wenn Pip sich bewegt."));
      const sp = c.actor("spark", { x: 640, y: 440, s: .8 });
      await both((async () => { for (let i = 0; i < 4; i++) { c.freeze(false); await pip.to({ x: 260 + i * 100 }, 450); c.freeze(true); await c.wait(300); } c.freeze(false); await pip.to({ x: 640 }, 500); c.freeze(true); })(), c.narr("Er schleicht durch die Eisgarde und findet den Funken."));
      c.freeze(false); guards.forEach(x => x.hide(400)); await g.to({ x: 1200, y: 100 }, 800, "fly"); await sp.to({ x: 650, y: 300, s: 1.2 }, 400, "fly"); await c.collect(22, sp);
    } });

  S(23, { t: "Letzte Besorgungen", bg: "space", sum: "Der vorletzte Funke hat sich in den Sternenstaub verirrt. Pip fliegt mit Blitzi dorthin und schenkt Graupel einen Schal.",
    run: async c => {
      const pip = c.actor("pip", { x: 140, y: 400, s: .7 }), bl = c.actor("blitzi", { x: 90, y: 410, s: .55 }), ship = E(c, "🚀", 160, 420, 170, "Raumschiff"), sp = c.actor("spark", { x: 820, y: 360, s: .7 });
      c.sfx("whoosh");
      await both((async () => { await c.par(pip.to({ x: 560, y: 280 }, 2200, "fly"), bl.to({ x: 510, y: 290 }, 2200, "fly"), ship.to({ x: 560, y: 300 }, 2200, "fly")); const rocks = ["☄️", "🪐", "☄️"].map((e, i) => E(c, e, 1050, 120 + i * 140, 80, "")); c.par(...rocks.map((r, i) => r.to({ x: -100, y: 120 + i * 140 }, 1800 + i * 200, "fly"))); })(), c.narr("Im Weltall holt Pip den vorletzten Funken. Graupel folgt ihm."));
      const g = c.actor("graupel", { x: 840, y: 240, s: 1.2 }); g.turn(true); const sc = E(c, "🧣", 700, 280, 60, "Schal");
      await both((async () => { await sc.to({ x: 830, y: 250 }, 900, "fly"); c.sfx("chime"); c.burst(830, 250, ["#ffd23f", "#fff"], 30, 100); sc.hide(400); g.mood("s"); await c.wait(500); await g.to({ x: 1100, y: 160 }, 800, "fly"); })(), c.narr("Pip schenkt dem Raben einen Schal. Ihm wird zum ersten Mal warm."));
      await sp.to({ x: 560, y: 250, s: 1.2 }, 400, "fly"); await c.collect(23, sp);
    } });

  S(24, { t: "Bescherung!", bg: "pole", sum: "Der letzte Funke gehörte die ganze Zeit dir. Mit allen 24 Funken erstrahlt der Wunschstern heller als je zuvor. Hela feiert mit, und der Weihnachtsmann kommt. Frohe Weihnachten!",
    run: async c => {
      c.snow(true); c.hud(23, []);
      const pip = c.actor("pip", { x: 140, y: 464 }), bl = c.actor("blitzi", { x: 40, y: 470, s: .9 }), hela = c.actor("hela", { x: 270, y: 470, s: 1.1 }), karl = c.actor("karl", { x: 380, y: 470, s: .9 });
      const mine = c.actor("spark", { x: 480, y: 260, s: 2.2 }), tree = c.actor("x", { emoji: "🌲", x: 850, y: 484, size: 330, name: "" }), star = c.actor("star", { x: 850, y: 120, s: 1 }); tree.fade(0); star.fade(0);
      await both((async () => { c.cam(640, 300, 1.1, 1500); pip.mood("h"); await c.wait(1500); const fl = []; for (let i = 0; i < 23; i++) { const a = i / 23 * 6.283; fl.push(c.actor("spark", { x: 480 + Math.cos(a) * 560, y: 270 + Math.sin(a) * 380, s: .3 }).to({ x: 850, y: 120, s: .2 }, 1400 + (i % 6) * 100, "fly")); } c.sfx("whoosh"); mine.to({ x: 850, y: 120, s: .4 }, 1300, "fly"); await c.par(...fl); })(), c.narr("Der letzte Funke war nie verloren."));
      await both((async () => { tree.fade(1); star.fade(1); c.flash("#fff6c0"); c.sfx("bell"); c.burst(850, 120, ["#ffd23f", "#fff", "#ffb347", "#ff6b5a", "#3ddc84"], 120, 420); c.shake(600); await c.collect(24, mine); c.hud(24, []); await c.camReset(900); hela.mood("h"); karl.mood("h"); bl.mood("h"); await hela.jump(30); })(), c.narr("Er gehörte dir, dem Funkenwächter. Der Stern strahlt wieder."));
      const sl = E(c, "🛷", 1100, 120, 170, "Schlitten"), rd = ["🦌", "🦌", "🦌"].map((e, i) => E(c, e, 1100 + i * 90, 120 + i * 6, 110, ""));
      await both((async () => { c.sfx("whoosh"); await c.par(sl.to({ x: 560, y: 420 }, 2000, "fly"), ...rd.map((r, i) => r.to({ x: 440 - i * 90, y: 440 + i * 6 }, 2000, "fly"))); c.sfx("thump"); c.burst(560, 440, ["#fff", "#dfe9f5"], 30, 120); c.shake(350); const santa = c.actor("santa", { x: 610, y: 474, s: 1 }); santa.mood("h"); await santa.pop(); await c.wait(900); })(), c.narr("Hela feiert mit, der Weihnachtsmann landet. Frohe Weihnachten!"));
    } });

  // ---------- Geheimszenen (durch Glücksflocken freigeschaltet) ----------
  const B = (n, o) => { ST.bonus[n] = o; };
  B(0, { id: "tagebuch", need: 6, t: "Pips Tagebuch", d: "Pip schreibt Tagebuch. Und nichts davon ist wirklich ernst gemeint.", bg: "inside",
    run: async c => {
      const pip = c.actor("pip", { x: 480, y: 470 }); pip.mood("h");
      await both(pip.jump(30), c.narr("Spät am Abend schreibt Pip Tagebuch."));
      await both((async () => { await c.wait(400); pip.mood("n"); await c.wait(1500); pip.mood("h"); await pip.jump(30); })(), c.narr("Tag vier: in Kakao gefallen. Tag neun: Fahrrad ohne Bremsen."));
      await both(pip.jump(40), c.narr("Die schönsten Wochen meines Lebens. Danke, Funkenwächter."));
    } });
  B(1, { id: "blitzi", need: 14, t: "Blitzis großer Tag", d: "Blitzi will endlich beweisen, dass sie fliegen kann.", bg: "pole",
    run: async c => {
      c.snow(true); const bl = c.actor("blitzi", { x: 160, y: 470 }), pip = c.actor("pip", { x: 320, y: 470 });
      await both((async () => { await bl.to({ x: 700 }, 1400); bl.jump(50); await bl.to({ x: 800, y: 380 }, 700, "fly"); await bl.to({ x: 830, y: 470 }, 500, "fly"); c.sfx("thump"); })(), c.narr("Seit Wochen übt Blitzi das Fliegen. Bis heute ohne Erfolg."));
      await both((async () => { c.sfx("whoosh"); await bl.to({ x: 200, y: 460 }, 900); await bl.to({ x: 560, y: 120 }, 1300, "fly"); c.sfx("chime"); c.burst(560, 130, ["#ffd23f", "#fff", "#7ad1ff"], 60, 260); bl.mood("h"); pip.mood("h"); pip.jump(40); })(), c.narr("Heute klappt es. Sie berührt die Wolken."));
    } });
  B(2, { id: "brief", need: 24, t: "Helas Brief", d: "Hela schreibt einen Brief an alle, die sie vermisst hat.", bg: "ice", bgArg: [true],
    run: async c => {
      const hela = c.actor("hela", { x: 480, y: 470, s: 1.15 }); hela.mood("s");
      await both(c.wait(3800), c.narr("Nach dem Fest schreibt Hela einen Brief an alle Wichtel."));
      hela.mood("h"); c.burst(480, 330, ["#bfe6ff", "#fff"], 18, 80); c.sfx("happy");
      await both((async () => { await hela.jump(30); await c.wait(2500); })(), c.narr("Sie lädt alle in den Eispalast ein. Mit Kakao und Schneeballturnier."));
    } });
  B(3, { id: "ende", need: 40, t: "Der Stern der Funkenwächter", d: "Das wahre Ende. Der Stern erzählt, wem er sein Licht verdankt.", bg: "pole", needChapter: 24,
    run: async c => {
      c.snow(true); const star = c.actor("star", { x: 480, y: 220, s: 2 }), pip = c.actor("pip", { x: 300, y: 470 }), hela = c.actor("hela", { x: 640, y: 470, s: 1.1 });
      await both(c.wait(3800), c.narr("Eine Woche nach Weihnachten leuchtet im Stern ein goldener Funke."));
      c.sfx("bell"); c.burst(480, 220, ["#ffd23f", "#fff"], 70, 260); pip.mood("h"); hela.mood("h");
      await both((async () => { await pip.jump(30); await c.wait(3000); })(), c.narr("Er gehört dir. Danke, dass du Weihnachten gerettet hast."));
    } });
})();
