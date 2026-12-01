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
  ST.playChapter = day => {
    const ch = ST.chapters[day]; if (!ch) return Promise.resolve(false);
    const prev = ST.chapters[day - 1];
    return ST.play({ num: day, title: ch.t, prev: prev ? prev.sum.split(". ")[0].replace(/\.$/, "") + "." : "", bg: ch.bg, bgArg: ch.bgArg, run: ch.run }).then(ok => { if (ok) { seen.add(day); set(KEY, [...seen]); try { if (window.mokiStat) window.mokiStat("story", String(day)); } catch (e) {} } return ok; });
  };
  ST.playBonus = i => {
    const b = ST.bonus[i]; if (!b) return Promise.resolve(false);
    return ST.play({ num: 24, title: b.t, kicker: "Geheimszene", bg: b.bg, bgArg: b.bgArg, run: b.run }).then(ok => { if (ok) { const d = get(BK, {}); d[b.id] = 1; set(BK, d); } return ok; });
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
  document.addEventListener("click", e => { if (e.target.closest && e.target.closest("#st-open")) { e.preventDefault(); hub(); } });
})();
