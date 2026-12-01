// Moki Weihnachten: Geschichte-Uebersicht (Kapitel nochmal ansehen, Geheimszenen mit Gluecksflocken freischalten).
(function () {
  "use strict";
  const ST = window.MOKI_STORY; if (!ST) return;
  const KEY = "moki-story-seen", BK = "moki-story-bonus";
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
  const set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  let seen = new Set(get(KEY, []));
  const api = () => window.MOKI_XMAS_API || {};
  ST.seen = d => seen.has(d);
  ST.unseenCount = td => { let n = 0; for (let d = 1; d <= Math.min(24, td || 0); d++) if (ST.chapters[d] && !seen.has(d)) n++; return n; };
  ST.playChapter = (day, test) => {
    const ch = ST.chapters[day]; if (!ch) return Promise.resolve(false);
    const prev = ST.chapters[day - 1];
    return ST.play({ num: day, title: ch.t, prev: prev ? prev.sum.split(". ")[0].replace(/\.$/, "") + "." : "", bg: ch.bg, bgArg: ch.bgArg, run: ch.run, vkey: "c" + day, music: [16, 18, 20, 21, 22].includes(day) ? "tense" : "warm" }).then(ok => { if (ok && !test) { seen.add(day); set(KEY, [...seen]); try { if (window.mokiStat) window.mokiStat("story", String(day)); } catch (e) {} } return ok; });
  };
  ST.playBonus = (i, test) => {
    const b = ST.bonus[i]; if (!b) return Promise.resolve(false);
    return ST.play({ num: 24, title: b.t, kicker: "Geheimszene", bg: b.bg, bgArg: b.bgArg, run: b.run, vkey: "b" + i, music: "warm" }).then(ok => { if (ok && !test) { const d = get(BK, {}); d[b.id] = 1; set(BK, d); } return ok; });
  };
  const RANKS = [[0, "Funkensucher"], [10, "Funkenfinder"], [25, "Funkenwächter"], [40, "Funkenmeister"]];
  const rank = n => RANKS.filter(r => n >= r[0]).pop()[1];
  function hub() {
    if (document.querySelector(".sthub") || document.querySelector(".stv")) return;
    const A = api(), td = A.today ? A.today() : 0, fl = A.getFlakes ? A.getFlakes() : 0, bonus = get(BK, {});
    const el = document.createElement("div"); el.className = "sthub"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", "Die Geschichte");
    const chap = []; for (let d = 1; d <= 24; d++) { const c = ST.chapters[d]; if (!c) continue; const ok = d <= td, s = seen.has(d); chap.push(`<div class="ch${ok ? "" : " lock"}"><span class="n">${d}</span><div class="t"><b>${ok ? esc(c.t) : "Noch verschlossen"}</b><span>${ok ? esc(s ? c.sum : "Noch nicht gesehen") : "Öffnet sich am " + d + ". Dezember"}</span></div>${ok ? `<button type="button" data-ch="${d}">${s ? "Nochmal" : "Ansehen"}</button>` : ""}</div>`); }
    const sec = ST.bonus.map((b, i) => { const have = fl >= b.need && (!b.needChapter || seen.has(b.needChapter)), done = bonus[b.id]; return `<div class="ch${have ? "" : " lock"}"><span class="n">${have ? "✨" : "🔒"}</span><div class="t"><b>${have ? esc(b.t) : "Geheimszene"}</b><span>${have ? esc(b.d) : "Ab " + b.need + " Glücksflocken" + (b.needChapter ? " und nach dem letzten Kapitel" : "")}${done ? " · gesehen" : ""}</span></div>${have ? `<button type="button" data-bn="${i}">${done ? "Nochmal" : "Ansehen"}</button>` : ""}</div>`; }).join("");
    el.innerHTML = `<div class="box"><h2>📖 Der Funke von Moki-Nordpol</h2><p class="sub">Vierundzwanzig Kapitel, vierundzwanzig Funken. Jedes Türchen erzählt ein Stück. Die Szenen laufen von selbst und lassen sich nicht überspringen. Dafür gibt es pro Kapitel eine Glücksflocke.</p>
      <div class="meter">❄ <b>${fl}</b> Glücksflocken · Titel: <b>${rank(fl)}</b></div>
      <div class="sec">Kapitel</div>${chap.join("")}<div class="sec">Geheimszenen</div>${sec}
      <button type="button" class="xb close">Schließen</button></div>`;
    const close = () => { el.remove(); removeEventListener("keydown", kd); try { if (window.category === "__advent" && window.calendarView) window.calendarView(); } catch (e) {} };
    const kd = e => { if (e.key === "Escape") close(); }; addEventListener("keydown", kd);
    el.addEventListener("click", async e => {
      if (e.target === el || e.target.closest(".close")) return close();
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.ch) { const d = +b.dataset.ch, first = !seen.has(d); el.remove(); removeEventListener("keydown", kd); const ok = await ST.playChapter(d); if (ok && first && A.addFlakes) A.addFlakes(1); hub(); }
      if (b.dataset.bn) { el.remove(); removeEventListener("keydown", kd); await ST.playBonus(+b.dataset.bn); hub(); }
    });
    document.body.appendChild(el);
  }
  ST.hub = hub;
  // Testmenue: moki_weinachten.html?cutscenes (oder #cutscenes) zeigt alle Szenen zum Ansehen. Es zaehlt nichts (keine Flocken, nichts als gesehen).
  function testMenu() {
    if (document.querySelector(".sthub") || document.querySelector(".stv")) return;
    const el = document.createElement("div"); el.className = "sthub"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", "Zwischensequenzen ansehen");
    const rows = []; for (let d = 1; d <= 24; d++) { const c = ST.chapters[d]; if (c) rows.push(`<div class="ch"><span class="n">${d}</span><div class="t"><b>${esc(c.t)}</b><span>${esc(c.sum)}</span></div><button type="button" data-ch="${d}">Abspielen</button></div>`); }
    const bon = ST.bonus.map((b, i) => `<div class="ch"><span class="n">✨</span><div class="t"><b>${esc(b.t)}</b><span>${esc(b.d)}</span></div><button type="button" data-bn="${i}">Abspielen</button></div>`).join("");
    el.innerHTML = `<div class="box"><h2>🎬 Zwischensequenzen</h2><p class="sub">Testmenü: Hier kannst du jede Szene sofort ansehen, unabhängig vom Datum. Es zählt nichts (keine Glücksflocken, nichts wird als gesehen gespeichert). Die Szenen lassen sich nicht überspringen.</p><button type="button" class="xb" data-all="1">▶ Alle 24 Kapitel nacheinander</button><div class="sec">Kapitel</div>${rows.join("")}<div class="sec">Geheimszenen</div>${bon}<button type="button" class="xb close">Schließen</button></div>`;
    document.body.appendChild(el);
    el.addEventListener("click", async e => {
      if (e.target === el || e.target.closest(".close")) { el.remove(); return; }
      const b = e.target.closest("button"); if (!b) return;
      const top = el.querySelector(".box").scrollTop;
      if (b.dataset.ch) { el.remove(); await ST.playChapter(+b.dataset.ch, true); testMenu(); }
      else if (b.dataset.bn) { el.remove(); await ST.playBonus(+b.dataset.bn, true); testMenu(); }
      else if (b.dataset.all) { el.remove(); for (let d = 1; d <= 24; d++) { const ok = await ST.playChapter(d, true); if (!ok) break; } testMenu(); }
    });
  }
  ST.testMenu = testMenu;
  if (/[?&]cutscenes\b/.test(location.search) || location.hash === "#cutscenes") {
    const w = setInterval(() => { if (!document.documentElement.classList.contains("mi-on") && !document.querySelector(".mi, #mi, .xmi")) { clearInterval(w); setTimeout(testMenu, 400); } }, 400); setTimeout(() => clearInterval(w), 120000);
  }

  document.addEventListener("click", e => { if (e.target.closest && e.target.closest("#st-open")) { e.preventDefault(); hub(); } });
})();
