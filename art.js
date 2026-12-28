// Çini çizimi. Bütün motifler burada, kodla çizilir; hazır görsel kullanılmaz.
(function (root) {
  "use strict";
  const C = root.Core;
  const INK = "#14213d", SLIP = "#fdf8ea", LEAF = "#35935c";
  const COL = ["#2450c4", "#12a5a0", "#ee4a30"], PALE = ["#8fb0f5", "#96e3dc", "#ffb59e"];
  const ZEMIN = [SLIP, "#ffdc85", "#ffcdbf", "#dccff5", "#1f7a5c"]; // sonuncusu yalnız Bursa Yeşili'nin
  const NAMES = ["Hatayi", "Lale", "Karanfil", "Sümbül", "Selvi", "Nar", "Tavus", "Balık", "Kartal"];
  const SIZE = 800, EDGE = 28, CELL = (SIZE - EDGE * 2) / 4;
  const mk = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h || w; return c; };
  const paint = (g, path, fill, lw) => { if (fill) { g.fillStyle = fill; g.fill(path); } g.lineWidth = lw; g.strokeStyle = INK; g.stroke(path); };

  function hatayi(g, k) {
    for (const [n, r0, r1, w, col, off] of [[9, 22, 58, .30, COL[k], 0], [9, 12, 36, .30, PALE[k], .35]]) {
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 - Math.PI / 2 + off, p = new Path2D();
        const P = (r, d) => [Math.cos(a + d) * r, Math.sin(a + d) * r];
        p.moveTo(...P(r0 * .5, 0));
        p.bezierCurveTo(...P(r0, -w * 1.7), ...P(r1 * .92, -w * 1.35), ...P(r1, 0));
        p.bezierCurveTo(...P(r1 * .92, w * 1.35), ...P(r0, w * 1.7), ...P(r0 * .5, 0));
        paint(g, p, col, 3.4);
      }
    }
    const c = new Path2D(); c.arc(0, 0, 11, 0, 7); paint(g, c, COL[2], 3.4);
  }
  function lale(g, k) {
    const side = s => { const p = new Path2D(); p.moveTo(0, 48); p.bezierCurveTo(s * 40, 44, s * 46, 4, s * 34, -52); p.bezierCurveTo(s * 24, -30, s * 12, -14, 0, 4); p.closePath(); return p; };
    paint(g, side(-1), COL[k], 3.8); paint(g, side(1), COL[k], 3.8);
    const m = new Path2D(); m.moveTo(0, 48); m.bezierCurveTo(-26, 26, -20, -22, 0, -62); m.bezierCurveTo(20, -22, 26, 26, 0, 48); paint(g, m, PALE[k], 3.8);
    g.fillStyle = COL[2];
    for (const [x, y, r] of [[0, -22, 4.5], [-5, -2, 4], [6, 6, 4], [0, 24, 4]]) { g.beginPath(); g.ellipse(x, y, r * .75, r * 1.5, 0, 0, 7); g.fill(); }
  }
  function karanfil(g, k) {
    const p = new Path2D(), n = 7; p.moveTo(0, 30);
    for (let i = 0; i <= n * 2; i++) {
      const a = -Math.PI * .5 + (i / (n * 2) - .5) * 2.75, r = i % 2 ? 74 : 60;
      p.lineTo(Math.cos(a) * r * .84, 18 + Math.sin(a) * r);
    }
    p.closePath(); g.lineJoin = "round"; paint(g, p, COL[k], 3.8);
    g.strokeStyle = SLIP; g.lineWidth = 3.2;
    for (let i = 1; i < n; i++) { const a = -Math.PI * .5 + (i / n - .5) * 2.4; g.beginPath(); g.moveTo(Math.cos(a) * 20, 18 + Math.sin(a) * 20); g.lineTo(Math.cos(a) * 43, 18 + Math.sin(a) * 47); g.stroke(); }
    const c = new Path2D(); c.moveTo(-15, 16); c.quadraticCurveTo(-17, 44, 0, 54); c.quadraticCurveTo(17, 44, 15, 16); c.lineTo(7, 24); c.lineTo(0, 14); c.lineTo(-7, 24); c.closePath(); paint(g, c, LEAF, 3.8);
  }
  function sumbul(g, k) {
    g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.moveTo(0, 58); g.quadraticCurveTo(-7, 10, 0, -46); g.stroke(); g.strokeStyle = LEAF; g.lineWidth = 4; g.stroke();
    const bell = (x, y, a, s, c) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); const p = new Path2D(); p.moveTo(-5, 2); p.quadraticCurveTo(-15, -11, -17, -25); p.lineTo(-7, -18); p.lineTo(0, -29); p.lineTo(7, -18); p.lineTo(17, -25); p.quadraticCurveTo(15, -11, 5, 2); p.closePath(); paint(g, p, c, 3.4 / s); g.restore(); };
    for (let r = 0; r < 5; r++) for (const s of [-1, 1]) bell(s * (5 - r * .6), 40 - r * 19 - (s > 0 ? 8 : 0), s * (1.25 - r * .16), 1.02 - r * .1, (r + (s > 0)) % 2 ? COL[k] : PALE[k]);
    bell(0, -36, 0, .72, COL[k]);
  }
  function selvi(g, k) {
    const t = new Path2D(); t.rect(-5, 44, 10, 20); paint(g, t, COL[2], 3.4);
    const p = new Path2D(); p.moveTo(0, -72); p.bezierCurveTo(12, -40, 38, -4, 32, 26); p.bezierCurveTo(28, 50, 10, 52, 0, 52); p.bezierCurveTo(-10, 52, -28, 50, -32, 26); p.bezierCurveTo(-38, -4, -12, -40, 0, -72); paint(g, p, COL[k], 3.8);
    g.save(); g.clip(p); g.strokeStyle = PALE[k]; g.lineWidth = 4.4; g.lineCap = "round";
    for (let r = 0; r < 6; r++) { const y = -40 + r * 17; g.beginPath(); g.moveTo(-30, y - 8); g.quadraticCurveTo(-8, y - 4, 0, y + 10); g.quadraticCurveTo(8, y - 4, 30, y - 8); g.stroke(); }
    g.restore(); g.lineWidth = 3.8; g.strokeStyle = INK; g.stroke(p);
  }
  function nar(g, k) {
    const c = new Path2D(); c.moveTo(-13, -30); c.lineTo(-23, -62); c.lineTo(-8, -50); c.lineTo(0, -68); c.lineTo(8, -50); c.lineTo(23, -62); c.lineTo(13, -30); c.closePath(); paint(g, c, LEAF, 3.6);
    const p = new Path2D(); p.moveTo(0, -36); p.bezierCurveTo(46, -42, 60, 12, 38, 38); p.bezierCurveTo(24, 56, -24, 56, -38, 38); p.bezierCurveTo(-60, 12, -46, -42, 0, -36); paint(g, p, COL[k], 3.8);
    const w = new Path2D(); w.moveTo(0, -24); w.bezierCurveTo(26, -8, 26, 26, 0, 42); w.bezierCurveTo(-26, 26, -26, -8, 0, -24); paint(g, w, SLIP, 3.2);
    for (const [x, y] of [[0, -8], [-8, 6], [8, 6], [0, 17], [-7, 28], [7, 28]]) { const s = new Path2D(); s.ellipse(x, y, 4.4, 5.8, 0, 0, 7); paint(g, s, COL[k], 2); }
  }
  /* Selçuklu yıldızının hayvanları. Yönleri bellidir: çini döndükçe onlar da döner. */
  const yol = d => new Path2D(d);
  function tavus(g, k) {
    paint(g, yol("M-2 24 C6 -30 34 -72 58 -62 C80 -50 66 14 14 42 Z"), PALE[k], 3.8);
    g.strokeStyle = COL[k]; g.lineWidth = 3.4; g.stroke(yol("M12 26 Q28 -10 44 -30 M16 34 Q40 8 52 -8 M8 18 Q18 -20 32 -42"));
    for (const [x, y] of [[49, -44], [56, -17], [38, 9], [30, -31]]) { const o = new Path2D(); o.arc(x, y, 8, 0, 7); paint(g, o, COL[2], 3); g.fillStyle = INK; g.beginPath(); g.arc(x, y, 2.8, 0, 7); g.fill(); }
    g.strokeStyle = INK; g.lineWidth = 5; g.stroke(yol("M-14 40 L-18 64 L-28 64 M2 40 L2 64 L-8 64"));
    g.lineWidth = 3.4; g.stroke(yol("M-32 -54 L-42 -70 M-30 -55 L-30 -73 M-27 -54 L-18 -70")); g.fillStyle = COL[2]; for (const [x, y] of [[-42, -70], [-30, -73], [-18, -70]]) { g.beginPath(); g.arc(x, y, 4.4, 0, 7); g.fill(); }
    paint(g, yol("M-42 -46 L-61 -37 L-41 -33 Z"), "#ffc531", 3.4);
    paint(g, yol("M-44 -42 C-45 -62 -17 -62 -17 -42 C-17 -20 8 -12 20 14 C26 36 6 46 -12 44 C-40 42 -46 12 -38 -12 C-35 -22 -43 -30 -44 -42 Z"), COL[k], 3.8);
    paint(g, yol("M-24 8 C-14 -4 6 0 12 20 C2 34 -20 32 -24 8 Z"), PALE[k], 3.2); g.lineWidth = 3; g.stroke(yol("M-15 14 Q-4 12 4 22"));
    g.fillStyle = SLIP; g.beginPath(); g.arc(-32, -43, 5, 0, 7); g.fill(); g.fillStyle = INK; g.beginPath(); g.arc(-33, -43, 2.6, 0, 7); g.fill();
  }
  function balik(g, k) {
    paint(g, yol("M-14 -28 C2 -56 26 -48 30 -40 L22 -16 Z"), PALE[k], 3.6); paint(g, yol("M-6 28 C4 48 20 46 24 40 L16 20 Z"), PALE[k], 3.6);
    paint(g, yol("M30 0 C44 -8 54 -26 70 -34 C62 -12 62 12 70 34 C54 26 44 8 30 0 Z"), COL[2], 3.8);
    const b = yol("M-68 4 C-50 -40 8 -42 42 0 C10 40 -50 38 -68 4 Z"); paint(g, b, COL[k], 3.8);
    g.save(); g.clip(b); g.strokeStyle = PALE[k]; g.lineWidth = 4; for (let x = 0; x < 4; x++) for (let y = -2; y < 3; y++) { g.beginPath(); g.arc(-10 + x * 15, y * 15 + (x % 2 ? 7.5 : 0), 9, -1.35, 1.35); g.stroke(); }
    g.fillStyle = PALE[k]; g.beginPath(); g.ellipse(-66, 2, 36, 46, 0, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 3.6; g.stroke(); g.restore(); g.lineWidth = 3.8; g.strokeStyle = INK; g.stroke(b);
    g.fillStyle = INK; g.beginPath(); g.arc(-45, -5, 5, 0, 7); g.fill(); g.lineWidth = 3.4; g.stroke(yol("M-64 9 Q-55 14 -48 10"));
  }
  function kartal(g, k) {
    paint(g, yol("M-10 28 L-28 68 L-12 60 L0 74 L12 60 L28 68 L10 28 Z"), PALE[k], 3.8); g.lineWidth = 3.2; g.stroke(yol("M-5 40 L-11 56 M5 40 L11 56 M0 40 L0 66"));
    for (const s of [-1, 1]) { g.save(); g.scale(s, 1);
      // Kanat: yukarı kalkık omuz, aşağı inen üç sivri tüy
      paint(g, yol("M8 -8 C22 -14 34 -22 46 -34 C58 -36 70 -26 70 -10 L68 46 L56 32 L50 50 L40 32 L31 44 L22 24 L8 26 Z"), COL[k], 3.8);
      g.strokeStyle = PALE[k]; g.lineWidth = 4.4; g.stroke(yol("M58 -16 L58 18 M46 -16 L45 22 M33 -8 L32 18")); g.strokeStyle = INK;
      // Boyun ve başlar dışa bakar: kulak tüyü, kıvrık gaga
      paint(g, yol("M1 -6 L1 -34 C1 -50 6 -56 10 -72 L18 -61 C32 -62 38 -52 36 -42 C28 -36 20 -34 19 -6 Z"), COL[k], 3.8);
      paint(g, yol("M34 -55 C48 -56 54 -44 47 -29 C44 -37 40 -40 34 -41 Z"), "#ffc531", 3.4);
      g.fillStyle = SLIP; g.beginPath(); g.arc(24, -50, 5, 0, 7); g.fill(); g.fillStyle = INK; g.beginPath(); g.arc(25, -50, 2.7, 0, 7); g.fill(); g.restore(); }
    paint(g, yol("M0 -20 C20 -18 22 12 0 38 C-22 12 -20 -18 0 -20 Z"), SLIP, 3.8); g.fillStyle = COL[0]; for (const [x, y] of [[0, -6], [-7, 6], [7, 6], [0, 18]]) { g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); }
  }
  /* Ortak dil: düz renk, kalın lacivert kontur, altta sert kalınlık. Hiçbir yerde fotoğraf dokusu yok. */
  const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  function token(g, m, x, y, d, tur) {
    g.fillStyle = INK; g.beginPath(); g.arc(x, y + 5, d / 2 + 5, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(x, y, d / 2 - 2, 0, 7); g.fill(); motif(g, m, x, y, d / 190, tur);
  }
  function coin(g, x, y, s) {
    g.fillStyle = INK; g.beginPath(); g.arc(x, y + s * .06, s * 1.15, 0, 7); g.fill(); g.fillStyle = "#ffc531"; g.beginPath(); g.arc(x, y, s, 0, 7); g.fill(); g.strokeStyle = "#d98a12"; g.lineWidth = s * .13; g.beginPath(); g.arc(x, y, s * .68, 0, 7); g.stroke();
    g.fillStyle = "#d98a12"; g.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 - Math.PI / 2, q = k % 2 ? .2 : .44; g.lineTo(x + Math.cos(a) * s * q, y + Math.sin(a) * s * q); } g.fill();
  }
  function mill(g, x, y, s, turn) {
    const oval = (c, dy, r) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y + dy, r, r * .86, 0, 0, 7); g.fill(); };
    oval(INK, s * .2, s + 10); oval("#8f86a8", s * .18, s); oval("#c9c2dc", 0, s); g.lineCap = "round"; g.strokeStyle = "#8f86a8"; g.lineWidth = s * .1;
    for (let k = 0; k < 7; k++) { const a = k * .8976 + turn; g.beginPath(); g.moveTo(x + Math.cos(a) * s * .42, y + Math.sin(a) * s * .36); g.lineTo(x + Math.cos(a + .3) * s * .8, y + Math.sin(a + .3) * s * .69); g.stroke(); }
    oval(INK, 0, s * .22); const hx = x + Math.cos(turn - .15) * s * .68, hy = y + Math.sin(turn - .15) * s * .58; g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx, hy - s * .5); g.strokeStyle = INK; g.lineWidth = s * .31; g.stroke(); g.strokeStyle = "#ff6a4d"; g.lineWidth = s * .17; g.stroke();
  }
  function tool(g, k) { // 320x320
    const box = (x, y, w, h, r, c) => { rr(g, x, y, w, h, r); g.fillStyle = c; g.fill(); g.strokeStyle = INK; g.lineWidth = 11; g.stroke(); };
    g.save(); g.translate(160, 160); g.lineJoin = "round";
    if (k === "firca") { g.rotate(.6); box(-17, -145, 34, 120, 17, "#ffc531"); box(-55, -40, 110, 50, 14, "#c9d3dc"); g.beginPath(); g.moveTo(-55, 10); g.lineTo(55, 10); g.lineTo(64, 104); g.lineTo(38, 92); g.lineTo(18, 112); g.lineTo(-8, 94); g.lineTo(-32, 112); g.lineTo(-64, 98); g.closePath(); g.fillStyle = "#ff6a4d"; g.fill(); g.stroke(); }
    else if (k === "tokmak") { g.rotate(.6); box(-17, -40, 34, 180, 17, "#ffc531"); box(-95, -125, 190, 104, 24, "#e0894a"); g.fillStyle = "#fff"; for (const x of [-68, 46]) { g.fillRect(x, -119, 22, 92); g.lineWidth = 7; g.strokeRect(x, -119, 22, 92); } }
    else { g.rotate(-.1); box(-108, -96, 216, 216, 30, INK); box(-108, -112, 216, 216, 30, "#ffc531"); g.translate(0, -4); g.scale(1.25, 1.25); hatayi(g, 0); }
    g.restore();
  }
  // Zemin: açık tonda sekiz kollu yıldızlar
  function ground(a, b) {
    const c = mk(450, 450), g = c.getContext("2d"); g.fillStyle = a; g.fillRect(0, 0, 450, 450); g.fillStyle = b;
    for (const [X, Y] of [[112, 112], [337, 337], [0, 337], [450, 337], [225, 337], [112, 112], [337, 112]].slice(0, 2)) { g.beginPath(); for (let k = 0; k < 16; k++) { const q = k % 2 ? 64 : 92, n = k * Math.PI / 8; g.lineTo(X + Math.cos(n) * q, Y + Math.sin(n) * q); } g.fill(); }
    return c.toDataURL();
  }
  const MOTIF = [hatayi, lale, karanfil, sumbul, selvi, nar, tavus, balik, kartal];
  function motif(g, m, x, y, s, tur = 0) { g.save(); g.translate(x, y); if (tur) g.rotate(tur * Math.PI / 2); g.scale(s, s); g.lineJoin = g.lineCap = "round"; MOTIF[m](g, m % 3); g.restore(); }

  function leaf(g, x, y, a, len, bend) {
    g.save(); g.translate(x, y); g.rotate(a); g.scale(1, bend);
    const p = new Path2D(); p.moveTo(0, 0); p.bezierCurveTo(len * .2, -len * .42, len * .7, -len * .4, len, -len * .06); p.bezierCurveTo(len * .66, 0, len * .4, len * .14, 0, 0);
    paint(g, p, LEAF, 3); g.restore();
  }
  // Komşu bölmeye giden dal; iki yarım, bölme kenarında teğetleri tutacak biçimde birleşir.
  function stem(g, i, d, joined, onAxis) {
    const [, dx, dy] = [[1, 0, -1], [2, 1, 0], [4, 0, 1], [8, -1, 0]].find(v => v[0] === d);
    const h = CELL / 2, first = d === C.E || d === C.S;
    const edge = first ? i * 2 + (d === C.S ? 1 : 0) : (d === C.W ? (i - 1) * 2 : (i - 4) * 2 + 1);
    const k = onAxis ? 0 : (edge % 3 === 0 ? 1 : -1) * (first ? 1 : -1) * 24;
    const px = Math.abs(dy) * k, py = Math.abs(dx) * k, L = joined ? h + 1 : h * .78;
    const p = new Path2D(); p.moveTo(0, 0);
    if (joined) p.bezierCurveTo(dx * h * .35 + px, dy * h * .35 + py, dx * h * .7 + px, dy * h * .7 + py, dx * L, dy * L);
    else p.bezierCurveTo(dx * L * .6, dy * L * .6, dx * L + dy * 22, dy * L + dx * 22, dx * L * .82 + dy * 26, dy * L * .82 + dx * 26);
    g.lineCap = "round"; g.strokeStyle = INK; g.lineWidth = 12; g.stroke(p); g.strokeStyle = LEAF; g.lineWidth = 5.5; g.stroke(p);
    if (joined) for (const s of [1, -1]) leaf(g, dx * h * .76 + px * .7, dy * h * .76 + py * .7, Math.atan2(dy, dx) - s * .75, 40, s);
  }
  // Sekiz kollu yıldız: üst üste iki kare. Aynı biçim çinide, köşede ve boş bölmede geçer.
  const MOR = "#6d2f63", UC = 566, yildizYolu = (r, x = 400, y = 400) => { const p = new Path2D(), ic = r * Math.cos(Math.PI / 4) / Math.cos(Math.PI / 8); for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, q = k % 2 ? ic : r; p.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } p.closePath(); return p; };
  function sekiz(g, x, y, r, renk) { g.lineJoin = "miter"; paint(g, yildizYolu(r, x, y), renk, 3.6); }
  // Yıldız çininin gövdesi ve karenin dışında kalan dört kolu. Kollar baştan temizdir, aileyi kazmadan söyler.
  function yildizGovde(g) {
    g.save(); g.lineJoin = "round"; const p = yildizYolu(UC); g.save(); g.translate(0, 24); g.fillStyle = g.strokeStyle = INK; g.lineWidth = 30; g.stroke(p); g.fill(p); g.fillStyle = "#c9562f"; g.fill(p); g.restore();
    g.fillStyle = g.strokeStyle = INK; g.lineWidth = 30; g.stroke(p); g.fillStyle = MOR; g.fill(p);
    for (let s = 0; s < 4; s++) { g.save(); g.translate(400, 400); g.rotate(s * Math.PI / 2); g.translate(0, -400);
      paint(g, yol("M-116 -8 L0 -124 L116 -8 Z"), COL[1], 5); paint(g, yol("M0 -100 C26 -66 22 -34 0 -14 C-22 -34 -26 -66 0 -100 Z"), SLIP, 4); for (const q of [-1, 1]) { g.save(); g.scale(q, 1); paint(g, yol("M12 -14 C26 -44 54 -46 78 -18 C58 -28 34 -26 12 -14 Z"), SLIP, 4); g.restore(); }
      const c = new Path2D(); c.arc(0, -48, 8, 0, 7); paint(g, c, COL[2], 3); g.restore(); }
    g.restore();
  }
  function cellArt(g, t, i) {
    const c = t.cells[i], x = i & 3, y = i >> 2;
    g.save(); g.translate(EDGE + (x + .5) * CELL, EDGE + (y + .5) * CELL);
    if (c.m < 0 && t.kind === "yildiz") { sekiz(g, 0, 0, 62, MOR); sekiz(g, 0, 0, 40, SLIP); sekiz(g, 0, 0, 20, COL[1]);
    } else if (c.m < 0) {
      g.lineJoin = "round";
      for (let k = 0; k < 8; k++) leaf(g, 0, 0, k * Math.PI / 4 + Math.PI / 8, k % 2 ? 40 : 58, 1);
      const p = new Path2D(); p.arc(0, 0, 7, 0, 7); paint(g, p, SLIP, 3);
    } else {
      const links = {}; for (const [j, d, back] of C.around(i)) links[d] = C.linked(t, i, j, d, back); if (t.ula) for (const d of [1, 2, 4, 8]) links[d] ??= true; // ulama: kenara çıkan dal komşu çinide sürer
      for (const d of [1, 2, 4, 8]) if (c.c & d) stem(g, i, d, !!links[d], (x === 1 && d === C.E) || (t.kind !== "kutahya" && y === 1 && d === C.S));
      motif(g, c.m, 0, 0, t.kind === "yildiz" ? 1.16 : 1.12, c.d);
    }
    g.restore();
  }
  // Bölme köşelerindeki küçük tomurcuklar zemini doldurur; desen bilgisi taşımaz.
  function buds(g, quad) {
    for (let y = 0; y <= (quad ? 2 : 4); y++) for (let x = 0; x <= 2; x++) {
      g.save(); g.translate(EDGE + x * CELL, EDGE + y * CELL); g.lineJoin = "round";
      for (let k = 0; k < 4; k++) { g.save(); g.rotate(k * Math.PI / 2 + Math.PI / 4); const p = new Path2D(); p.moveTo(5, 0); p.quadraticCurveTo(15, -11, 29, 0); p.quadraticCurveTo(15, 11, 5, 0); paint(g, p, k % 2 ? PALE[0] : COL[0], 2.6); g.restore(); }
      const c = new Path2D(); c.arc(0, 0, 6, 0, 7); paint(g, c, COL[2], 2.6); g.restore();
    }
  }
  function border(g, iznik, zemin = 0) { // Aileyi bordür söyler: Kütahya kobalt, İznik firuze
    g.fillStyle = COL[iznik ? 1 : 0]; g.fillRect(0, 0, SIZE, SIZE);
    g.fillStyle = ZEMIN[zemin]; g.fillRect(EDGE, EDGE, SIZE - EDGE * 2, SIZE - EDGE * 2);
    g.fillStyle = iznik ? SLIP : PALE[1];
    for (let s = 0; s < 4; s++) {
      g.save(); g.translate(SIZE / 2, SIZE / 2); g.rotate(s * Math.PI / 2); g.translate(-SIZE / 2, -SIZE / 2);
      for (let k = 0; k < 16; k++) { const x = EDGE + (k + .5) * (SIZE - EDGE * 2) / 16; g.beginPath(); g.ellipse(x, EDGE / 2, 11, 4.2, k < 8 ? .45 : -.45, 0, 7); g.fill(); }
      g.restore();
    }
    g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(EDGE, EDGE, SIZE - EDGE * 2, SIZE - EDGE * 2);
  }
  // Sultan Kartalı: bütün çini tek resimdir.
  function kartalCini() {
    const c = mk(SIZE), g = c.getContext("2d"); border(g, true); g.fillStyle = PALE[1]; g.fillRect(EDGE + 2, EDGE + 2, SIZE - EDGE * 2 - 4, SIZE - EDGE * 2 - 4);
    for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1]]) sekiz(g, EDGE + 78 + x * (SIZE - EDGE * 2 - 156), EDGE + 78 + y * (SIZE - EDGE * 2 - 156), 58, SLIP);
    motif(g, 8, SIZE / 2, SIZE / 2, 4.5); return c;
  }
  function pattern(t) {
    if (t.tek === 5) return kartalCini();
    const c = mk(SIZE), g = c.getContext("2d"), half = mk(SIZE), h = half.getContext("2d");
    if (t.kind === "yildiz") { // çeyrek bir kez çizilir, dört kez döndürülür
      g.fillStyle = MOR; g.fillRect(0, 0, SIZE, SIZE); g.fillStyle = ZEMIN[t.zemin || 0]; g.fillRect(EDGE, EDGE, SIZE - EDGE * 2, SIZE - EDGE * 2); h.beginPath(); h.rect(0, 0, 400, 400); h.clip();
      for (const i of [0, 1, 4, 5]) cellArt(h, t, i);
      for (let s = 0; s < 4; s++) { g.save(); g.translate(400, 400); g.rotate(s * Math.PI / 2); g.translate(-400, -400); g.drawImage(half, 0, 0); g.fillStyle = COL[1]; for (let k = 0; k < 8; k++) { g.save(); g.translate(EDGE + (k + .5) * CELL / 2, EDGE / 2); g.rotate(Math.PI / 4); g.fillRect(-6, -6, 12, 12); g.restore(); } g.restore(); }
      for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) if ((x % 4 && y % 4)) { sekiz(g, EDGE + x * CELL, EDGE + y * CELL, 23, x === 2 && y === 2 ? COL[2] : COL[1]); }
      g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(EDGE, EDGE, SIZE - EDGE * 2, SIZE - EDGE * 2); return c;
    }
    border(g, t.kind === "iznik", t.zemin);
    const quad = t.kind !== "kutahya";
    h.beginPath(); h.rect(0, 0, SIZE / 2, quad ? SIZE / 2 : SIZE); h.clip(); buds(h, quad);
    for (let i = 0; i < 16; i++) if ((i & 3) < 2 && (!quad || i < 8)) cellArt(h, t, i);
    for (const [sx, sy] of quad ? [[1, 1], [-1, 1], [1, -1], [-1, -1]] : [[1, 1], [-1, 1]]) {
      if (t.tek === 1 && sx < 0) { h.clearRect(0, 0, SIZE, SIZE); buds(h, quad); for (let i = 0; i < 16; i++) if ((i & 3) < 2) cellArt(h, { ...t, cells: t.cells.map((c, j) => ({ ...c, m: t.cells[C.mirror(j)].m })) }, i); } // Ters Ayna: dallar aynı, motif öteki
      g.save(); g.translate(sx < 0 ? SIZE : 0, sy < 0 ? SIZE : 0); g.scale(sx, sy); g.drawImage(half, 0, 0); g.restore();
    }
    if (t.kind === "gomulu") for (const i of t.golds || []) gild(g, t, i); // oyuncunun yaldızlı çinisi duvarda da yaldızlıdır
    return c;
  }
  function crack(g, i, seed) {
    const r = C.rng(seed * 31 + i), x = EDGE + (i & 3) * CELL, y = EDGE + (i >> 2) * CELL, cx = x + CELL / 2, cy = y + CELL / 2;
    g.save(); g.beginPath(); g.rect(x, y, CELL, CELL); g.clip(); g.lineCap = g.lineJoin = "round"; g.strokeStyle = INK;
    for (let k = 0; k < 6; k++) { let a = k / 6 * 6.283 + r() * .7, px = cx + Math.cos(a) * 30, py = cy + Math.sin(a) * 30; g.beginPath(); g.moveTo(px, py); for (let s = 0; s < 5; s++) { a += (r() - .5) * 1.1; px += Math.cos(a) * 26; py += Math.sin(a) * 26; g.lineTo(px, py); } g.lineWidth = 7 - k % 2 * 2; g.stroke(); }
    const n = 9, p = new Path2D(), q = new Path2D(); for (let k = 0; k < n; k++) { const a = k / n * 6.283, s = 40 + r() * 24; p.lineTo(cx + Math.cos(a) * s, cy + Math.sin(a) * s); q.lineTo(cx + Math.cos(a) * s * .62, cy + 8 + Math.sin(a) * s * .55); } p.closePath(); q.closePath();
    g.fillStyle = "#e0703c"; g.fill(p); g.fillStyle = "#8a3f1f"; g.fill(q); g.lineWidth = 7; g.stroke(p); g.restore();
  }
  // Altın bölme: motifin zemini sarıdır. Sağ ve alt yarı, desen gibi aynalanarak çizilir.
  function gild(g, t, i) {
    if (t.kind === "yildiz") { let b = i, n = 0; while ((b & 3) > 1 || b > 7) { b = C.turn(b); n++; } g.save(); g.translate(400, 400); g.rotate(-n * Math.PI / 2); g.translate(-400, -400); const X = EDGE + (b & 3) * CELL, Y = EDGE + (b >> 2) * CELL; rr(g, X + 9, Y + 9, CELL - 18, CELL - 18, 26); g.fillStyle = "#ffc531"; g.fill(); g.strokeStyle = INK; g.lineWidth = 5; g.stroke(); cellArt(g, t, b); g.restore(); return; }
    const x = i & 3, y = i >> 2, fx = x > 1, fy = t.kind !== "kutahya" && y > 1, b = (fy ? 3 - y : y) * 4 + (fx ? 3 - x : x), X = EDGE + (b & 3) * CELL, Y = EDGE + (b >> 2) * CELL;
    g.save(); g.translate(fx ? SIZE : 0, fy ? SIZE : 0); g.scale(fx ? -1 : 1, fy ? -1 : 1); rr(g, X + 9, Y + 9, CELL - 18, CELL - 18, 26); g.fillStyle = "#ffc531"; g.fill(); g.strokeStyle = INK; g.lineWidth = 5; g.stroke(); cellArt(g, t, b); g.restore();
  }
  // Çamurun üstünde altının parıltısı: dört kollu yıldız
  function glint(g, x, y, s) {
    g.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 - Math.PI / 2, q = k % 2 ? s * .3 : s; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.lineJoin = "round"; g.strokeStyle = INK; g.lineWidth = 14; g.stroke(); g.fillStyle = "#ffc531"; g.fill();
  }
  // Mercan Karanfil: çamurun altındaki kabarık boya, üstte beş dilimli bir tümsek yapar.
  function kabarik(g, i) {
    const p = new Path2D(), x = EDGE + ((i & 3) + .5) * CELL, y = EDGE + ((i >> 2) + .5) * CELL; for (let k = 0; k <= 60; k++) { const a = k * Math.PI / 30 - Math.PI / 2, q = 50 + 9 * Math.cos(a * 5 + Math.PI / 2); p.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } p.closePath();
    g.save(); g.translate(0, 12); g.fillStyle = "#8a3f1f"; g.fill(p); g.restore(); g.fillStyle = "#f0b07a"; g.fill(p); g.strokeStyle = "#8a3f1f"; g.lineWidth = 5; g.stroke(p);
  }
  // İs: bölmenin kenarlarından içeri yürüyen tek parça leke. Motif ortada okunur.
  function soot(g, i, seed) {
    const r = C.rng(seed * 13 + i), x = EDGE + (i & 3) * CELL, y = EDGE + (i >> 2) * CELL, cx = x + CELL / 2, cy = y + CELL / 2, p = new Path2D(), n = 10, v = [];
    p.rect(x, y, CELL, CELL); for (let k = 0; k < n; k++) { const a = -k / n * 6.2832, q = CELL * (k % 2 ? .5 + r() * .08 : .24 + r() * .1); v.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]); }
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; p.moveTo(...mid(v[n - 1], v[0])); v.forEach((q, k) => p.quadraticCurveTo(...q, ...mid(q, v[(k + 1) % n]))); p.closePath();
    g.save(); g.fillStyle = "rgba(46,42,66,.86)"; g.fill(p, "evenodd"); for (let k = 0; k < 7; k++) { const a = r() * 6.3, q = CELL * (.2 + r() * .14); g.beginPath(); g.arc(cx + Math.cos(a) * q, cy + Math.sin(a) * q, 3 + r() * 4, 0, 7); g.fill(); } g.restore();
  }
  // Çamurun üstünden görünen çatlak. Kollar, onu gösteren açık bölmelere uzanır.
  function fault(i, open, seed) {
    const P = new Path2D(), r = C.rng(seed * 7 + i), x = EDGE + ((i & 3) + .5) * CELL, y = EDGE + ((i >> 2) + .5) * CELL;
    for (const [dx, dy, bit] of [[0, -1, 1], [1, 0, 2], [0, 1, 4], [-1, 0, 8]]) { const far = open & bit, n = far ? 6 : 3; P.moveTo(x, y); for (let k = 1; k <= n; k++) { const o = (r() - .5) * 34, m = 16 + k * (far ? 19 : 15); P.lineTo(x + dx * m + (dy ? o : 0), y + dy * m + (dx ? o : 0)); } }
    return P;
  }
  // Usta mührü: tırtıklı mercan balmumu, içinde sekiz köşeli yıldız
  function muhur(g, x, y, s) {
    const p = new Path2D(), y8 = new Path2D(); for (let k = 0; k <= 96; k++) { const a = k / 96 * 6.2832, q = s * (.93 + .07 * Math.cos(a * 14)); p.lineTo(Math.cos(a) * q, Math.sin(a) * q); } p.closePath(); for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, q = s * (k % 2 ? .42 : .58); y8.lineTo(Math.cos(a) * q, Math.sin(a) * q); } y8.closePath();
    g.save(); g.translate(x, y); g.rotate(-.2); g.lineJoin = "round"; g.translate(0, s * .08); g.fillStyle = INK; g.fill(p); g.translate(0, -s * .08); g.strokeStyle = INK; g.lineWidth = s * .2; g.stroke(p); g.fillStyle = "#e8402a"; g.fill(p);
    g.strokeStyle = "#ff8a72"; g.lineWidth = s * .06; g.beginPath(); g.arc(0, 0, s * .74, 0, 7); g.stroke(); g.fillStyle = "#fff6e2"; g.fill(y8); g.fillStyle = "#e8402a"; g.beginPath(); g.arc(0, 0, s * .2, 0, 7); g.fill(); g.restore();
  }
  // Kenet: çatlağın iki yanını tutan metal dikişler
  function staple(g, x, y, w, a) {
    g.save(); g.translate(x, y); g.rotate(a); g.lineCap = g.lineJoin = "round"; g.beginPath(); g.moveTo(-w / 2, 13); g.lineTo(-w / 2, 0); g.lineTo(w / 2, 0); g.lineTo(w / 2, 13); g.strokeStyle = INK; g.lineWidth = 25; g.stroke(); g.strokeStyle = "#c9d3dc"; g.lineWidth = 12; g.stroke(); g.restore();
  }
  const staples = (g, i) => { const x = EDGE + ((i & 3) + .5) * CELL, y = EDGE + ((i >> 2) + .5) * CELL; staple(g, x - 8, y - 34, 104, -.12); staple(g, x + 8, y + 26, 104, .1); };
  // Çamurun nemi: > 0 ıslak, < 0 kuru. Yalnız kazıma hissini değiştirir, desen hakkında bilgi vermez.
  function damp(seed) {
    const r = C.rng(seed ^ 0x77aa), b = Array.from({ length: 5 }, (_, k) => [r() * SIZE, r() * SIZE, 150 + r() * 130, k % 2 ? 1 : -1]);
    return (x, y) => b.reduce((n, [bx, by, q, s]) => n + s * Math.exp(-((x - bx) ** 2 + (y - by) ** 2) / (q * q)), 0) + .1 * Math.sin(x * .031 + seed) * Math.cos(y * .027);
  }
  // İznik çinisinin kenarı çamurdan taşar; oyuncu aileyi kazmadan görür.
  function bare(c, seed) {
    const g = c.getContext("2d"), r = C.rng(seed + 11); g.save(); g.globalAlpha = 1; g.fillStyle = "#000"; g.globalCompositeOperation = "destination-out";
    for (let s = 0; s < 4; s++) { g.save(); g.translate(SIZE / 2, SIZE / 2); g.rotate(s * Math.PI / 2); g.translate(-SIZE / 2, -SIZE / 2); g.beginPath(); g.moveTo(0, 0); for (let x = 0; x <= SIZE; x += 16) g.lineTo(x, 15 + r() * 11 + 5 * Math.sin(x * .02 + s)); g.lineTo(SIZE, 0); g.closePath(); g.fill(); g.restore(); }
    g.restore();
  }
  // Çamur: düz turuncu toprak. Koyu lekeler ıslaktır ve kolay sıyrılır, çakıllı yerler kurudur. Çizgi yoktur: çizgi yalnız gerçek çatlaktır.
  function mud(seed) {
    const c = mk(SIZE), g = c.getContext("2d"), r = C.rng(seed + 7), wet = damp(seed); g.fillStyle = "#e0894a"; g.fillRect(0, 0, SIZE, SIZE);
    const blob = (lim, col) => { g.fillStyle = col; g.beginPath(); for (let y = 0; y <= SIZE; y += 8) for (let x = 0; x <= SIZE; x += 8) if (wet(x, y) > lim) { g.moveTo(x + 11, y); g.arc(x, y, 11, 0, 7); } g.fill(); };
    blob(.22, "#cf7436"); blob(.55, "#bd6329"); g.lineCap = g.lineJoin = "round";
    for (let k = 0; k < 26; k++) { const x = r() * SIZE, y = r() * SIZE, w = 16 + r() * 40; g.fillStyle = wet(x, y) > .22 ? "#dc8646" : "#eda566"; g.beginPath(); g.ellipse(x, y, w, w * .36, -.35, 0, 7); g.fill(); }
    g.fillStyle = "#b9622b"; for (let k = 0; k < 25; k++) { const x = ((k % 5) + .25 + r() * .5) * SIZE / 5, y = (Math.floor(k / 5) + .25 + r() * .5) * SIZE / 5, a = r() * 6.3; if (wet(x, y) > -.12) continue; for (let b = 0; b < 3; b++) { const n = a + b * 2.09; g.beginPath(); g.arc(x + Math.cos(n) * 20, y + Math.sin(n) * 20, 5 + r() * 6, 0, 7); g.fill(); } }
    return c;
  }
  // Açılan bölmenin elle kazınmış gibi oynayan kenarı
  function hole(i, seed) {
    const r = C.rng(seed * 17 + i), x = EDGE + (i & 3) * CELL, y = EDGE + (i >> 2) * CELL, n = 6, q = [], p = new Path2D();
    for (const [ax, ay, dx, dy] of [[0, 0, 1, 0], [1, 0, 0, 1], [1, 1, -1, 0], [0, 1, 0, -1]]) for (let k = 0; k < n; k++) { const t = k / n, o = r() * 13; q.push([x + (ax + dx * t) * CELL + dy * o - (k ? 0 : dx * 9), y + (ay + dy * t) * CELL - dx * o - (k ? 0 : dy * 9)]); }
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; p.moveTo(...mid(q[q.length - 1], q[0])); q.forEach((v, k) => p.quadraticCurveTo(...v, ...mid(v, q[(k + 1) % q.length]))); p.closePath(); return p;
  }
  let filmC;
  function film() { if (!filmC) { filmC = mk(SIZE); const g = filmC.getContext("2d"); g.fillStyle = "#f5d2a2"; g.fillRect(0, 0, SIZE, SIZE); } return filmC; }
  /* Nadir buluşun patlaması: bölme öne fırlar, yıldız dilimleri ve halka açılır, parçalar saçılır; mordan sonra renk bütün çiniyi dolaşır. Düz renk ve mürekkep çizgi, bulanık ışıma yok.
     p: { k: nadirlik 1-5, i: bölme, pic: desen, tohum }, t: patlayalı geçen ms, gerilirken eksi (p.ms: gerilme süresi). Çini koordinatında çizilir. */
  const NADIR = [null, ["#5fce3a", "#c9f7a0", "#2c7d1f"], ["#2b9dff", "#a9deff", "#1450b8"], ["#a648ff", "#e0b8ff", "#5a1aa8"], ["#ff8a1f", "#ffd08a", "#b84a06"], ["#ffd21f", "#fff3a8", "#c48a00"]];
  const patlaSure = k => 900 + k * 130;
  function patla(g, p, t, calm) {
    const { k, i } = p, [ana, acik, koyu] = NADIR[k], S = CELL, cx = EDGE + ((i & 3) + .5) * S, cy = EDGE + ((i >> 2) + .5) * S, out = q => 1 - (1 - q) ** 3, son = patlaSure(k); g.save(); g.lineJoin = g.lineCap = "round";
    const kart = (s, a) => { const w = S * s; g.globalAlpha = a; g.fillStyle = INK; rr(g, cx - w / 2 - 9, cy - w / 2 - 9, w + 18, w + 22, 30 * s); g.fill(); g.fillStyle = ana; rr(g, cx - w / 2, cy - w / 2, w, w, 24 * s); g.fill(); const d = w * .84; g.save(); rr(g, cx - d / 2, cy - d / 2, d, d, 14 * s); g.clip(); g.drawImage(p.pic, cx - S / 2, cy - S / 2, S, S, cx - d / 2, cy - d / 2, d, d); g.restore(); g.globalAlpha = 1; };
    if (calm) { kart(1, Math.min(1, (son - t) / 300)); g.restore(); return; }
    if (t < 0) { // gerilme: parçalar içe çekilir, renk kademe kademe tırmanır
      const q = Math.max(0, 1 + t / p.ms), ad = Math.min(k, 1 + Math.floor(q * k)), [r1, r2] = NADIR[ad], ic = (q * k) % 1; for (let n = 0; n < 6 + k * 3; n++) { const a = n * 2.4 + ad, u = S * (.5 + (1.1 + .12 * k) * (1 - (ic + n * .13) % 1)), b = 9 + n % 3 * 5; g.beginPath(); g.arc(cx + Math.cos(a) * u, cy + Math.sin(a) * u, b, 0, 7); g.strokeStyle = INK; g.lineWidth = 7; g.stroke(); g.fillStyle = n % 2 ? r1 : r2; g.fill(); }
      const w = S * (1 - .2 * q), sx = Math.sin(t * .11) * 9 * q; g.translate(sx, 0); g.fillStyle = INK; rr(g, cx - w / 2 - 9, cy - w / 2 - 9, w + 18, w + 20, 28); g.fill(); g.fillStyle = r1; rr(g, cx - w / 2, cy - w / 2, w, w, 22); g.fill(); g.fillStyle = r2; const z = w * (.3 + .4 * q); rr(g, cx - z / 2, cy - z / 2, z, z, 16); g.fill(); g.restore(); return; }
    if (k > 3) { g.globalAlpha = .62 * Math.min(1, t / 70) * Math.max(0, Math.min(1, (820 - t) / 320)); g.fillStyle = INK; rr(g, 0, 0, SIZE, SIZE, 30); g.fill(); g.globalAlpha = 1; } // turuncu çamurda kaybolmasın: çini bir an kararır
    if (k > 2) for (let n = 0; n < 16; n++) for (let tur = 0; tur < k - 2; tur++) { // renk dalgası, bölmeden dışa
      const d = Math.hypot((n & 3) - (i & 3), (n >> 2) - (i >> 2)), q = (t - 60 - d * 75 - tur * 190) / 280; if (q <= 0 || q >= 1) continue; const z = S * (.5 + .5 * Math.sin(Math.PI * q)); g.globalAlpha = .62 * Math.sin(Math.PI * q); g.fillStyle = tur % 2 ? acik : ana; rr(g, EDGE + ((n & 3) + .5) * S - z / 2, EDGE + ((n >> 2) + .5) * S - z / 2, z, z, 24); g.fill(); g.globalAlpha = 1; }
    if (k > 2 && t < 640) { const q = t / 640, w = S * (.42 + .14 * k) * Math.sin(Math.PI * Math.sqrt(q)); for (const [o, r, a] of [[1, ana, .8], [.62, acik, .9], [.28, "#fff", 1]]) { g.globalAlpha = a; g.fillStyle = r; g.beginPath(); g.moveTo(cx - w * o * .3, cy); g.lineTo(cx - w * o * .62, cy - 1100); g.lineTo(cx + w * o * .62, cy - 1100); g.lineTo(cx + w * o * .3, cy); g.closePath(); g.fill(); } g.globalAlpha = 1; } // ışık sütunu, mordan sonra
    const isin = [0, 7, 9, 11, 13, 15][k], iq = t / (340 + k * 55); if (iq < 1) { // yıldız patlaması: dolu dilimler fırlar, incelerek biter
      const r = S * (.55 + (.3 + .34 * k) * out(Math.min(1, iq * 1.6))), en = Math.PI / isin * .62 * (1 - iq * iq), dilim = (n, uz) => { const a = (n + .25) * Math.PI * 2 / isin, z = n % 2 ? uz * .74 : uz; g.moveTo(cx + Math.cos(a) * S * .3, cy + Math.sin(a) * S * .3); g.lineTo(cx + Math.cos(a - en) * z, cy + Math.sin(a - en) * z); g.lineTo(cx + Math.cos(a) * z * 1.1, cy + Math.sin(a) * z * 1.1); g.lineTo(cx + Math.cos(a + en) * z, cy + Math.sin(a + en) * z); g.closePath(); };
      g.beginPath(); for (let n = 0; n < isin; n++) dilim(n, r); g.strokeStyle = INK; g.lineWidth = 16 * (1 - iq) + 2; g.stroke(); for (const tek of [0, 1]) { g.beginPath(); for (let n = tek; n < isin; n += 2) dilim(n, r); g.fillStyle = tek ? acik : ana; g.fill(); } }
    for (let n = 0; n < [0, 1, 1, 1, 2, 2][k]; n++) { const q = (t - 130 - n * 150) / (380 + k * 40); if (q <= 0 || q >= 1) continue; const r = S * (.45 + (.5 + .28 * k) * out(q)); for (const [w, c] of [[24, INK], [13, n % 2 ? ana : acik]]) { g.strokeStyle = c; g.lineWidth = w * (1 - q) + .5; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke(); } }
    const kq = t / (300 + k * 45); if (kq < 1) { const s = 1 + (.1 + .085 * k) * Math.sin(Math.PI * Math.min(1, kq * 1.15)) * (1 - kq * .3); kart(s, kq < .75 ? 1 : (1 - kq) * 4); if (t < 90) { g.globalAlpha = 1 - t / 90; g.fillStyle = "#fff"; rr(g, cx - S * s / 2, cy - S * s / 2, S * s, S * s, 24); g.fill(); g.globalAlpha = 1; } }
    let h = p.tohum | 1; const R = () => ((h = Math.imul(h, 48271) & 0x7fffffff) / 0x7fffffff); // parçalar: yuvarlak, kare ve damla; hızla çıkar, yavaşlar, düşer
    for (let n = 0; n < [0, 14, 24, 36, 54, 64][k]; n++) { const a = R() * Math.PI * 2, v = S * (.7 + R() * (.5 + .42 * k)), b = 15 + R() * (15 + 4 * k), d = R() * 6, c = [ana, ana, acik, koyu, "#fff"][Math.floor(R() * 5)], omur = 480 + R() * (son - 520), q = t / omur; if (q >= 1) continue; const f = out(q); g.save(); g.translate(cx + Math.cos(a) * v * f, cy + Math.sin(a) * v * f + S * 1.5 * q * q); g.rotate(d + q * 5 * (n % 2 ? 1 : -1)); const z = q > .7 ? (1 - q) / .3 : 1; g.scale(z, z); g.beginPath(); if (n % 3 === 0) g.arc(0, 0, b * .5, 0, 7); else if (n % 3 === 1) rr(g, -b / 2, -b / 2, b, b, b * .28); else { g.moveTo(0, -b * .75); g.lineTo(b * .45, 0); g.lineTo(0, b * .75); g.lineTo(-b * .45, 0); g.closePath(); } g.strokeStyle = INK; g.lineWidth = 7; g.stroke(); g.fillStyle = c; g.fill(); g.restore(); }
    g.restore();
  }
  root.Art = { muhur, NADIR, patla, patlaSure, yildizYolu, yildizGovde, UC, ZEMIN, SIZE, EDGE, CELL, COL, PALE, INK, SLIP, NAMES, mk, rr, motif, token, coin, mill, tool, ground, hole, pattern, crack, gild, kabarik, glint, soot, fault, staple, staples, mud, bare, damp, film };
})(globalThis);
