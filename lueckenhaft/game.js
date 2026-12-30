// Lückenhaft: pass-and-play fill-in-the-blank party game for one phone.
// Each round one player is the judge. The judge reads a prompt card. The other players get the phone one
// after the other and pick answer cards from their secret hand. Then the judge sees all answers without
// names and picks the funniest one. That player gets a point. First to the target wins.
// The whole game is saved, so it survives a closed app. Cards come from cards.js (PACKS).
(() => {
const KEY = "lueckenhaft:save-v1";
const HAND = 7, BL = "___";
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
const rnd = (n) => Math.floor(Math.random() * n);
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const picks = (p) => Math.max(1, p.split(BL).length - 1);
const PACK_NAMES = Object.keys(PACKS);

// Prompt with the answers in its blanks (HTML). A question gets the answer below it.
function fill(p, cards) {
  if (!p.includes(BL)) return `${esc(p)}<span class="ans own">${esc(cap(cards[0] || "…"))}</span>`;
  const parts = p.split(BL);
  return parts.map((t, k) => {
    if (k === parts.length - 1) return esc(t);
    const c = cards[k];
    const txt = c ? (k === 0 && t.trim() === "" ? cap(c) : c) : "_____";
    return esc(t) + `<span class="ans${c ? "" : " gap"}">${esc(txt)}</span>`;
  }).join("");
}
const blankHTML = (p) => esc(p).replaceAll(BL, '<span class="gap">_____</span>');

const def = { players: [], target: 5, packs: PACK_NAMES.slice(), g: null };
let S;
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* storage full */ } }

// ---------- game flow ----------
const pool = () => S.packs.flatMap((k) => PACKS[k].a);
const need = (n) => n * (HAND + 3);
function drawA(g) {
  if (!g.adeck.length) { g.adeck = shuffle(g.adisc); g.adisc = []; }
  return g.adeck.pop();
}
function drawP(g) {
  if (!g.pdeck.length) g.pdeck = shuffle(S.packs.flatMap((k) => PACKS[k].p).filter((p) => p !== g.prompt));
  return g.pdeck.pop();
}
function newGame() {
  const n = S.players.length;
  const g = S.g = {
    names: S.players.slice(), target: S.target, scores: Array(n).fill(0), czar: rnd(n), round: 0,
    adeck: shuffle(pool()), adisc: [], pdeck: [], hands: [], prompt: "", order: [], k: 0, subs: {}, jorder: [], winner: null,
  };
  for (let i = 0; i < n; i++) { g.hands.push([]); for (let c = 0; c < HAND; c++) g.hands[i].push(drawA(g)); }
  startRound();
}
function startRound() {
  const g = S.g, n = g.names.length;
  g.round++; g.prompt = drawP(g); g.subs = {}; g.k = 0; g.winner = null; g.sel = [];
  g.order = []; for (let s = 1; s < n; s++) g.order.push((g.czar + s) % n);
  go("prompt");
}
function endRound() {
  const g = S.g;
  for (const [p, cards] of Object.entries(g.subs)) {
    g.adisc.push(...cards);
    while (g.hands[p].length < HAND) { const c = drawA(g); if (!c) break; g.hands[p].push(c); }
  }
}

// ---------- screens ----------
let phase = "setup";
const app = () => $("app");
function scoreList(g, hi) {
  const rows = g.names.map((nm, i) => ({ nm, i, s: g.scores[i] })).sort((a, b) => b.s - a.s);
  return `<ol class="scores">${rows.map((r) => `<li class="${r.i === hi ? "hi" : ""}"><span>${esc(r.nm)}${r.i === g.czar && phase !== "final" ? ' <small>Richter</small>' : ""}</span><b>${r.s}</b></li>`).join("")}</ol>`;
}
const screens = {
  setup() {
    const n = S.players.length, cards = pool().length, prompts = S.packs.reduce((a, k) => a + PACKS[k].p.length, 0);
    const ok = n >= 3 && S.packs.length && cards >= need(n);
    app().innerHTML = `
      <div class="sec"><h2>Spieler</h2>
        <form class="row" id="addForm"><input id="nameIn" placeholder="Name eingeben" autocomplete="off" maxlength="16"><button class="main add" aria-label="Spieler hinzufügen">+</button></form>
        <div class="chips">${S.players.map((p, i) => `<span class="chip">${esc(p)}<button data-a="del" data-i="${i}" aria-label="${esc(p)} entfernen">×</button></span>`).join("")}</div>
        <p class="note">${n < 3 ? `Noch ${3 - n} Spieler nötig.` : `${n} Spieler bereit.`}</p></div>
      <div class="sec"><h2>Kartenpakete</h2>
        <div class="chips">${PACK_NAMES.map((k, i) => `<button class="pack${k === "Verflucht" ? " cursed" : ""}" data-a="pack" data-i="${i}" aria-pressed="${S.packs.includes(k)}">${k === "Verflucht" ? "💀 " : ""}${esc(k)}</button>`).join("")}</div>
        <p class="note">${S.packs.length ? `${prompts} Fragekarten, ${cards} Antwortkarten.` : "Wähl mindestens ein Paket."}${S.packs.length && n >= 3 && cards < need(n) ? ` Für ${n} Spieler sind das zu wenige Karten. Wähl mehr Pakete.` : ""}</p></div>
      <div class="sec"><div class="step"><span>Punkte zum Sieg</span><div class="ctl"><button data-a="tgt" data-i="-1" aria-label="Weniger">−</button><b>${S.target}</b><button data-a="tgt" data-i="1" aria-label="Mehr">+</button></div></div></div>
      <button class="main" data-a="start" ${ok ? "" : "disabled"}>Spiel starten</button>`;
    $("addForm").addEventListener("submit", (e) => { e.preventDefault(); const v = $("nameIn").value.trim(); if (v && S.players.length < 12) { S.players.push(v); go("setup"); } $("nameIn").focus(); });
  },
  prompt() {
    const g = S.g, pk = picks(g.prompt);
    app().innerHTML = `
      <p class="who">Runde ${g.round} · Richter</p><div class="pname">${esc(g.names[g.czar])}</div>
      <div class="black">${blankHTML(g.prompt)}${pk > 1 ? `<span class="pick">Wähle ${pk}</span>` : ""}</div>
      <p class="hint">Lies die Karte laut vor. Dann bekommen die anderen nacheinander das Handy.</p>
      <button class="main" data-a="collect">Antworten sammeln</button>
      <details class="board"><summary>Punktestand</summary>${scoreList(g)}<button class="ghost wide" data-a="quit">Spiel beenden</button></details>`;
  },
  pass() {
    const g = S.g, p = g.order[g.k];
    app().innerHTML = `
      <div class="dots">${g.order.map((_, i) => `<i class="${i < g.k ? "on" : ""}"></i>`).join("")}</div>
      <p class="who">Gib das Handy an</p><div class="pname">${esc(g.names[p])}</div>
      <div class="cover" data-a="hand" role="button" tabindex="0"><span class="big">🃏</span><b>Tippen, um deine Karten zu sehen</b><span>Nur ${esc(g.names[p])} schaut hin.</span></div>`;
  },
  hand() {
    const g = S.g, p = g.order[g.k], pk = picks(g.prompt), sel = g.sel, full = sel.length === pk;
    app().innerHTML = `
      <p class="who">${esc(g.names[p])}, wähle ${pk === 1 ? "eine Karte" : `${pk} Karten in Reihenfolge`}</p>
      <div class="black small">${full ? fill(g.prompt, sel.map((i) => g.hands[p][i])) : blankHTML(g.prompt)}</div>
      <div class="hand">${g.hands[p].map((c, i) => { const n = sel.indexOf(i); return `<button class="white${n >= 0 ? " sel" : ""}" data-a="sel" data-i="${i}">${n >= 0 && pk > 1 ? `<em>${n + 1}</em>` : ""}${esc(cap(c))}</button>`; }).join("")}</div>
      <div class="dock"><button class="main" data-a="submit" ${full ? "" : "disabled"}>${full ? "Abgeben & verdecken" : `Noch ${pk - sel.length} wählen`}</button></div>`;
  },
  jpass() {
    const g = S.g;
    app().innerHTML = `
      <p class="who">Alle haben abgegeben. Gib das Handy an</p><div class="pname">${esc(g.names[g.czar])}</div>
      <div class="cover" data-a="judge" role="button" tabindex="0"><span class="big">⚖️</span><b>Tippen, um die Antworten zu sehen</b><span>Lies alle laut vor. Dann wähle die beste.</span></div>`;
  },
  judge() {
    const g = S.g;
    app().innerHTML = `
      <p class="who">${esc(g.names[g.czar])}, welche Antwort gewinnt?</p>
      <div class="subs">${g.jorder.map((p, i) => `<button class="black sub${g.winner === p ? " sel" : ""}" data-a="pickw" data-i="${p}"><small>Antwort ${i + 1}</small>${fill(g.prompt, g.subs[p])}</button>`).join("")}</div>
      <div class="dock"><button class="main" data-a="crown" ${g.winner === null ? "disabled" : ""}>${g.winner === null ? "Tippe auf die beste Antwort" : "Diese Antwort gewinnt"}</button></div>`;
  },
  result() {
    const g = S.g, w = g.winner;
    app().innerHTML = `
      <p class="who">Punkt für</p><div class="pname win">${esc(g.names[w])}</div>
      <div class="black">${fill(g.prompt, g.subs[w])}</div>
      <div class="others">${g.jorder.filter((p) => p !== w).map((p) => `<div><b>${esc(g.names[p])}:</b> ${g.subs[p].map((c) => esc(cap(c))).join(" / ")}</div>`).join("")}</div>
      ${scoreList(g, w)}
      <button class="main" data-a="next">Nächste Runde · Richter: ${esc(g.names[(g.czar + 1) % g.names.length])}</button>`;
  },
  final() {
    const g = S.g, w = g.winner;
    app().innerHTML = `
      <div class="trophy">🏆</div><p class="who">Gewonnen hat</p><div class="pname win">${esc(g.names[w])}</div>
      <p class="hint">Mit ${g.scores[w]} Punkten und einem fragwürdigen Humor.</p>
      <div class="black">${fill(g.prompt, g.subs[w])}</div>
      ${scoreList(g, w)}
      <div class="btns"><button data-a="setup">Einstellungen</button><button class="main" data-a="again">Revanche</button></div>`;
  },
};
function go(p, keepScroll) {
  phase = p; if (S.g) S.g.phase = p;
  screens[p](); save();
  if (!keepScroll) scrollTo(0, 0);
}

const acts = {
  del(i) { S.players.splice(i, 1); go("setup", 1); },
  pack(i) { const k = PACK_NAMES[i]; S.packs = S.packs.includes(k) ? S.packs.filter((x) => x !== k) : PACK_NAMES.filter((x) => x === k || S.packs.includes(x)); go("setup", 1); },
  tgt(d) { S.target = Math.max(3, Math.min(15, S.target + d)); go("setup", 1); },
  start() { if (S.players.length >= 3) newGame(); },
  collect() { go("pass"); },
  hand() { S.g.sel = []; go("hand"); },
  sel(i) {
    const g = S.g, pk = picks(g.prompt), at = g.sel.indexOf(i);
    if (at >= 0) g.sel.splice(at, 1);
    else if (pk === 1) g.sel = [i];
    else if (g.sel.length < pk) g.sel.push(i);
    go("hand", 1);
  },
  submit() {
    const g = S.g, p = g.order[g.k];
    if (g.sel.length !== picks(g.prompt)) return;
    g.subs[p] = g.sel.map((i) => g.hands[p][i]);
    g.hands[p] = g.hands[p].filter((_, i) => !g.sel.includes(i));
    g.sel = []; g.k++;
    if (g.k < g.order.length) go("pass");
    else { g.jorder = shuffle(g.order); go("jpass"); }
  },
  judge() { go("judge"); },
  pickw(p) { S.g.winner = p; go("judge", 1); },
  crown() {
    const g = S.g; if (g.winner === null) return;
    g.scores[g.winner]++;
    endRound();
    go(g.scores[g.winner] >= g.target ? "final" : "result");
  },
  next() { const g = S.g; g.czar = (g.czar + 1) % g.names.length; startRound(); },
  again() { newGame(); },
  setup() { S.g = null; go("setup"); },
  quit() { if (confirm("Spiel wirklich beenden? Der Punktestand geht verloren.")) { S.g = null; go("setup"); } },
};
document.querySelector("main").addEventListener("click", (e) => {
  const b = e.target.closest("[data-a]"); if (!b || b.disabled) return;
  acts[b.dataset.a](b.dataset.i === undefined ? undefined : +b.dataset.i);
});
document.querySelector("main").addEventListener("keydown", (e) => {
  const b = e.target.closest(".cover[data-a]"); if (b && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); acts[b.dataset.a](); }
});
// Secret screens close when the app goes to the background.
document.addEventListener("visibilitychange", () => {
  if (!document.hidden || !S.g) return;
  if (phase === "hand") { S.g.sel = []; go("pass"); } else if (phase === "judge") go("jpass");
});

$("rulesBtn").addEventListener("click", () => { try { $("rules").showModal(); } catch (e) { $("rules").setAttribute("open", ""); } });
$("closeRules").addEventListener("click", () => $("rules").close());

function start() {
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { /* bad save: start new */ }
  S = Object.assign({}, def, saved);
  if (!Array.isArray(S.players)) S.players = [];
  if (!Array.isArray(S.packs)) S.packs = PACK_NAMES.slice();
  S.packs = S.packs.filter((k) => PACKS[k]);
  let p = S.g && screens[S.g.phase] ? S.g.phase : "setup";
  if (!S.g) p = "setup";
  if (p === "hand") { S.g.sel = []; p = "pass"; }  // never reopen a secret hand on start
  if (p === "judge") p = "jpass";
  go(p);
}
start();

// Second guard against zoom on iOS: a fast second tap outside of buttons and inputs.
document.addEventListener("dblclick", (e) => e.preventDefault(), { passive: false });
let lastTouchEnd = 0;
document.addEventListener("touchend", (e) => { const now = Date.now(); if (now - lastTouchEnd < 350 && !e.target.closest("button, a, input, label, summary")) e.preventDefault(); lastTouchEnd = now; }, { passive: false });
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).catch(() => {});
})();
