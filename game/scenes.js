"use strict";
/* Twin Postcards — six hand-coded canvas scenes.
   Every scene is drawn twice from the same code: variant 0 is Postcard A,
   variant 1 is Postcard B. The ONLY differences between the twins are the
   seven listed spots, so every difference is fair, findable and clickable.
   Canvas space is 800 x 600 for both pictures. */

const W = 800, H = 600;

/* ---------- tiny drawing helpers ---------- */
function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
function circ(c, x, y, r, fill) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function ell(c, x, y, rx, ry, fill, rot) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function poly(c, pts, fill) {
  c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function line(c, x1, y1, x2, y2, color, width) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = color; c.lineWidth = width; c.lineCap = "round"; c.stroke();
}
function grad(c, x0, y0, x1, y1, stops) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  for (const [at, col] of stops) g.addColorStop(at, col);
  return g;
}
/* deterministic speckle so both twins share identical texture */
function speckle(c, seed, n, x0, y0, x1, y1, colors, rMin, rMax) {
  let s = seed >>> 0;
  const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  for (let i = 0; i < n; i++) {
    const x = x0 + rnd() * (x1 - x0), y = y0 + rnd() * (y1 - y0);
    const r = rMin + rnd() * (rMax - rMin);
    circ(c, x, y, r, colors[Math.floor(rnd() * colors.length)]);
  }
}
function cloud(c, x, y, s, fill) {
  c.fillStyle = fill || "rgba(255,255,255,.95)";
  ell(c, x, y, 46 * s, 24 * s, c.fillStyle);
  ell(c, x - 36 * s, y + 7 * s, 32 * s, 18 * s, c.fillStyle);
  ell(c, x + 38 * s, y + 7 * s, 34 * s, 19 * s, c.fillStyle);
  ell(c, x + 2 * s, y - 14 * s, 30 * s, 21 * s, c.fillStyle);
}
function sun(c, x, y, r, shades) {
  c.save();
  c.strokeStyle = "#ffb703"; c.lineWidth = 7; c.lineCap = "round";
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    c.beginPath();
    c.moveTo(x + Math.cos(a) * (r + 8), y + Math.sin(a) * (r + 8));
    c.lineTo(x + Math.cos(a) * (r + 24), y + Math.sin(a) * (r + 24));
    c.stroke();
  }
  circ(c, x, y, r, "#ffd166");
  circ(c, x, y, r - 7, "#ffe29a");
  if (shades) {
    rr(c, x - r * 0.72, y - r * 0.32, r * 0.62, r * 0.42, 8); c.fillStyle = "#263238"; c.fill();
    rr(c, x + r * 0.10, y - r * 0.32, r * 0.62, r * 0.42, 8); c.fill();
    line(c, x - r * 0.10, y - r * 0.18, x + r * 0.10, y - r * 0.18, "#263238", 5);
  } else {
    circ(c, x - r * 0.34, y - r * 0.12, 4.5, "#7a4a12");
    circ(c, x + r * 0.34, y - r * 0.12, 4.5, "#7a4a12");
  }
  c.beginPath(); c.arc(x, y + r * 0.08, r * 0.42, 0.25, Math.PI - 0.25);
  c.strokeStyle = "#7a4a12"; c.lineWidth = 4.5; c.stroke();
  ell(c, x - r * 0.58, y + r * 0.28, 8, 5.5, "rgba(255,120,120,.65)");
  ell(c, x + r * 0.58, y + r * 0.28, 8, 5.5, "rgba(255,120,120,.65)");
  c.restore();
}
function flower(c, x, y, s, petal, centre) {
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    ell(c, x + Math.cos(a) * 9 * s, y + Math.sin(a) * 9 * s, 8 * s, 6 * s, petal, a);
  }
  circ(c, x, y, 5.5 * s, centre || "#ffd166");
}
function leafyTree(c, x, y, s, greens) {
  rr(c, x - 9 * s, y, 18 * s, 78 * s, 7 * s); c.fillStyle = "#8a5a33"; c.fill();
  const blobs = [[0,-58,52],[-42,-30,38],[42,-30,38],[-20,-78,36],[22,-80,34],[0,-22,42]];
  blobs.forEach(([dx, dy, r], i) => circ(c, x + dx * s, y + dy * s, r * s, greens[i % greens.length]));
  speckle(c, 77 + x, 26, x - 62 * s, y - 108 * s, x + 62 * s, y - 6 * s,
          ["rgba(255,255,255,.20)", "rgba(0,80,30,.18)"], 3, 7);
}
function bird(c, x, y, s, color) {
  c.beginPath();
  c.arc(x - 11 * s, y, 11 * s, Math.PI * 1.08, Math.PI * 1.92);
  c.arc(x + 11 * s, y, 11 * s, Math.PI * 1.08, Math.PI * 1.92);
  c.strokeStyle = color; c.lineWidth = 3.4 * s; c.lineCap = "round"; c.stroke();
}
function cat(c, x, y, s, fur, stripe) {
  ell(c, x, y + 16 * s, 24 * s, 19 * s, fur);                    // body
  circ(c, x, y - 12 * s, 19 * s, fur);                           // head
  poly(c, [[x - 17 * s, y - 24 * s], [x - 13 * s, y - 42 * s], [x - 3 * s, y - 28 * s]], fur);
  poly(c, [[x + 17 * s, y - 24 * s], [x + 13 * s, y - 42 * s], [x + 3 * s, y - 28 * s]], fur);
  poly(c, [[x - 13.5 * s, y - 27 * s], [x - 11.5 * s, y - 36 * s], [x - 6 * s, y - 28 * s]], "#ffb3c1");
  poly(c, [[x + 13.5 * s, y - 27 * s], [x + 11.5 * s, y - 36 * s], [x + 6 * s, y - 28 * s]], "#ffb3c1");
  if (stripe) for (let i = -1; i <= 1; i++) line(c, x + i * 9 * s, y - 30 * s, x + i * 9 * s, y - 21 * s, stripe, 3.4 * s);
  circ(c, x - 7 * s, y - 13 * s, 2.8 * s, "#263238");
  circ(c, x + 7 * s, y - 13 * s, 2.8 * s, "#263238");
  poly(c, [[x - 3 * s, y - 6 * s], [x + 3 * s, y - 6 * s], [x, y - 2.5 * s]], "#e56b8c");
  c.beginPath(); c.arc(x, y - 3 * s, 6 * s, 0.3, Math.PI - 0.3);
  c.strokeStyle = "#263238"; c.lineWidth = 2 * s; c.stroke();
  /* tail curling round the side */
  c.beginPath(); c.arc(x + 26 * s, y + 20 * s, 15 * s, -0.4, Math.PI * 0.95);
  c.strokeStyle = fur; c.lineWidth = 8 * s; c.lineCap = "round"; c.stroke();
  ell(c, x - 12 * s, y + 33 * s, 9 * s, 5 * s, fur);
  ell(c, x + 12 * s, y + 33 * s, 9 * s, 5 * s, fur);
}
function windowPane(c, x, y, w, h, glass, frame) {
  rr(c, x - 5, y - 5, w + 10, h + 10, 9); c.fillStyle = frame || "#ffffff"; c.fill();
  rr(c, x, y, w, h, 6); c.fillStyle = glass; c.fill();
  line(c, x + w / 2, y, x + w / 2, y + h, frame || "#ffffff", 5);
  line(c, x, y + h / 2, x + w, y + h / 2, frame || "#ffffff", 5);
  poly(c, [[x + 6, y + h - 8], [x + w * 0.45, y + 6], [x + w * 0.68, y + 6], [x + 26, y + h - 8]],
       "rgba(255,255,255,.35)");
}
function awning(c, x, y, w, h, colA, colB) {
  const n = 8, sw = w / n;
  for (let i = 0; i < n; i++) {
    c.fillStyle = i % 2 ? colB : colA;
    c.beginPath();
    c.moveTo(x + i * sw, y);
    c.lineTo(x + (i + 1) * sw, y);
    c.lineTo(x + (i + 1) * sw + 8, y + h);
    c.lineTo(x + i * sw + 8, y + h);
    c.closePath(); c.fill();
    c.beginPath(); c.arc(x + i * sw + sw / 2 + 8, y + h, sw / 2, 0, Math.PI);
    c.fill();
  }
}
function bunting(c, x1, y1, x2, y2, sag, colors, n) {
  c.beginPath(); c.moveTo(x1, y1);
  c.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag, x2, y2);
  c.strokeStyle = "rgba(90,60,30,.75)"; c.lineWidth = 3; c.stroke();
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const px = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * (x1 + x2) / 2 + t * t * x2;
    const py = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + sag) + t * t * y2;
    poly(c, [[px - 13, py], [px + 13, py], [px, py + 30]], colors[i % colors.length]);
  }
}

/* ================= SCENE 1 · Sunny Bakery Lane ================= */
function drawBakery(c, v) {
  c.fillStyle = grad(c, 0, 0, 0, H, [[0, "#7fd4ff"], [0.55, "#c9f0ff"], [1, "#fff3c4"]]);
  c.fillRect(0, 0, W, H);
  sun(c, 104, 96, 40, v === 1);                                   /* diff 1 */
  cloud(c, 300, 72, 0.9); cloud(c, 585, 58, 0.75); cloud(c, 712, 118, 0.6);
  bird(c, 430, 96, 0.9, "#3a6ea5"); bird(c, 478, 122, 0.7, "#3a6ea5");

  /* left pink house */
  c.fillStyle = "#ffb3c1"; c.fillRect(28, 210, 196, 300);
  poly(c, [[12, 216], [126, 128], [240, 216]], "#c44569");
  windowPane(c, 58, 248, 56, 68, "#bde0fe");
  windowPane(c, 140, 248, 56, 68, "#bde0fe");
  rr(c, 50, 322, 154, 20, 8); c.fillStyle = "#8a5a33"; c.fill();
  [70, 105, 140, 175].forEach((x, i) => flower(c, x, 318, 0.85, ["#ff5d8f", "#ffd166", "#c77dff", "#ff8c42"][i]));
  rr(c, 92, 400, 68, 110, 30); c.fillStyle = "#7f5539"; c.fill();
  circ(c, 146, 458, 5, "#ffd166");

  /* centre bakery */
  c.fillStyle = "#fff1d6"; c.fillRect(252, 176, 300, 334);
  poly(c, [[236, 184], [402, 92], [568, 184]], "#e76f51");
  rr(c, 252, 176, 300, 14, 6); c.fillStyle = "#f4a261"; c.fill();
  /* hanging sign: croissant vs pretzel */
  line(c, 402, 196, 402, 216, "#7f5539", 5);
  circ(c, 402, 252, 37, "#fffaf0");
  c.beginPath(); c.arc(402, 252, 37, 0, Math.PI * 2);
  c.strokeStyle = "#e76f51"; c.lineWidth = 6; c.stroke();
  if (v === 0) {                                                  /* diff 5 */
    ell(c, 402, 254, 26, 15, "#e09f3e", -0.25);
    ell(c, 380, 262, 12, 9, "#c97b2d", -0.7);
    ell(c, 424, 246, 12, 9, "#c97b2d", 0.5);
    line(c, 392, 242, 388, 264, "#a85f1d", 4);
    line(c, 410, 240, 408, 264, "#a85f1d", 4);
  } else {
    c.beginPath(); c.arc(402, 254, 21, 0, Math.PI * 2);
    c.strokeStyle = "#b06a28"; c.lineWidth = 11; c.stroke();
    line(c, 386, 240, 418, 270, "#b06a28", 10);
    line(c, 418, 240, 386, 270, "#b06a28", 10);
    speckle(c, 5, 9, 384, 236, 420, 272, ["#fff3d6"], 2, 3);
  }
  windowPane(c, 282, 222, 62, 76, "#caf0f8");
  windowPane(c, 462, 222, 62, 76, "#caf0f8");
  awning(c, 272, 330, 262, 42, v === 0 ? "#e63946" : "#2a9d8f", "#ffffff"); /* diff 2 */
  /* shop window with bread */
  rr(c, 286, 384, 150, 104, 10); c.fillStyle = "#ffffff"; c.fill();
  rr(c, 293, 391, 136, 90, 7); c.fillStyle = "#ffe8c2"; c.fill();
  line(c, 293, 438, 429, 438, "#d9a05b", 6);
  [318, 356, 394].forEach(x => { ell(c, x, 424, 17, 11, "#e09f3e"); line(c, x - 8, 418, x - 3, 428, "#a85f1d", 3); });
  [322, 362, 400].forEach(x => { circ(c, x, 464, 13, "#f2c078"); circ(c, x, 464, 6, "#e09f3e"); });
  /* door + wreath */
  rr(c, 462, 382, 72, 128, 12); c.fillStyle = "#2a9d8f"; c.fill();
  windowPane(c, 478, 396, 40, 44, "#caf0f8", "#1d7874");
  circ(c, 522, 452, 5, "#ffd166");
  if (v === 0) {                                                  /* diff 7 */
    c.beginPath(); c.arc(498, 462, 17, 0, Math.PI * 2);
    c.strokeStyle = "#2d6a4f"; c.lineWidth = 10; c.stroke();
    speckle(c, 9, 10, 482, 446, 514, 478, ["#e63946", "#ffd166"], 2.6, 3.6);
  } else {
    poly(c, [[498, 462], [476, 448], [476, 476]], "#e63946");
    poly(c, [[498, 462], [520, 448], [520, 476]], "#e63946");
    circ(c, 498, 462, 7, "#c1121f");
  }

  /* right mint house, cat in the top window */
  c.fillStyle = "#b7e4c7"; c.fillRect(580, 226, 192, 284);
  poly(c, [[564, 232], [676, 150], [788, 232]], "#40916c");
  rr(c, 616, 258, 84, 96, 10); c.fillStyle = "#ffffff"; c.fill();
  rr(c, 623, 265, 70, 82, 7); c.fillStyle = "#caf0f8"; c.fill();
  if (v === 0) cat(c, 658, 318, 1.05, "#f4a261", "#d97b36");      /* diff 3 */
  else {
    poly(c, [[623, 265], [658, 265], [640, 347], [623, 347]], "#ff8fab");
    poly(c, [[693, 265], [658, 265], [676, 347], [693, 347]], "#ff8fab");
    flower(c, 658, 306, 1.1, "#ffd166", "#e76f51");
  }
  rr(c, 606, 356, 104, 18, 8); c.fillStyle = "#8a5a33"; c.fill();
  [626, 658, 690].forEach((x, i) => flower(c, x, 352, 0.8, ["#c77dff", "#ff5d8f", "#ffd166"][i]));
  windowPane(c, 606, 398, 52, 64, "#bde0fe");
  windowPane(c, 688, 398, 52, 64, "#bde0fe");

  bunting(c, 240, 196, 580, 196, 44, ["#e63946", "#ffd166", "#2a9d8f", "#ff8fab", "#4361ee"], 9);

  /* street */
  c.fillStyle = "#e8c39e"; c.fillRect(0, 510, W, 90);
  c.fillStyle = "#d9a05b"; c.fillRect(0, 510, W, 10);
  speckle(c, 31, 90, 8, 528, 792, 592, ["rgba(160,105,55,.35)", "rgba(255,240,210,.5)"], 4, 9);
  leafyTree(c, 252, 442, 0.85, ["#40916c", "#52b788", "#2d6a4f"]);
  leafyTree(c, 566, 452, 0.7, ["#52b788", "#40916c", "#74c69d"]);

  /* bicycle: red vs blue */
  const bike = v === 0 ? "#e63946" : "#4361ee";                   /* diff 4 */
  c.lineWidth = 6; c.strokeStyle = "#3a3a3a";
  [128, 214].forEach(x => { c.beginPath(); c.arc(x, 522, 27, 0, Math.PI * 2); c.stroke(); });
  line(c, 128, 522, 168, 478, bike, 7);
  line(c, 168, 478, 214, 522, bike, 7);
  line(c, 128, 522, 196, 484, bike, 7);
  line(c, 196, 484, 214, 522, bike, 7);
  line(c, 168, 478, 196, 484, bike, 7);
  line(c, 160, 472, 178, 472, "#3a3a3a", 7);
  line(c, 200, 484, 208, 466, "#3a3a3a", 6);
  line(c, 196, 466, 220, 462, "#3a3a3a", 6);
  poly(c, [[216, 468], [248, 468], [242, 492], [222, 492]], "#b08968");
  flower(c, 226, 464, 0.75, "#ff5d8f"); flower(c, 240, 462, 0.7, "#ffd166");

  /* pigeons: three vs two */
  const pigeon = (x, y, flip) => {
    ell(c, x, y, 17, 12, "#9db2ce", flip ? 0.15 : -0.15);
    circ(c, x + (flip ? -16 : 16), y - 10, 8, "#6d8ea0");
    poly(c, [[x + (flip ? -22 : 22), y - 11], [x + (flip ? -31 : 31), y - 8], [x + (flip ? -22 : 22), y - 5]], "#f4a261");
    circ(c, x + (flip ? -18 : 18), y - 12, 2.2, "#263238");
    poly(c, [[x - (flip ? -14 : 14), y - 2], [x - (flip ? -30 : 30), y - 10], [x - (flip ? -28 : 28), y + 4]], "#7d94b8");
    line(c, x - 4, y + 11, x - 4, y + 18, "#e76f51", 3);
    line(c, x + 5, y + 11, x + 5, y + 18, "#e76f51", 3);
  };
  pigeon(632, 540, false);
  pigeon(688, 556, true);
  if (v === 0) pigeon(736, 536, false);                           /* diff 6 */
  else flower(c, 736, 548, 0.9, "#c77dff");
  /* bread crates + chalkboard */
  rr(c, 300, 528, 74, 40, 6); c.fillStyle = "#b08968"; c.fill();
  [316, 340, 362].forEach(x => ell(c, x, 528, 15, 10, "#e09f3e"));
  rr(c, 448, 516, 52, 58, 6); c.fillStyle = "#35524a"; c.fill();
  rr(c, 448, 516, 52, 58, 6); c.strokeStyle = "#8a5a33"; c.lineWidth = 6; c.stroke();
  c.fillStyle = "#ffffff"; c.font = "bold 17px Trebuchet MS"; c.textAlign = "center";
  c.fillText("FRESH", 474, 542); c.fillText("DAILY", 474, 563);
}

/* ================= SCENE 2 · Harbour at Noon ================= */
function drawHarbour(c, v) {
  c.fillStyle = grad(c, 0, 0, 0, H, [[0, "#6ecbff"], [0.5, "#c8f2ff"], [1, "#e8fbff"]]);
  c.fillRect(0, 0, W, H);
  sun(c, 712, 84, 36, false);
  cloud(c, 210, 70, 0.9); cloud(c, 470, 54, 0.7); cloud(c, 610, 128, 0.55);
  /* distant hills */
  ell(c, 90, 330, 230, 90, "#8fd0b2");
  ell(c, 720, 336, 240, 96, "#7cc7a4");
  /* sea */
  c.fillStyle = grad(c, 0, 318, 0, H, [[0, "#38b6d3"], [1, "#1273a8"]]);
  c.fillRect(0, 318, W, H - 318);
  c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = 4; c.lineCap = "round";
  let s = 1234; const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  for (let i = 0; i < 42; i++) {
    const x = 16 + rnd() * 740, y = 336 + rnd() * 150, w = 22 + rnd() * 34;
    c.beginPath(); c.arc(x, y, w / 2, Math.PI * 1.12, Math.PI * 1.88); c.stroke();
  }
  /* lighthouse on rocks: red vs teal stripes */
  poly(c, [[38, 470], [210, 470], [178, 398], [70, 398]], "#8d99ae");
  poly(c, [[70, 398], [178, 398], [158, 470], [92, 470]], "#a8b6c8");
  const stripe = v === 0 ? "#e63946" : "#2a9d8f";                 /* diff 1 */
  for (let i = 0; i < 4; i++) {
    const y = 398 - i * 52, wTop = 62 - i * 7, wBot = 69 - i * 7;
    poly(c, [[124 - wBot / 2, y], [124 + wBot / 2, y], [124 + wTop / 2, y - 52], [124 - wTop / 2, y - 52]],
         i % 2 ? "#ffffff" : stripe);
  }
  rr(c, 92, 164, 64, 30, 6); c.fillStyle = "#35524a"; c.fill();
  rr(c, 106, 132, 36, 34, 6); c.fillStyle = "#ffd166"; c.fill();
  poly(c, [[98, 134], [124, 104], [150, 134]], "#c1121f");
  windowPane(c, 112, 300, 24, 32, "#caf0f8", "#35524a");
  rr(c, 108, 356, 32, 42, 14); c.fillStyle = "#35524a"; c.fill();

  /* big sailboat */
  line(c, 428, 168, 428, 438, "#7f5539", 8);
  poly(c, [[428, 178], [428, 150], [478, 164]], v === 0 ? "#e63946" : "#4361ee"); /* diff 3 flag */
  /* main sail: white/red stripe vs sunny yellow */
  poly(c, [[440, 196], [440, 420], [548, 420]], v === 0 ? "#ffffff" : "#ffd60a"); /* diff 2 */
  if (v === 0) poly(c, [[440, 330], [440, 420], [548, 420]], "#ff8fab");
  else { circ(c, 472, 330, 17, "#fb8500"); circ(c, 472, 330, 9, "#ffd60a"); }
  poly(c, [[416, 214], [416, 420], [326, 420]], "#caf0f8");
  poly(c, [[416, 350], [416, 420], [326, 420]], "#90e0ef");
  line(c, 428, 168, 318, 424, "rgba(60,60,60,.55)", 2.5);
  line(c, 428, 168, 556, 424, "rgba(60,60,60,.55)", 2.5);
  poly(c, [[306, 428], [566, 428], [528, 486], [348, 486]], "#c44536");
  c.fillStyle = "#8f2d20"; c.fillRect(306, 428, 260, 13);
  [378, 428, 478].forEach(x => { circ(c, x, 462, 13, "#ffffff"); circ(c, x, 462, 8, "#caf0f8"); });
  ell(c, 436, 500, 130, 13, "rgba(255,255,255,.4)");

  /* small boat left */
  poly(c, [[196, 452], [300, 452], [278, 486], [218, 486]], "#2a9d8f");
  line(c, 248, 380, 248, 452, "#7f5539", 6);
  poly(c, [[256, 388], [256, 446], [300, 446]], "#ffffff");
  poly(c, [[240, 396], [240, 446], [206, 446]], "#ffd166");

  /* seagulls: three vs two */
  const gull = (x, y, s2) => {
    ell(c, x, y, 19 * s2, 11 * s2, "#ffffff", -0.12);
    circ(c, x + 18 * s2, y - 8 * s2, 8 * s2, "#ffffff");
    poly(c, [[x + 25 * s2, y - 9 * s2], [x + 37 * s2, y - 5 * s2], [x + 25 * s2, y - 3 * s2]], "#fb8500");
    circ(c, x + 20 * s2, y - 10 * s2, 2 * s2, "#263238");
    c.beginPath(); c.arc(x - 4 * s2, y - 6 * s2, 20 * s2, Math.PI * 1.15, Math.PI * 1.85);
    c.strokeStyle = "#d7e3ee"; c.lineWidth = 7 * s2; c.stroke();
  };
  gull(596, 108, 1); gull(664, 150, 0.8);
  if (v === 0) gull(536, 172, 1.15);                              /* diff 4 */

  /* dock */
  c.fillStyle = "#b08968"; c.fillRect(0, 512, W, 88);
  for (let x = 0; x < W; x += 64) line(c, x, 512, x - 14, 600, "rgba(120,80,45,.55)", 4);
  c.fillStyle = "#8a5a33"; c.fillRect(0, 512, W, 12);
  [70, 300, 560, 742].forEach(x => { rr(c, x, 486, 20, 44, 6); c.fillStyle = "#7f5539"; c.fill(); });
  /* crates + barrels */
  rr(c, 96, 452, 62, 58, 6); c.fillStyle = "#d9a05b"; c.fill();
  line(c, 96, 452, 158, 510, "#b07a3e", 5); line(c, 158, 452, 96, 510, "#b07a3e", 5);
  ell(c, 196, 486, 27, 34, "#a9713f");
  line(c, 170, 468, 222, 468, "#7f5539", 6); line(c, 170, 504, 222, 504, "#7f5539", 6);
  /* crab vs bucket on the dock */
  if (v === 0) {                                                  /* diff 6 */
    ell(c, 262, 548, 30, 20, "#e63946");
    circ(c, 228, 524, 15, "#e63946"); circ(c, 296, 524, 15, "#e63946");
    circ(c, 250, 530, 5, "#ffffff"); circ(c, 274, 530, 5, "#ffffff");
    circ(c, 250, 531, 2.6, "#263238"); circ(c, 274, 531, 2.6, "#263238");
    c.beginPath(); c.arc(262, 548, 12, 0.3, Math.PI - 0.3);
    c.strokeStyle = "#8f1d2c"; c.lineWidth = 3.5; c.stroke();
    [-1, 1].forEach(d => { for (let i = 0; i < 3; i++)
      line(c, 262 + d * 26, 556 + i * 4, 262 + d * (46 + i * 4), 566 + i * 6, "#c1121f", 5); });
  } else {
    poly(c, [[234, 522], [290, 522], [282, 574], [242, 574]], "#4361ee");
    c.beginPath(); c.arc(262, 522, 28, Math.PI, Math.PI * 2);
    c.strokeStyle = "#3a3a3a"; c.lineWidth = 5; c.stroke();
    ell(c, 262, 522, 28, 7, "#90e0ef");
    poly(c, [[252, 520], [272, 500], [282, 520]], "#adb5bd");
  }
  /* buoy bobbing right: red vs green */
  const buoy = v === 0 ? "#e63946" : "#2a9d8f";                   /* diff 5 */
  poly(c, [[640, 500], [692, 500], [678, 452], [654, 452]], buoy);
  c.fillStyle = "#ffffff"; c.fillRect(648, 470, 36, 13);
  circ(c, 666, 442, 11, "#ffd166");
  ell(c, 666, 506, 42, 9, "rgba(255,255,255,.45)");
  /* life ring on a post vs rope coil */
  if (v === 0) {                                                  /* diff 7 */
    circ(c, 548, 548, 31, "#ffffff");
    c.beginPath(); c.arc(548, 548, 31, 0, Math.PI * 2);
    c.strokeStyle = "#e63946"; c.lineWidth = 15; c.setLineDash([26, 23]); c.stroke();
    c.setLineDash([]);
    circ(c, 548, 548, 15, "#b08968");
  } else {
    [30, 22, 14].forEach(r => {
      c.beginPath(); c.arc(548, 552, r, 0, Math.PI * 2);
      c.strokeStyle = "#d9a05b"; c.lineWidth = 8; c.stroke();
    });
  }
  cat(c, 712, 540, 0.95, "#5a5a72", "#3f3f52");
  flower(c, 356, 562, 0.9, "#ff8fab"); flower(c, 392, 574, 0.8, "#ffd166");
}

/* ================= SCENE 3 · Orchard Market ================= */
function drawOrchard(c, v) {
  c.fillStyle = grad(c, 0, 0, 0, H, [[0, "#8fd8ff"], [0.5, "#d8f3dc"], [1, "#fff3c4"]]);
  c.fillRect(0, 0, W, H);
  sun(c, 716, 82, 36, false);
  cloud(c, 180, 66, 0.85); cloud(c, 470, 52, 0.65);
  ell(c, 110, 356, 280, 110, "#95d5b2");
  ell(c, 700, 360, 280, 116, "#74c69d");
  c.fillStyle = "#b7e4a8"; c.fillRect(0, 392, W, 208);
  speckle(c, 41, 110, 6, 404, 794, 594, ["rgba(70,150,70,.35)", "rgba(255,255,220,.5)"], 3, 7);

  /* apple tree right: red apples vs oranges */
  leafyTree(c, 672, 330, 1.35, ["#40916c", "#52b788", "#2d6a4f"]);
  const fruit = v === 0 ? "#e63946" : "#fb8500";                  /* diff 6 */
  [[622,238],[668,206],[716,232],[640,290],[700,292],[672,256],[604,272],[734,272]]
    .forEach(([x, y]) => { circ(c, x, y, 13, fruit); ell(c, x + 6, y - 13, 7, 4, "#40916c", 0.6); });

  /* scarecrow: straw hat vs purple pointed hat */
  line(c, 128, 250, 128, 452, "#8a5a33", 10);
  line(c, 70, 306, 186, 292, "#8a5a33", 9);
  poly(c, [[96, 292], [160, 292], [172, 392], [84, 392]], "#4361ee");
  poly(c, [[104, 392], [126, 392], [122, 456], [98, 456]], "#6a4c93");
  poly(c, [[132, 392], [154, 392], [160, 456], [136, 456]], "#6a4c93");
  circ(c, 128, 256, 30, "#f2c078");
  circ(c, 117, 252, 3.6, "#263238"); circ(c, 139, 252, 3.6, "#263238");
  c.beginPath(); c.arc(128, 262, 13, 0.3, Math.PI - 0.3);
  c.strokeStyle = "#7a4a12"; c.lineWidth = 3.5; c.stroke();
  ell(c, 104, 266, 7, 5, "rgba(255,120,120,.6)"); ell(c, 152, 266, 7, 5, "rgba(255,120,120,.6)");
  for (let i = 0; i < 7; i++) line(c, 84 + i * 15, 392, 78 + i * 16, 414, "#ffd166", 5);
  if (v === 0) {                                                  /* diff 1 */
    ell(c, 128, 228, 52, 13, "#e9c46a");
    ell(c, 128, 216, 30, 20, "#f4d35e");
    c.fillStyle = "#e63946"; c.fillRect(100, 222, 56, 9);
  } else {
    poly(c, [[94, 234], [162, 234], [140, 146], [118, 196]], "#6a4c93");
    ell(c, 128, 236, 50, 11, "#533a75");
    flower(c, 142, 196, 0.8, "#ffd166", "#e63946");
    circ(c, 140, 146, 8, "#ffd166");
  }
  bird(c, 196, 288, 0.8, "#35524a");

  /* market stall centre */
  [262, 520].forEach(x => { rr(c, x, 252, 14, 210, 6); c.fillStyle = "#8a5a33"; c.fill(); });
  awning(c, 238, 196, 320, 54, "#e76f51", "#ffffff");
  rr(c, 252, 398, 292, 26, 8); c.fillStyle = "#a9713f"; c.fill();
  rr(c, 262, 424, 272, 62, 8); c.fillStyle = "#8a5a33"; c.fill();
  /* jam jars on the counter */
  [292, 330, 468, 502].forEach((x, i) => {
    rr(c, x, 356, 30, 42, 7); c.fillStyle = ["#e63946", "#fb8500", "#c77dff", "#e63946"][i]; c.fill();
    rr(c, x - 2, 348, 34, 12, 5); c.fillStyle = "#ffd166"; c.fill();
    ell(c, x + 9, 372, 5, 12, "rgba(255,255,255,.5)");
  });
  /* honey pot + bread */
  ell(c, 398, 380, 30, 24, "#b06a28");
  ell(c, 398, 360, 22, 9, "#ffd166");
  line(c, 414, 338, 402, 362, "#8a5a33", 6); circ(c, 416, 334, 9, "#e9c46a");
  /* bunting across the stall: rainbow vs all-orange */
  bunting(c, 252, 268, 544, 268, 40,
          v === 0 ? ["#e63946", "#ffd166", "#2a9d8f", "#4361ee", "#ff8fab"]
                  : ["#fb8500", "#ffd166", "#fb8500", "#ffd166"], 8); /* diff 3 */

  /* sunflower vs tulip bunch */
  if (v === 0) {                                                  /* diff 7 */
    line(c, 216, 452, 216, 356, "#2d6a4f", 8);
    ell(c, 196, 412, 20, 10, "#40916c", -0.6); ell(c, 238, 396, 20, 10, "#40916c", 0.6);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ell(c, 216 + Math.cos(a) * 30, 322 + Math.sin(a) * 30, 17, 9, "#ffd60a", a);
    }
    circ(c, 216, 322, 24, "#7f4f24");
    speckle(c, 3, 22, 198, 304, 234, 340, ["#5a3a17", "#a9713f"], 2, 3.4);
  } else {
    [[196, "#e63946"], [216, "#ff8fab"], [236, "#c77dff"]].forEach(([x, col]) => {
      line(c, x, 452, x, 356, "#2d6a4f", 7);
      ell(c, x - 12, 414, 16, 8, "#40916c", -0.7);
      poly(c, [[x - 15, 322], [x - 15, 356], [x + 15, 356], [x + 15, 322], [x + 6, 336], [x, 322], [x - 6, 336]], col);
    });
  }
  flower(c, 176, 470, 0.9, "#ff8fab"); flower(c, 256, 482, 0.85, "#ffffff", "#fb8500");

  /* crate of red apples vs green pears */
  rr(c, 286, 500, 128, 62, 8); c.fillStyle = "#b08968"; c.fill();
  line(c, 286, 522, 414, 522, "#8a5a33", 6); line(c, 286, 544, 414, 544, "#8a5a33", 6);
  const crateFruit = [[312,492],[346,484],[380,492],[329,470],[363,468],[396,478]];
  if (v === 0) crateFruit.forEach(([x, y]) => {                   /* diff 2 */
    circ(c, x, y, 17, "#e63946"); line(c, x, y - 15, x + 4, y - 26, "#5a3a17", 4);
    ell(c, x + 10, y - 22, 8, 4.5, "#40916c", 0.5); ell(c, x - 6, y - 6, 5, 8, "rgba(255,255,255,.45)", 0.4);
  });
  else crateFruit.forEach(([x, y]) => {
    ell(c, x, y + 4, 14, 17, "#a7c957"); circ(c, x, y - 12, 9, "#a7c957");
    line(c, x, y - 19, x + 3, y - 30, "#5a3a17", 4); ell(c, x + 9, y - 26, 8, 4.5, "#40916c", 0.5);
  });

  /* cart with cat vs cart with pumpkins */
  rr(c, 452, 470, 120, 44, 8); c.fillStyle = "#c44536"; c.fill();
  [478, 544].forEach(x => { circ(c, x, 528, 21, "#5a3a17"); circ(c, x, 528, 8, "#d9a05b"); });
  line(c, 572, 486, 612, 462, "#8a5a33", 7);
  if (v === 0) cat(c, 512, 436, 1.05, "#3a3a3a", null);           /* diff 5 */
  else [[482, 452], [518, 442], [548, 456]].forEach(([x, y]) => {
    ell(c, x, y, 22, 18, "#fb8500");
    line(c, x, y - 17, x + 3, y - 28, "#2d6a4f", 6);
    c.beginPath(); c.ellipse(x, y, 11, 17, 0, 0, Math.PI * 2);
    c.strokeStyle = "rgba(160,80,0,.55)"; c.lineWidth = 3; c.stroke();
  });

  /* pumpkin stack: jack-o'-lantern face vs plain */
  ell(c, 668, 532, 52, 42, "#fb8500");
  ell(c, 668, 532, 26, 42, "rgba(255,160,60,.8)");
  line(c, 668, 492, 674, 472, "#2d6a4f", 9);
  ell(c, 742, 548, 36, 30, "#f48c06");
  line(c, 742, 520, 747, 504, "#2d6a4f", 7);
  if (v === 0) {                                                  /* diff 4 */
    poly(c, [[640, 518], [656, 518], [648, 502]], "#5a2d0c");
    poly(c, [[682, 518], [698, 518], [690, 502]], "#5a2d0c");
    poly(c, [[638, 544], [700, 544], [688, 562], [676, 550], [662, 562], [650, 550]], "#5a2d0c");
  } else {
    flower(c, 668, 528, 1.15, "#ffd166", "#e76f51");
  }
  /* fence + path */
  for (let x = 24; x < 250; x += 38) { rr(c, x, 486, 12, 58, 5); c.fillStyle = "#e9d8c3"; c.fill(); }
  c.fillStyle = "#e9d8c3"; c.fillRect(16, 502, 240, 10); c.fillRect(16, 526, 240, 10);
}

/* ================= SCENE 4 · Coral Reef Lagoon ================= */
function drawReef(c, v) {
  c.fillStyle = grad(c, 0, 0, 0, H, [[0, "#48cae4"], [0.55, "#0096c7"], [1, "#0466a8"]]);
  c.fillRect(0, 0, W, H);
  /* sun rays through the water */
  c.save(); c.globalAlpha = 0.20; c.fillStyle = "#ffffff";
  [[90, 150], [300, 400], [520, 640], [680, 790]].forEach(([x1, x2]) =>
    poly(c, [[x1, 0], [x2 - 90, 0], [x2, H], [x1 + 60, H]], "#ffffff"));
  c.restore();
  speckle(c, 61, 70, 10, 20, 790, 470, ["rgba(255,255,255,.5)"], 1.6, 3.6);
  /* sandy floor */
  ell(c, 400, 660, 560, 130, "#f4e3b2");
  speckle(c, 71, 80, 10, 520, 790, 594, ["rgba(190,150,80,.5)", "rgba(255,255,255,.6)"], 2.5, 5.5);

  const seaweed = (x, hgt, col) => {
    c.beginPath(); c.moveTo(x, 560);
    c.bezierCurveTo(x - 22, 560 - hgt * 0.35, x + 22, 560 - hgt * 0.65, x - 6, 560 - hgt);
    c.strokeStyle = col; c.lineWidth = 13; c.lineCap = "round"; c.stroke();
  };
  seaweed(52, 190, "#2a9d8f"); seaweed(88, 140, "#40916c"); seaweed(742, 210, "#2a9d8f");
  seaweed(706, 150, "#52b788"); seaweed(468, 110, "#40916c");
  /* rocks */
  ell(c, 120, 548, 84, 40, "#7d8597"); ell(c, 700, 552, 96, 44, "#7d8597");
  ell(c, 420, 566, 110, 36, "#98a2b3");

  /* turtle: spotted shell vs striped shell */
  ell(c, 118, 236, 30, 13, "#52b788", 0.7);                       /* flippers */
  ell(c, 262, 238, 30, 13, "#52b788", -0.7);
  ell(c, 150, 272, 24, 11, "#40916c", 0.5);
  ell(c, 232, 272, 24, 11, "#40916c", -0.5);
  circ(c, 282, 210, 24, "#74c69d");                               /* head */
  circ(c, 290, 204, 4, "#123524"); ell(c, 294, 220, 7, 4.5, "rgba(255,140,160,.7)");
  c.beginPath(); c.arc(288, 214, 9, 0.2, Math.PI * 0.75);
  c.strokeStyle = "#123524"; c.lineWidth = 3; c.stroke();
  ell(c, 192, 226, 82, 56, v === 0 ? "#2d6a4f" : "#40916c");      /* diff 1 */
  ell(c, 192, 220, 66, 43, v === 0 ? "#40916c" : "#74c69d");
  if (v === 0) [[158,200],[196,190],[232,206],[172,238],[214,240],[192,216]]
    .forEach(([x, y]) => circ(c, x, y, 13, "#95d5b2"));
  else [-38, -14, 12, 38].forEach(dx =>
    line(c, 192 + dx, 184, 192 + dx, 258, "#1b4332", 11));

  /* clownfish school: orange vs purple */
  const fish = (x, y, s, col, stripeCol) => {
    ell(c, x, y, 26 * s, 16 * s, col);
    poly(c, [[x - 22 * s, y], [x - 42 * s, y - 16 * s], [x - 42 * s, y + 16 * s]], col);
    c.save();
    c.beginPath(); c.ellipse(x, y, 26 * s, 16 * s, 0, 0, Math.PI * 2); c.clip();
    c.fillStyle = stripeCol;
    c.fillRect(x - 4 * s, y - 17 * s, 10 * s, 34 * s);
    c.fillRect(x + 13 * s, y - 17 * s, 7 * s, 34 * s);
    c.restore();
    circ(c, x + 15 * s, y - 4 * s, 3.4 * s, "#123524");
    ell(c, x - 2 * s, y - 16 * s, 10 * s, 6 * s, col, -0.5);
  };
  const school = v === 0 ? "#fb8500" : "#9d4edd";                 /* diff 2 */
  fish(548, 138, 1.05, school, "#ffffff");
  fish(626, 182, 0.9, school, "#ffffff");
  fish(486, 196, 0.8, school, "#ffffff");
  fish(330, 120, 0.75, "#ffd60a", "#fb8500");
  fish(120, 392, 0.85, "#ff8fab", "#ffffff");
  fish(196, 430, 0.7, "#ffd60a", "#e63946");
  /* bubbles */
  [[306, 168, 9], [322, 138, 7], [312, 108, 11], [660, 120, 8], [676, 92, 6], [92, 330, 8], [76, 300, 6]]
    .forEach(([x, y, r]) => {
      circ(c, x, y, r, "rgba(255,255,255,.28)");
      c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
      c.strokeStyle = "rgba(255,255,255,.8)"; c.lineWidth = 2.4; c.stroke();
      circ(c, x - r * 0.35, y - r * 0.35, r * 0.28, "rgba(255,255,255,.9)");
    });

  /* seahorse vs jellyfish */
  if (v === 0) {                                                  /* diff 6 */
    c.beginPath(); c.arc(706, 318, 34, Math.PI * 0.4, Math.PI * 1.75);
    c.strokeStyle = "#ffd60a"; c.lineWidth = 24; c.lineCap = "round"; c.stroke();
    circ(c, 730, 272, 19, "#ffd60a");
    poly(c, [[744, 266], [772, 272], [744, 280]], "#f4b400");
    circ(c, 734, 266, 3.6, "#5a3a00");
    poly(c, [[716, 254], [726, 232], [734, 254]], "#fb8500");
    ell(c, 682, 306, 16, 9, "#fb8500", -0.8);
    ell(c, 726, 330, 20, 12, "#ffe29a", 0.4);
  } else {
    ell(c, 708, 282, 38, 30, "rgba(255,143,171,.9)");
    ell(c, 708, 272, 24, 18, "rgba(255,194,214,.95)");
    circ(c, 694, 280, 3.4, "#7a1f3d"); circ(c, 720, 280, 3.4, "#7a1f3d");
    c.beginPath(); c.arc(707, 288, 9, 0.3, Math.PI - 0.3);
    c.strokeStyle = "#7a1f3d"; c.lineWidth = 3; c.stroke();
    [-26, -9, 9, 26].forEach(dx => {
      c.beginPath(); c.moveTo(708 + dx, 306);
      c.bezierCurveTo(708 + dx - 12, 336, 708 + dx + 12, 356, 708 + dx - 4, 388);
      c.strokeStyle = "rgba(255,143,171,.85)"; c.lineWidth = 7; c.lineCap = "round"; c.stroke();
    });
  }

  /* octopus: sailor hat vs bow */
  [-52, -30, -8, 14, 36, 54].forEach((dx, i) => {
    c.beginPath(); c.moveTo(428 + dx, 486);
    c.quadraticCurveTo(428 + dx * 1.5, 520, 428 + dx * 1.7 + (i % 2 ? 16 : -16), 528);
    c.strokeStyle = "#9d4edd"; c.lineWidth = 17; c.lineCap = "round"; c.stroke();
  });
  ell(c, 428, 442, 56, 50, "#b565e8");
  ell(c, 408, 416, 20, 14, "rgba(255,255,255,.35)", -0.5);
  circ(c, 408, 442, 6.5, "#2b1055"); circ(c, 448, 442, 6.5, "#2b1055");
  circ(c, 410, 439, 2.2, "#ffffff"); circ(c, 450, 439, 2.2, "#ffffff");
  c.beginPath(); c.arc(428, 456, 14, 0.3, Math.PI - 0.3);
  c.strokeStyle = "#2b1055"; c.lineWidth = 4; c.stroke();
  ell(c, 388, 460, 10, 6, "rgba(255,140,180,.75)"); ell(c, 468, 460, 10, 6, "rgba(255,140,180,.75)");
  if (v === 0) {                                                  /* diff 5 */
    ell(c, 428, 398, 40, 13, "#ffffff");
    rr(c, 402, 366, 52, 34, 12); c.fillStyle = "#ffffff"; c.fill();
    c.fillStyle = "#4361ee"; c.fillRect(402, 388, 52, 10);
    circ(c, 428, 378, 7, "#ffd166");
  } else {
    poly(c, [[452, 398], [416, 378], [418, 414]], "#ff5d8f");
    poly(c, [[452, 398], [488, 378], [486, 414]], "#ff5d8f");
    circ(c, 452, 398, 10, "#e63946");
  }

  /* coral garden: pink branching vs teal fans */
  const coralCol = v === 0 ? "#ff5d8f" : "#2ec4b6";               /* diff 7 */
  const branch = (x, y, len, ang, wdt, depth) => {
    if (depth === 0 || len < 9) { circ(c, x, y, wdt * 0.75, coralCol); return; }
    const nx = x + Math.cos(ang) * len, ny = y + Math.sin(ang) * len;
    line(c, x, y, nx, ny, coralCol, wdt);
    branch(nx, ny, len * 0.72, ang - 0.5, wdt * 0.72, depth - 1);
    branch(nx, ny, len * 0.72, ang + 0.45, wdt * 0.72, depth - 1);
  };
  branch(316, 562, 52, -Math.PI / 2, 15, 4);
  branch(238, 568, 38, -Math.PI / 2, 12, 3);
  flower(c, 356, 540, 1.0, "#ffd166", "#e76f51");
  flower(c, 206, 552, 0.85, "#ff8fab", "#ffffff");

  /* starfish vs spiral shell */
  if (v === 0) {                                                  /* diff 4 */
    c.save(); c.translate(140, 512); c.rotate(0.35);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
      ell(c, Math.cos(a) * 24, Math.sin(a) * 24, 24, 12, "#ff8c42", a);
    }
    circ(c, 0, 0, 17, "#ffa25e");
    speckle(c, 8, 14, -30, -30, 30, 30, ["#ffd8a8"], 2, 3.4);
    circ(c, -5, -3, 3, "#5a2d0c"); circ(c, 6, -3, 3, "#5a2d0c");
    c.beginPath(); c.arc(0, 3, 7, 0.3, Math.PI - 0.3);
    c.strokeStyle = "#5a2d0c"; c.lineWidth = 2.6; c.stroke();
    c.restore();
  } else {
    ell(c, 140, 516, 38, 30, "#ffb3c1", -0.3);
    [26, 18, 10].forEach(r => {
      c.beginPath(); c.arc(132, 514, r, 0.4, Math.PI * 1.8);
      c.strokeStyle = "#e56b8c"; c.lineWidth = 6; c.stroke();
    });
    poly(c, [[168, 496], [196, 528], [160, 540]], "#ff8fab");
  }

  /* treasure chest: open with gold vs shut */
  rr(c, 566, 500, 132, 62, 10); c.fillStyle = "#8a5a33"; c.fill();
  line(c, 566, 524, 698, 524, "#6f4525", 6);
  c.fillStyle = "#5a3a17"; c.fillRect(622, 500, 20, 62);
  if (v === 0) {                                                  /* diff 3 */
    c.save(); c.translate(566, 502); c.rotate(-0.62);
    rr(c, 0, -40, 132, 42, 18); c.fillStyle = "#a9713f"; c.fill();
    c.fillStyle = "#5a3a17"; c.fillRect(56, -40, 20, 42);
    c.restore();
    ell(c, 632, 498, 58, 20, "#ffd60a");
    speckle(c, 12, 26, 580, 482, 684, 508, ["#fff3b0", "#f4b400"], 3.5, 6);
    circ(c, 606, 486, 9, "#ff5d8f"); circ(c, 652, 480, 8, "#4cc9f0"); circ(c, 632, 492, 7, "#80ed99");
    [[596, 448], [664, 438], [632, 420]].forEach(([x, y]) => {
      poly(c, [[x, y - 13], [x + 4, y - 4], [x + 13, y], [x + 4, y + 4], [x, y + 13],
               [x - 4, y + 4], [x - 13, y], [x - 4, y - 4]], "#fff3b0");
    });
  } else {
    rr(c, 566, 462, 132, 42, 18); c.fillStyle = "#a9713f"; c.fill();
    c.fillStyle = "#5a3a17"; c.fillRect(622, 462, 20, 42);
    rr(c, 618, 496, 28, 34, 7); c.fillStyle = "#ffd166"; c.fill();
    circ(c, 632, 510, 6, "#5a3a17"); c.fillStyle = "#5a3a17"; c.fillRect(629, 510, 6, 11);
  }
  /* anchor + shells */
  c.strokeStyle = "#5a6577"; c.lineWidth = 10; c.lineCap = "round";
  line(c, 528, 470, 528, 548, "#5a6577", 10);
  c.beginPath(); c.arc(528, 462, 13, 0, Math.PI * 2); c.stroke();
  line(c, 498, 494, 558, 494, "#5a6577", 9);
  c.beginPath(); c.arc(528, 512, 42, Math.PI * 0.18, Math.PI * 0.82); c.stroke();
  poly(c, [[488, 528], [478, 556], [506, 548]], "#5a6577");
  poly(c, [[568, 528], [578, 556], [550, 548]], "#5a6577");
}

/* ================= SCENE 5 · Snowy Village Evening ================= */
function drawSnow(c, v) {
  c.fillStyle = grad(c, 0, 0, 0, H, [[0, "#5e7fd6"], [0.5, "#a8c8ec"], [0.78, "#ffd9c0"], [1, "#fff3e0"]]);
  c.fillRect(0, 0, W, H);
  /* moon: crescent vs full */
  if (v === 0) {                                                  /* diff 1 */
    c.beginPath();
    c.arc(108, 98, 42, Math.PI * 0.42, Math.PI * 1.58);
    c.arc(132, 86, 36, Math.PI * 1.52, Math.PI * 0.48, true);
    c.closePath(); c.fillStyle = "#fff3b0"; c.fill();
  } else {
    circ(c, 108, 98, 42, "#fff3b0");
    circ(c, 92, 84, 9, "#f2df9e"); circ(c, 122, 112, 7, "#f2df9e"); circ(c, 118, 78, 5, "#f2df9e");
    circ(c, 94, 96, 3.6, "#7a5a12"); circ(c, 120, 96, 3.6, "#7a5a12");
    c.beginPath(); c.arc(107, 106, 13, 0.3, Math.PI - 0.3);
    c.strokeStyle = "#7a5a12"; c.lineWidth = 3.5; c.stroke();
  }
  speckle(c, 99, 60, 10, 14, 790, 280, ["rgba(255,255,255,.85)"], 1.8, 3.4);
  ell(c, 120, 470, 330, 120, "#dceeff");
  ell(c, 700, 476, 330, 124, "#cfe6ff");
  c.fillStyle = "#f4faff"; c.fillRect(0, 452, W, 148);
  speckle(c, 55, 70, 8, 466, 792, 594, ["rgba(160,200,240,.5)", "rgba(255,255,255,.9)"], 2.5, 5);

  const pine = (x, y, s, baubles) => {
    rr(c, x - 8 * s, y, 16 * s, 34 * s, 5 * s); c.fillStyle = "#7f5539"; c.fill();
    [[0, -150, 62], [0, -104, 80], [0, -52, 98]].forEach(([dx, dy, wdt]) => {
      poly(c, [[x + dx * s - wdt * s / 2, y + dy * s + 62 * s],
               [x + dx * s + wdt * s / 2, y + dy * s + 62 * s],
               [x + dx * s, y + dy * s]], "#1f6f50");
      poly(c, [[x + dx * s - wdt * s / 4, y + dy * s + 34 * s],
               [x + dx * s + wdt * s / 4, y + dy * s + 34 * s],
               [x + dx * s, y + dy * s]], "rgba(255,255,255,.85)");
    });
    if (baubles) [[-26,-70],[22,-86],[-12,-118],[16,-40],[-30,-30],[4,-140]].forEach(([dx, dy], i) =>
      circ(c, x + dx * s, y + dy * s, 7 * s, ["#e63946", "#ffd166", "#ff8fab", "#4cc9f0"][i % 4]));
  };
  pine(66, 470, 0.95, false);
  pine(742, 478, 1.05, false);

  /* centre house */
  c.fillStyle = "#ffe5d9"; c.fillRect(300, 286, 220, 196);
  poly(c, [[282, 294], [410, 196], [538, 294]], "#9d4edd");
  poly(c, [[282, 294], [410, 196], [538, 294], [512, 294], [410, 220], [308, 294]], "#ffffff");
  /* chimney + smoke hearts vs plain puffs */
  rr(c, 462, 196, 40, 72, 6); c.fillStyle = "#b5654d"; c.fill();
  rr(c, 456, 188, 52, 16, 6); c.fillStyle = "#ffffff"; c.fill();
  if (v === 0) {                                                  /* diff 4 */
    [[486, 164, 17], [502, 132, 23], [524, 96, 29]].forEach(([x, y, r]) =>
      circ(c, x, y, r, "rgba(255,255,255,.88)"));
  } else {
    const heart = (x, y, s) => {
      c.beginPath();
      c.moveTo(x, y + 16 * s);
      c.bezierCurveTo(x - 30 * s, y - 8 * s, x - 14 * s, y - 28 * s, x, y - 12 * s);
      c.bezierCurveTo(x + 14 * s, y - 28 * s, x + 30 * s, y - 8 * s, x, y + 16 * s);
      c.fillStyle = "rgba(255,143,171,.92)"; c.fill();
    };
    heart(488, 162, 0.8); heart(508, 124, 1.0); heart(534, 82, 1.25);
  }
  /* windows: one lit vs dark */
  windowPane(c, 326, 318, 52, 62, "#ffd166");
  windowPane(c, 442, 318, 52, 62, v === 0 ? "#ffd166" : "#33507e"); /* diff 3 */
  if (v === 1) { circ(c, 468, 338, 9, "#fff3b0"); speckle(c, 4, 6, 446, 322, 490, 374, ["#ffffff"], 1.6, 2.4); }
  /* door + wreath vs bow */
  rr(c, 382, 386, 58, 96, 26); c.fillStyle = "#c44536"; c.fill();
  circ(c, 428, 438, 5, "#ffd166");
  if (v === 0) {                                                  /* diff 6 */
    c.beginPath(); c.arc(411, 420, 16, 0, Math.PI * 2);
    c.strokeStyle = "#1f6f50"; c.lineWidth = 10; c.stroke();
    speckle(c, 15, 9, 397, 406, 425, 434, ["#e63946", "#ffd166"], 2.6, 3.4);
  } else {
    poly(c, [[411, 420], [388, 406], [388, 434]], "#ffd166");
    poly(c, [[411, 420], [434, 406], [434, 434]], "#ffd166");
    circ(c, 411, 420, 7, "#fb8500");
  }
  /* left cottage */
  c.fillStyle = "#d8f3dc"; c.fillRect(118, 340, 150, 142);
  poly(c, [[104, 348], [193, 268], [282, 348]], "#2a9d8f");
  poly(c, [[104, 348], [193, 268], [282, 348], [258, 348], [193, 290], [128, 348]], "#ffffff");
  windowPane(c, 140, 372, 44, 52, "#ffd166");
  rr(c, 210, 396, 42, 86, 18); c.fillStyle = "#7f5539"; c.fill();
  /* right cottage */
  c.fillStyle = "#ffe5ec"; c.fillRect(552, 352, 146, 130);
  poly(c, [[538, 360], [625, 284], [712, 360]], "#e56b8c");
  poly(c, [[538, 360], [625, 284], [712, 360], [688, 360], [625, 306], [562, 360]], "#ffffff");
  windowPane(c, 576, 382, 44, 52, "#ffd166");
  windowPane(c, 638, 382, 44, 52, "#ffd166");

  /* big decorated tree: gold star vs silver moon topper */
  pine(640, 512, 1.55, true);
  if (v === 0) {                                                  /* diff 2 */
    c.save(); c.translate(640, 262);
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const r = i % 2 ? 13 : 30;
      const px = Math.cos(a) * r, py = Math.sin(a) * r;
      i ? c.lineTo(px, py) : c.moveTo(px, py);
    }
    c.closePath(); c.fillStyle = "#ffd60a"; c.fill();
    c.strokeStyle = "#e08900"; c.lineWidth = 3.5; c.stroke();
    c.restore();
  } else {
    c.beginPath();
    c.arc(640, 262, 27, Math.PI * 0.42, Math.PI * 1.58);
    c.arc(655, 252, 23, Math.PI * 1.52, Math.PI * 0.48, true);
    c.closePath(); c.fillStyle = "#e8eef7"; c.fill();
    circ(c, 616, 292, 6, "#ffd166"); circ(c, 664, 300, 5, "#ffd166");
  }
  /* gifts under tree */
  [[578, "#e63946"], [618, "#4361ee"], [662, "#2a9d8f"]].forEach(([x, col]) => {
    rr(c, x, 522, 36, 32, 5); c.fillStyle = col; c.fill();
    c.fillStyle = "#ffd166"; c.fillRect(x + 14, 522, 8, 32); c.fillRect(x, 534, 36, 7);
  });

  /* snowman: red scarf+carrot vs teal scarf+hat */
  [[522, 46], [448, 34], [392, 26]].forEach(([y, r]) => {
    circ(c, 168, y, r, "#ffffff");
    c.beginPath(); c.arc(168, y, r, 0, Math.PI * 2);
    c.strokeStyle = "rgba(120,170,225,.85)"; c.lineWidth = 3.5; c.stroke();
  });
  circ(c, 158, 386, 3.6, "#263238"); circ(c, 178, 386, 3.6, "#263238");
  poly(c, [[168, 392], [196, 398], [168, 402]], "#fb8500");
  ell(c, 148, 402, 7, 4.5, "rgba(255,140,160,.7)");
  circ(c, 168, 442, 5, "#263238"); circ(c, 168, 462, 5, "#263238"); circ(c, 168, 508, 5.5, "#263238");
  line(c, 140, 448, 96, 416, "#7f5539", 7); line(c, 108, 428, 94, 408, "#7f5539", 5);
  line(c, 196, 448, 238, 420, "#7f5539", 7); line(c, 226, 430, 242, 412, "#7f5539", 5);
  const scarf = v === 0 ? "#e63946" : "#2ec4b6";                  /* diff 5 */
  rr(c, 140, 410, 58, 17, 8); c.fillStyle = scarf; c.fill();
  rr(c, 182, 422, 18, 44, 7); c.fillStyle = scarf; c.fill();
  c.fillStyle = "#ffffff"; c.fillRect(182, 438, 18, 7); c.fillRect(182, 454, 18, 7);
  if (v === 1) {
    ell(c, 168, 368, 34, 9, "#35524a");
    rr(c, 146, 326, 44, 44, 8); c.fillStyle = "#35524a"; c.fill();
    c.fillStyle = "#e63946"; c.fillRect(146, 356, 44, 12);
  }
  /* sled with gift vs sled with snowballs */
  line(c, 268, 556, 392, 556, "#8a5a33", 8);
  c.beginPath(); c.arc(396, 544, 14, -0.4, Math.PI * 0.9);
  c.strokeStyle = "#8a5a33"; c.lineWidth = 8; c.stroke();
  [292, 330, 368].forEach(x => line(c, x, 556, x, 532, "#8a5a33", 7));
  rr(c, 272, 520, 118, 14, 6); c.fillStyle = "#c44536"; c.fill();
  if (v === 0) {                                                  /* diff 7 */
    rr(c, 306, 466, 54, 54, 7); c.fillStyle = "#4361ee"; c.fill();
    c.fillStyle = "#ffd166"; c.fillRect(328, 466, 10, 54); c.fillRect(306, 488, 54, 9);
    ell(c, 322, 460, 13, 8, "#ffd166", -0.6); ell(c, 344, 460, 13, 8, "#ffd166", 0.6);
  } else {
    [[302, 500, 22], [342, 492, 26], [322, 466, 20]].forEach(([x, y, r]) => {
      circ(c, x, y, r, "#ffffff");
      c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
      c.strokeStyle = "rgba(150,190,230,.8)"; c.lineWidth = 3; c.stroke();
    });
  }
  /* lamp posts */
  [262, 540].forEach(x => {
    line(c, x, 540, x, 440, "#35524a", 8);
    circ(c, x, 428, 26, "rgba(255,209,102,.35)");
    circ(c, x, 428, 15, "#ffd166");
    poly(c, [[x - 18, 418], [x + 18, 418], [x, 398]], "#35524a");
  });
  speckle(c, 123, 46, 8, 30, 792, 440, ["rgba(255,255,255,.9)"], 2.2, 4.2);
}

/* ================= SCENE 6 · Balloon Oasis ================= */
function drawOasis(c, v) {
  c.fillStyle = grad(c, 0, 0, 0, H, [[0, "#ffd9a0"], [0.45, "#ffeecf"], [1, "#fff7e0"]]);
  c.fillRect(0, 0, W, H);
  sun(c, 96, 88, 38, true);
  cloud(c, 420, 62, 0.8, "rgba(255,255,255,.9)"); cloud(c, 700, 96, 0.6, "rgba(255,255,255,.9)");
  bird(c, 330, 120, 0.9, "#b5651d"); bird(c, 382, 146, 0.7, "#b5651d");
  /* dunes */
  ell(c, 90, 520, 380, 150, "#f2c078");
  ell(c, 720, 530, 400, 160, "#eab676");
  ell(c, 400, 640, 620, 170, "#f7d29a");
  speckle(c, 83, 80, 8, 440, 792, 594, ["rgba(190,130,60,.45)", "rgba(255,244,214,.7)"], 2.5, 5.5);

  const balloon = (x, y, s, style) => {
    c.save();
    c.beginPath(); c.ellipse(x, y, 62 * s, 74 * s, 0, 0, Math.PI * 2); c.clip();
    if (style === "rainbow") {
      ["#e63946", "#fb8500", "#ffd60a", "#2a9d8f", "#4361ee", "#9d4edd"].forEach((col, i) => {
        c.fillStyle = col; c.fillRect(x - 62 * s + i * 21 * s, y - 76 * s, 21 * s, 152 * s);
      });
    } else if (style === "dots") {
      c.fillStyle = "#ff8fab"; c.fillRect(x - 64 * s, y - 76 * s, 128 * s, 152 * s);
      speckle(c, 21, 26, x - 56 * s, y - 66 * s, x + 56 * s, y + 66 * s, ["#ffffff", "#ffd166"], 6 * s, 10 * s);
    } else {
      c.fillStyle = "#2ec4b6"; c.fillRect(x - 64 * s, y - 76 * s, 128 * s, 152 * s);
      c.fillStyle = "#ffffff";
      for (let i = -2; i <= 2; i++) c.fillRect(x + i * 26 * s - 6 * s, y - 76 * s, 12 * s, 152 * s);
    }
    ell(c, x - 26 * s, y - 34 * s, 16 * s, 30 * s, "rgba(255,255,255,.4)", 0.35);
    c.restore();
    c.beginPath(); c.ellipse(x, y, 62 * s, 74 * s, 0, 0, Math.PI * 2);
    c.strokeStyle = "rgba(120,70,20,.45)"; c.lineWidth = 3.5; c.stroke();
    line(c, x - 34 * s, y + 62 * s, x - 20 * s, y + 102 * s, "#7f5539", 3.5);
    line(c, x + 34 * s, y + 62 * s, x + 20 * s, y + 102 * s, "#7f5539", 3.5);
    poly(c, [[x - 26 * s, y + 100 * s], [x + 26 * s, y + 100 * s],
             [x + 20 * s, y + 132 * s], [x - 20 * s, y + 132 * s]], "#a9713f");
    line(c, x - 24 * s, y + 112 * s, x + 24 * s, y + 112 * s, "#7f5539", 4 * s);
  };
  balloon(238, 176, 1.18, v === 0 ? "rainbow" : "dots");          /* diff 1 */
  balloon(612, 138, 0.82, v === 0 ? "stripes" : "dots");          /* diff 2 */
  balloon(452, 240, 0.5, "rainbow");

  /* palms */
  const palm = (x, y, s, lean) => {
    c.beginPath(); c.moveTo(x, y);
    c.quadraticCurveTo(x + lean * 30 * s, y - 110 * s, x + lean * 58 * s, y - 190 * s);
    c.strokeStyle = "#a9713f"; c.lineWidth = 17 * s; c.lineCap = "round"; c.stroke();
    const tx = x + lean * 58 * s, ty = y - 190 * s;
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * (0.06 + i * 0.145);
      c.beginPath(); c.moveTo(tx, ty);
      c.quadraticCurveTo(tx + Math.cos(a) * 78 * s, ty - Math.sin(a) * 62 * s - 16 * s,
                         tx + Math.cos(a) * 118 * s, ty - Math.sin(a) * 34 * s + 30 * s);
      c.strokeStyle = i % 2 ? "#2d9d5f" : "#1f7a4d"; c.lineWidth = 11 * s; c.stroke();
    }
    return [tx, ty];
  };
  palm(96, 540, 1.0, 1);
  const [px, py] = palm(724, 548, 1.08, -1);
  /* coconuts vs date bunch on the right palm */
  if (v === 0) [[-16, 16], [14, 18], [0, 34]].forEach(([dx, dy]) => /* diff 6 */
    circ(c, px + dx, py + dy, 13, "#7f5539"));
  else {
    line(c, px, py + 6, px, py + 30, "#8a5a33", 5);
    speckle(c, 17, 22, px - 20, py + 26, px + 20, py + 76, ["#fb8500", "#e76f51", "#ffd166"], 6, 8.5);
  }
  circ(c, 150, 366, 12, "#7f5539"); circ(c, 176, 372, 12, "#7f5539");

  /* pond with duck vs frog */
  ell(c, 356, 536, 150, 46, "#4cc9f0");
  ell(c, 356, 530, 132, 38, "#7fdcff");
  c.strokeStyle = "rgba(255,255,255,.7)"; c.lineWidth = 4; c.lineCap = "round";
  [[268, 540, 30], [420, 552, 36], [330, 562, 26]].forEach(([x, y, w]) => {
    c.beginPath(); c.arc(x, y, w / 2, Math.PI * 1.12, Math.PI * 1.88); c.stroke();
  });
  if (v === 0) {                                                  /* diff 7 */
    ell(c, 302, 522, 34, 22, "#ffd60a");
    circ(c, 332, 502, 17, "#ffd60a");
    poly(c, [[346, 498], [370, 504], [346, 512]], "#fb8500");
    circ(c, 336, 498, 3.4, "#5a3a00");
    ell(c, 294, 520, 19, 11, "#f4b400", -0.35);
    poly(c, [[270, 514], [248, 500], [256, 524]], "#f4b400");
  } else {
    ell(c, 302, 528, 32, 20, "#52b788");
    circ(c, 284, 506, 11, "#52b788"); circ(c, 320, 506, 11, "#52b788");
    circ(c, 284, 504, 6, "#ffffff"); circ(c, 320, 504, 6, "#ffffff");
    circ(c, 284, 505, 3, "#123524"); circ(c, 320, 505, 3, "#123524");
    c.beginPath(); c.arc(302, 524, 16, 0.3, Math.PI - 0.3);
    c.strokeStyle = "#123524"; c.lineWidth = 3.5; c.stroke();
    ell(c, 276, 530, 8, 5, "rgba(255,140,160,.75)"); ell(c, 328, 530, 8, 5, "rgba(255,140,160,.75)");
    ell(c, 302, 548, 52, 12, "#2d9d5f");
  }
  flower(c, 238, 512, 0.9, "#ff8fab"); flower(c, 478, 520, 0.85, "#ffffff", "#fb8500");

  /* tent: striped with open door vs plain with round window */
  poly(c, [[512, 540], [612, 400], [712, 540]], v === 0 ? "#e76f51" : "#2a9d8f"); /* diff 4 */
  poly(c, [[562, 540], [612, 400], [662, 540]], "rgba(255,255,255,.28)");
  line(c, 612, 400, 612, 372, "#7f5539", 6);
  poly(c, [[612, 372], [612, 392], [642, 382]], "#ffd166");
  if (v === 0) {
    poly(c, [[584, 540], [612, 452], [640, 540]], "#5a2d0c");
    poly(c, [[584, 540], [612, 452], [600, 540]], "#c44536");
    poly(c, [[640, 540], [612, 452], [624, 540]], "#c44536");
  } else {
    circ(c, 612, 486, 27, "#caf0f8");
    c.beginPath(); c.arc(612, 486, 27, 0, Math.PI * 2);
    c.strokeStyle = "#ffffff"; c.lineWidth = 7; c.stroke();
    line(c, 585, 486, 639, 486, "#ffffff", 5); line(c, 612, 459, 612, 513, "#ffffff", 5);
  }
  /* lanterns + crates by the tent */
  line(c, 520, 470, 520, 540, "#7f5539", 6);
  rr(c, 504, 438, 32, 38, 9); c.fillStyle = "#ffd166"; c.fill();
  rr(c, 504, 438, 32, 38, 9); c.strokeStyle = "#b5651d"; c.lineWidth = 4; c.stroke();
  rr(c, 668, 508, 48, 40, 6); c.fillStyle = "#b08968"; c.fill();
  line(c, 668, 508, 716, 548, "#8a5a33", 5); line(c, 716, 508, 668, 548, "#8a5a33", 5);

  /* cactus: pink flower crown vs sombrero */
  rr(c, 128, 404, 44, 128, 22); c.fillStyle = "#2d9d5f"; c.fill();
  rr(c, 92, 438, 30, 66, 15); c.fillStyle = "#2d9d5f"; c.fill();
  rr(c, 92, 438, 62, 28, 14); c.fill();
  rr(c, 178, 420, 30, 72, 15); c.fillStyle = "#35b06a"; c.fill();
  rr(c, 150, 464, 58, 28, 14); c.fill();
  speckle(c, 27, 18, 100, 414, 200, 524, ["rgba(255,255,255,.55)"], 2, 3.2);
  if (v === 0) {                                                  /* diff 3 */
    flower(c, 150, 392, 1.5, "#ff5d8f", "#ffd166");
    flower(c, 122, 406, 0.95, "#ff8fab", "#ffd166");
    flower(c, 180, 406, 0.95, "#ff8fab", "#ffd166");
  } else {
    ell(c, 150, 400, 56, 14, "#e9c46a");
    ell(c, 150, 386, 30, 20, "#f4d35e");
    c.fillStyle = "#e63946"; c.fillRect(122, 392, 56, 10);
  }
  flower(c, 96, 552, 0.9, "#e63946"); flower(c, 212, 560, 0.85, "#ffd166", "#e76f51");

  /* camel with saddle blanket colour swap */
  /* camel stands left of the tent, small and friendly */
  const cx = 430, cy = 452;
  ell(c, cx, cy, 58, 34, "#d9a05b");
  ell(c, cx - 22, cy - 30, 24, 20, "#d9a05b");
  ell(c, cx + 24, cy - 30, 24, 20, "#d9a05b");
  c.beginPath(); c.moveTo(cx + 48, cy - 18);
  c.quadraticCurveTo(cx + 84, cy - 58, cx + 78, cy - 96);
  c.strokeStyle = "#d9a05b"; c.lineWidth = 24; c.lineCap = "round"; c.stroke();
  ell(c, cx + 84, cy - 102, 24, 16, "#e2b06e", 0.25);
  circ(c, cx + 90, cy - 108, 3.6, "#4a2c10");
  ell(c, cx + 104, cy - 96, 10, 7, "#eec27f", 0.3);
  poly(c, [[cx + 66, cy - 116], [cx + 74, cy - 132], [cx + 80, cy - 114]], "#c98f45");
  [[-40, 0], [-14, 4], [26, 4], [48, 0]].forEach(([dx]) => {
    line(c, cx + dx, cy + 26, cx + dx, cy + 78, "#c98f45", 13);
    ell(c, cx + dx + 4, cy + 82, 12, 6, "#b57f3a");
  });
  line(c, cx - 56, cy - 12, cx - 72, cy + 34, "#c98f45", 9);
  circ(c, cx - 73, cy + 40, 8, "#8a5a33");
  const blanket = v === 0 ? "#9d4edd" : "#e63946";                /* diff 5 */
  rr(c, cx - 34, cy - 52, 70, 44, 10); c.fillStyle = blanket; c.fill();
  c.fillStyle = "#ffd166"; c.fillRect(cx - 34, cy - 22, 70, 8);
  speckle(c, 33, 8, cx - 26, cy - 46, cx + 28, cy - 28, ["#ffffff"], 2.6, 3.6);
  circ(c, cx + 1, cy - 60, 13, "#ffd166");
  line(c, cx + 1, cy - 72, cx + 1, cy - 84, "#b5651d", 5);
}

/* ---------- scene registry: the seven spots per postcard ---------- */
const SCENES = [
  { name: "Sunny Bakery Lane", capA: "morning on Crumb Street", capB: "the twin, with secrets",
    swatch: "linear-gradient(135deg,#ffd166,#e76f51)", draw: drawBakery,
    diffs: [
      { x: 104, y: 96,  r: 58, label: "The sun put its sunglasses on" },
      { x: 402, y: 356, r: 62, label: "The bakery awning changed colour" },
      { x: 658, y: 306, r: 54, label: "The window cat went out" },
      { x: 172, y: 500, r: 60, label: "The bicycle was repainted" },
      { x: 402, y: 252, r: 48, label: "Croissant became a pretzel" },
      { x: 736, y: 540, r: 46, label: "One pigeon flew away" },
      { x: 498, y: 462, r: 42, label: "The door wreath became a bow" } ] },
  { name: "Harbour at Noon", capA: "the tide is in", capB: "the twin, with secrets",
    swatch: "linear-gradient(135deg,#48cae4,#1273a8)", draw: drawHarbour,
    diffs: [
      { x: 124, y: 296, r: 62, label: "The lighthouse changed its stripes" },
      { x: 486, y: 330, r: 66, label: "The big sail turned sunny yellow" },
      { x: 452, y: 162, r: 44, label: "The mast flag changed colour" },
      { x: 540, y: 168, r: 48, label: "One seagull glided off" },
      { x: 666, y: 474, r: 50, label: "The buoy changed colour" },
      { x: 262, y: 542, r: 54, label: "The crab swapped with a bucket" },
      { x: 548, y: 548, r: 48, label: "The life ring became a rope coil" } ] },
  { name: "Orchard Market", capA: "harvest day", capB: "the twin, with secrets",
    swatch: "linear-gradient(135deg,#95d5b2,#fb8500)", draw: drawOrchard,
    diffs: [
      { x: 128, y: 200, r: 62, label: "The scarecrow tried a wizard hat" },
      { x: 350, y: 492, r: 62, label: "Apples became pears" },
      { x: 398, y: 300, r: 62, label: "The bunting went all orange" },
      { x: 668, y: 530, r: 62, label: "The pumpkin lost its grin" },
      { x: 512, y: 440, r: 56, label: "The cart cat swapped with pumpkins" },
      { x: 672, y: 252, r: 66, label: "The tree grew oranges instead" },
      { x: 216, y: 340, r: 58, label: "The sunflower became tulips" } ] },
  { name: "Coral Reef Lagoon", capA: "under the waves", capB: "the twin, with secrets",
    swatch: "linear-gradient(135deg,#48cae4,#9d4edd)", draw: drawReef,
    diffs: [
      { x: 192, y: 226, r: 76, label: "The turtle changed its shell pattern" },
      { x: 556, y: 162, r: 70, label: "The fish school turned purple" },
      { x: 632, y: 496, r: 68, label: "The treasure chest snapped shut" },
      { x: 140, y: 514, r: 54, label: "The starfish became a shell" },
      { x: 434, y: 398, r: 56, label: "The octopus swapped hat for a bow" },
      { x: 708, y: 306, r: 62, label: "The seahorse became a jellyfish" },
      { x: 292, y: 516, r: 64, label: "The coral changed colour" } ] },
  { name: "Snowy Village Evening", capA: "first snow", capB: "the twin, with secrets",
    swatch: "linear-gradient(135deg,#a8c8ec,#ff8fab)", draw: drawSnow,
    diffs: [
      { x: 108, y: 98,  r: 56, label: "The crescent moon filled out" },
      { x: 640, y: 266, r: 52, label: "The tree topper became a moon" },
      { x: 468, y: 349, r: 50, label: "One window went dark" },
      { x: 508, y: 122, r: 64, label: "The chimney smoke turned to hearts" },
      { x: 172, y: 392, r: 66, label: "The snowman got a hat and new scarf" },
      { x: 411, y: 420, r: 42, label: "The door wreath became a bow" },
      { x: 330, y: 496, r: 58, label: "The gift became snowballs" } ] },
  { name: "Balloon Oasis", capA: "desert festival", capB: "the twin, with secrets",
    swatch: "linear-gradient(135deg,#ffd166,#ff8fab)", draw: drawOasis,
    diffs: [
      { x: 238, y: 176, r: 86, label: "The big balloon went polka-dot" },
      { x: 612, y: 138, r: 66, label: "The small balloon changed its pattern" },
      { x: 150, y: 394, r: 56, label: "The cactus swapped flowers for a sombrero" },
      { x: 612, y: 486, r: 66, label: "The tent changed colour and door" },
      { x: 431, y: 416, r: 56, label: "The camel blanket changed colour" },
      { x: 666, y: 384, r: 54, label: "Coconuts became a bunch of dates" },
      { x: 304, y: 518, r: 58, label: "The duck became a frog" } ] },
];
