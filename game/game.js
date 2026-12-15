"use strict";
/* Twin Postcards — game logic.
   Instant play: the first postcard is on screen and clickable immediately.
   Click either picture; found differences ring gold on BOTH twins.
   Gentle mistakes, 3 hints, hold-to-blink compare, zoom lens, keyboard ring,
   per-scene stars and progress saved on the device. No network, no assets. */

const $ = (id) => document.getElementById(id);
const canvasA = $("canvas-a"), canvasB = $("canvas-b");
const overlayA = $("overlay-a"), overlayB = $("overlay-b");
const params = new URLSearchParams(location.search);
const shotMode = params.has("shot");

const state = {
  scene: 0,
  found: new Set(),
  hintsLeft: 3,
  mistakes: 0,
  hintsUsed: 0,
  seconds: 0,
  score: 0,
  sound: true,
  zoom: false,
  blinking: false,
  finished: false,
  cross: { x: 400, y: 300, visible: false },
  done: {},          // scene index -> best stars
};
try {
  const saved = JSON.parse(localStorage.getItem("twin-postcards") || "{}");
  if (saved.done) state.done = saved.done;
  if (typeof saved.score === "number") state.score = saved.score;
} catch (e) { /* fresh start */ }

let audioCtx = null;
function beep(freq, dur, type, gain) {
  if (!state.sound) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = type || "sine"; o.frequency.value = freq;
    g.gain.setValueAtTime(gain || 0.12, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
    o.connect(g).connect(audioCtx.destination);
    o.start(); o.stop(audioCtx.currentTime + dur);
  } catch (e) { /* sound is a garnish */ }
}
const sndFound = () => { beep(880, 0.16, "sine", 0.14); setTimeout(() => beep(1318, 0.22, "sine", 0.12), 90); };
const sndMiss = () => beep(196, 0.18, "triangle", 0.08);
const sndWin = () => [659, 880, 1046, 1318].forEach((f, i) => setTimeout(() => beep(f, 0.3, "sine", 0.13), i * 130));

function toast(msg, bad) {
  const t = $("toast");
  t.textContent = msg;
  t.classList.toggle("bad", !!bad);
}
function fmtTime(s) {
  return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
}
function save() {
  try { localStorage.setItem("twin-postcards", JSON.stringify({ done: state.done, score: state.score })); }
  catch (e) { /* private mode */ }
}

/* ---------- rendering ---------- */
function drawScene() {
  const scene = SCENES[state.scene];
  scene.draw(canvasA.getContext("2d"), 0);
  scene.draw(canvasB.getContext("2d"), state.blinking ? 0 : 1);
}
function ringEl(diff, cls) {
  const el = document.createElement("div");
  el.className = "ring " + (cls || "");
  el.style.left = (diff.x / W * 100) + "%";
  el.style.top = (diff.y / H * 100) + "%";
  el.style.width = (diff.r * 2 / W * 100) + "%";
  el.style.aspectRatio = "1";
  return el;
}
function renderOverlays(popIndex) {
  overlayA.innerHTML = ""; overlayB.innerHTML = "";
  const scene = SCENES[state.scene];
  state.found.forEach((i) => {
    const cls = i === popIndex ? "pop" : "";
    overlayA.appendChild(ringEl(scene.diffs[i], cls));
    overlayB.appendChild(ringEl(scene.diffs[i], cls));
  });
  if (state.cross.visible) {
    const ch = document.createElement("div");
    ch.className = "crosshair";
    ch.style.left = (state.cross.x / W * 100) + "%";
    ch.style.top = (state.cross.y / H * 100) + "%";
    overlayA.appendChild(ch);
    overlayB.appendChild(ch.cloneNode());
  }
}
function burst(overlay, x, y) {
  const b = document.createElement("div");
  b.className = "burst";
  b.style.left = (x / W * 100) + "%";
  b.style.top = (y / H * 100) + "%";
  const colors = ["#ffd166", "#ff5d8f", "#2ec4b6", "#4361ee", "#fb8500"];
  for (let i = 0; i < 14; i++) {
    const p = document.createElement("i");
    const a = (i / 14) * Math.PI * 2;
    p.style.background = colors[i % colors.length];
    p.style.setProperty("--dx", Math.cos(a) * 74 + "px");
    p.style.setProperty("--dy", Math.sin(a) * 74 + "px");
    b.appendChild(p);
  }
  overlay.appendChild(b);
  setTimeout(() => b.remove(), 760);
}
function renderHud() {
  const scene = SCENES[state.scene];
  const total = scene.diffs.length;
  const found = state.found.size;
  $("scene-kicker").textContent = "Postcard " + (state.scene + 1) + " of " + SCENES.length;
  $("scene-name").textContent = scene.name;
  $("cap-a").textContent = scene.capA;
  $("cap-b").textContent = scene.capB;
  $("found-count").textContent = found;
  document.querySelector(".counter-of").textContent = "/" + total + " found";
  $("remain-text").textContent = found === total
    ? "all found — postcard complete!"
    : (total - found) + " still hiding";
  $("versus-count").textContent = found;
  $("timer").textContent = fmtTime(state.seconds);
  $("score").textContent = state.score.toLocaleString("en-US");
  $("hints").textContent = state.hintsLeft;
  const dots = $("dots");
  dots.innerHTML = "";
  for (let i = 0; i < total; i++) {
    const d = document.createElement("i");
    if (i < found) d.className = "on";
    dots.appendChild(d);
  }
  document.querySelectorAll("#scene-picker button").forEach((btn, i) => {
    btn.classList.toggle("active", i === state.scene);
    const star = btn.querySelector(".done");
    if (star) star.textContent = state.done[i] ? " ★".repeat(state.done[i]) : "";
  });
}

/* ---------- scene flow ---------- */
function loadScene(index, keepScore) {
  state.scene = ((index % SCENES.length) + SCENES.length) % SCENES.length;
  state.found = new Set();
  state.hintsLeft = 3;
  state.hintsUsed = 0;
  state.mistakes = 0;
  state.seconds = 0;
  state.finished = false;
  state.blinking = false;
  $("win-card").hidden = true;
  drawScene();
  renderOverlays();
  renderHud();
  if (!keepScore) toast("Find all 7 differences in “" + SCENES[state.scene].name + "”. Click either picture.");
}
function finishScene() {
  state.finished = true;
  const clean = state.mistakes + state.hintsUsed * 2;
  const stars = clean <= 1 ? 3 : clean <= 5 ? 2 : 1;
  const bonus = Math.max(0, 600 - state.seconds * 2) + (state.hintsUsed === 0 ? 300 : 0);
  state.score += bonus;
  if (!state.done[state.scene] || state.done[state.scene] < stars) state.done[state.scene] = stars;
  save();
  $("win-stars").innerHTML = "★".repeat(stars) + '<span class="dim">' + "★".repeat(3 - stars) + "</span>";
  const allDone = SCENES.every((_, i) => state.done[i]);
  $("win-title").textContent = allDone ? "All 6 postcards complete!" : "Postcard complete!";
  $("win-text").textContent =
    "7/7 found in " + fmtTime(state.seconds) + " · " + state.mistakes + " gentle misses · " +
    state.hintsUsed + " hints · +" + bonus + " bonus points" +
    (allDone ? " · 42 differences in total. Play any postcard again for a cleaner run!" : "");
  $("win-next").textContent = allDone ? "Back to postcard 1 ↺" : "Next postcard →";
  $("win-card").hidden = false;
  sndWin();
  renderHud();
}

/* ---------- guessing ---------- */
function guess(x, y, overlay) {
  if (state.finished) return;
  const scene = SCENES[state.scene];
  let best = -1, bestDist = Infinity;
  scene.diffs.forEach((d, i) => {
    if (state.found.has(i)) return;
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist <= d.r && dist < bestDist) { best = i; bestDist = dist; }
  });
  if (best >= 0) {
    state.found.add(best);
    state.score += 150;
    sndFound();
    renderOverlays(best);
    burst(overlayA, scene.diffs[best].x, scene.diffs[best].y);
    burst(overlayB, scene.diffs[best].x, scene.diffs[best].y);
    const left = scene.diffs.length - state.found.size;
    toast("✓ " + scene.diffs[best].label + (left ? " — " + left + " still hiding." : ""));
    renderHud();
    if (left === 0) setTimeout(finishScene, 650);
  } else {
    state.mistakes++;
    sndMiss();
    const miss = document.createElement("div");
    miss.className = "miss";
    miss.textContent = "✕";
    miss.style.left = (x / W * 100) + "%";
    miss.style.top = (y / H * 100) + "%";
    overlay.appendChild(miss);
    setTimeout(() => miss.remove(), 820);
    toast("Not there — the twins agree at that spot. Keep looking!", true);
  }
}
function canvasPoint(ev, canvas) {
  const rect = canvas.getBoundingClientRect();
  /* account for the zoom-lens transform: the rect already includes it,
     and the transform-origin keeps the mapping linear across the rect */
  return {
    x: (ev.clientX - rect.left) / rect.width * W,
    y: (ev.clientY - rect.top) / rect.height * H,
  };
}
[[canvasA, overlayA], [canvasB, overlayB]].forEach(([canvas, overlay]) => {
  canvas.addEventListener("click", (ev) => {
    const p = canvasPoint(ev, canvas);
    guess(p.x, p.y, overlay);
  });
  canvas.addEventListener("mousemove", (ev) => {
    if (!state.zoom) return;
    const rect = canvas.getBoundingClientRect();
    const wrap = canvas.parentElement.getBoundingClientRect();
    const zx = ((ev.clientX - wrap.left) / wrap.width * 100).toFixed(1) + "%";
    const zy = ((ev.clientY - wrap.top) / wrap.height * 100).toFixed(1) + "%";
    [$("wrap-a"), $("wrap-b")].forEach((wrapEl) => {
      wrapEl.style.setProperty("--zx", zx);
      wrapEl.style.setProperty("--zy", zy);
    });
    void rect;
  });
});

/* ---------- tools ---------- */
function useHint() {
  if (state.finished) return;
  const scene = SCENES[state.scene];
  const remaining = scene.diffs.map((d, i) => i).filter((i) => !state.found.has(i));
  if (!remaining.length) return;
  if (state.hintsLeft <= 0) { toast("No hints left on this postcard — try blink-compare!", true); return; }
  state.hintsLeft--; state.hintsUsed++;
  state.score = Math.max(0, state.score - 50);
  const i = remaining[Math.floor(Math.random() * remaining.length)];
  [overlayA, overlayB].forEach((ov) => {
    const el = ringEl(scene.diffs[i], "hint-pulse");
    ov.appendChild(el);
    setTimeout(() => el.remove(), 3000);
  });
  beep(1174, 0.2, "sine", 0.1);
  toast("Hint: look inside the pink ring… (" + state.hintsLeft + " hints left)");
  renderHud();
}
function setBlink(on) {
  if (state.blinking === on) return;
  state.blinking = on;
  $("btn-blink").classList.toggle("held", on);
  drawScene();
  if (on) toast("Blink! Postcard B is showing the original — release to spot what jumps.");
}
function setZoom(on) {
  state.zoom = on;
  $("boards").classList.toggle("zoomed", on);
  $("btn-zoom").classList.toggle("held", on);
  toast(on ? "Zoom lens on — move the mouse to pan both pictures together."
           : "Zoom lens off.");
}
$("btn-hint").addEventListener("click", useHint);
$("btn-zoom").addEventListener("click", () => setZoom(!state.zoom));
$("btn-restart").addEventListener("click", () => loadScene(state.scene));
$("btn-sound").addEventListener("click", (ev) => {
  state.sound = !state.sound;
  ev.currentTarget.innerHTML = state.sound ? "🔊 Sound on" : "🔇 Sound off";
});
const blinkBtn = $("btn-blink");
blinkBtn.addEventListener("pointerdown", (ev) => { ev.preventDefault(); setBlink(true); });
["pointerup", "pointerleave", "pointercancel"].forEach((t) =>
  blinkBtn.addEventListener(t, () => setBlink(false)));
$("win-next").addEventListener("click", () => loadScene(state.scene + 1));
$("win-replay").addEventListener("click", () => loadScene(state.scene));

/* ---------- keyboard ---------- */
document.addEventListener("keydown", (ev) => {
  const k = ev.key.toLowerCase();
  if (k === "h") useHint();
  else if (k === "b") setBlink(true);
  else if (k === "z") setZoom(!state.zoom);
  else if (k === "n") loadScene(state.scene + 1);
  else if (k === "enter" && state.cross.visible) guess(state.cross.x, state.cross.y, overlayA);
  else if (k.startsWith("arrow")) {
    ev.preventDefault();
    state.cross.visible = true;
    const step = ev.shiftKey ? 8 : 26;
    if (k === "arrowleft") state.cross.x -= step;
    if (k === "arrowright") state.cross.x += step;
    if (k === "arrowup") state.cross.y -= step;
    if (k === "arrowdown") state.cross.y += step;
    state.cross.x = Math.max(10, Math.min(W - 10, state.cross.x));
    state.cross.y = Math.max(10, Math.min(H - 10, state.cross.y));
    renderOverlays();
  }
});
document.addEventListener("keyup", (ev) => {
  if (ev.key.toLowerCase() === "b") setBlink(false);
});

/* ---------- scene picker ---------- */
const picker = $("scene-picker");
SCENES.forEach((scene, i) => {
  const btn = document.createElement("button");
  btn.innerHTML = '<span class="swatch" style="background:' + scene.swatch + '"></span>' +
    (i + 1) + ". " + scene.name + '<span class="done"></span>';
  btn.addEventListener("click", () => loadScene(i));
  picker.appendChild(btn);
});

/* ---------- timer ---------- */
setInterval(() => {
  if (!state.finished && !shotMode) {
    state.seconds++;
    $("timer").textContent = fmtTime(state.seconds);
  }
}, 1000);

/* ---------- boot / screenshot staging ----------
   ?shot=N opens postcard N with 3 differences already ringed and a fixed
   clock, so screenshots show real mid-game play: markers found, several
   still unfound, and the remaining counter. ?scene=N just opens it. */
(function boot() {
  const wanted = parseInt(params.get("shot") || params.get("scene") || "1", 10);
  const index = Math.max(0, Math.min(SCENES.length - 1, (isNaN(wanted) ? 1 : wanted) - 1));
  loadScene(index, true);
  if (shotMode) {
    state.found = new Set([0, 1, 4]);
    state.seconds = 74;
    state.score = 1250;
    state.hintsLeft = 2;
    state.done = { 0: 3 };
    drawScene();
    renderOverlays();
    renderHud();
    const scene = SCENES[state.scene];
    toast("✓ " + scene.diffs[4].label + " — 4 still hiding.");
  } else {
    toast("Find all 7 differences. Wrong clicks are gentle — no time penalty. Hold B to blink-compare!");
  }
})();
