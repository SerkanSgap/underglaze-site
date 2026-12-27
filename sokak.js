// Sokak: her gün herkese aynı ev gelir, duvarını oyuncu kendi çinileriyle bitirir. Yalnız çizim; kurallar core.js'te. 828x1120 birim, hamamla aynı.
(function (root) {
  "use strict";
  const A = root.Art, P = root.Cesme.parca, H0 = root.Hamam, INK = A.INK, W = H0.W, H = H0.H;
  const olcu = en => (en === 3 ? { B: 168, X0: 162, Y0: 300 } : { B: 180, X0: 234, Y0: 296 }), yerler = (en = 2) => { const { B, X0, Y0 } = olcu(en); return Array.from({ length: en * 3 }, (_, i) => [X0 + i % en * B, Y0 + (i / en | 0) * B, B]); };
  // Boya takımları: çatı, duvar, kapı
  const RENK = [["#ee6a4d", "#f8ead0", "#2850b8"], ["#2850b8", "#fbe0d0", "#e0a53a"], ["#e0a53a", "#e6eefb", "#a0604f"], ["#3a8f5c", "#fdf1c7", "#7d6bb0"], ["#a0604f", "#e4f3e4", "#ee6a4d"], ["#7d6bb0", "#efe6fa", "#3a8f5c"]];
  function cati(g, bicim) {
    g.beginPath(); if (bicim === 0) { g.moveTo(70, 244); g.lineTo(186, 84); g.lineTo(642, 84); g.lineTo(758, 244); } else if (bicim === 1) { g.moveTo(70, 244); g.lineTo(414, 40); g.lineTo(758, 244); } else if (bicim === 3) { for (const [x, y] of [[70, 244], [150, 112], [300, 112], [414, 24], [528, 112], [678, 112], [758, 244]]) g.lineTo(x, y); } else { g.moveTo(84, 244); g.bezierCurveTo(110, 20, 718, 20, 744, 244); } g.closePath();
  }
  /* d: { tur, yasak, bicim, baca, renk, en, boy, du, eski, dikis, acik, kur, isik: 0-1, sec, hedef, uc, now, calm, perde } */
  function ciz(g, d) {
    const [CATI, DUVAR, KAPI] = RENK[d.renk], L = d.isik, t = d.calm ? 0 : d.now / 1000, bx = d.baca ? 566 : 206, konak = d.tur === "konak", { B, X0, Y0 } = olcu(d.en); g.lineJoin = "round"; g.imageSmoothingQuality = "high";
    // Bacadan duman: evde biri var
    if (L > 0) for (let k = 0; k < 3; k++) { const f = d.calm ? (k + .6) / 3 : (t * .22 + k / 3) % 1; g.globalAlpha = L * (1 - f) * .9; g.fillStyle = "#fff"; g.beginPath(); g.arc(bx + 28 + f * 46, 42 - f * 22, 9 + f * 10, 0, 7); g.fill(); } g.globalAlpha = 1;
    for (const x of konak ? [206, 566] : [bx]) { P.kutu(g, x, 60, 56, 150, 8, DUVAR); P.kutu(g, x - 10, 50, 76, 26, 8, CATI); }
    P.kutu(g, 104, 228, 620, 836, 10, DUVAR); cati(g, d.bicim); g.fillStyle = CATI; g.fill(); g.save(); g.clip(); g.strokeStyle = "rgba(20,33,61,.2)"; g.lineWidth = 7; for (const y of [104, 154, 204]) { g.beginPath(); for (let x = 60 + (y % 100 ? 0 : 27); x < 780; x += 54) { g.moveTo(x, y); g.arc(x + 27, y, 27, Math.PI, 0, true); } g.stroke(); } g.restore(); cati(g, d.bicim); g.strokeStyle = INK; g.lineWidth = 10; g.stroke();
    if (konak) { g.beginPath(); g.arc(414, 116, 34, 0, 7); g.fillStyle = L > .5 ? "#ffe48a" : "#4c4866"; g.fill(); g.stroke(); g.fillStyle = INK; g.fillRect(410, 84, 8, 64); g.fillRect(382, 112, 64, 8); g.fillStyle = "#ffc531"; for (const x of [150, 678]) { g.beginPath(); g.arc(x, 106, 15, 0, 7); g.fill(); g.stroke(); } }
    // Kaldırım iki yana sürer; sokakta evler yan yana gelince birleşir
    g.fillStyle = "#c9c2dc"; g.fillRect(-4, 1060, W + 8, 50); g.fillStyle = INK; g.fillRect(-4, 1055, W + 8, 10); g.fillRect(-4, 1105, W + 8, 10);
    for (const x of [150, 566]) { P.kutu(g, x, 890, 112, 104, 8, L > .5 ? "#ffe48a" : "#4c4866"); g.fillStyle = INK; g.fillRect(x + 52, 892, 8, 100); g.fillRect(x + 2, 938, 108, 8); P.kutu(g, x - 10, 990, 132, 20, 6, KAPI, 8); }
    if (konak) { P.kutu(g, 326, 888, 176, 176, 6, KAPI); g.fillStyle = INK; g.fillRect(410, 890, 8, 170); g.fillStyle = "#ffc531"; for (const x of [392, 436]) { g.beginPath(); g.arc(x, 982, 9, 0, 7); g.fill(); g.lineWidth = 5; g.stroke(); } for (const x of [292, 506]) P.kutu(g, x, 880, 30, 180, 6, "#fff", 8); P.kutu(g, 280, 862, 268, 28, 8, "#fff", 8); }
    else { g.beginPath(); g.moveTo(346, 1060); g.lineTo(346, 936); g.arc(414, 936, 68, Math.PI, 0); g.lineTo(482, 1060); g.closePath(); g.fillStyle = KAPI; g.fill(); g.strokeStyle = INK; g.lineWidth = 10; g.stroke(); g.fillStyle = "#ffc531"; g.beginPath(); g.arc(458, 982, 9, 0, 7); g.fill(); g.lineWidth = 5; g.stroke(); }
    // İki renkli ev: kapıda yalnız o iki boyanın kovası
    if (d.tur === "renk") [0, 1, 2].filter(c => c !== d.yasak).forEach((c, k) => { const x = k ? 492 : 284; P.kutu(g, x, 1004, 52, 54, 7, "#fff", 8); g.fillStyle = A.COL[c]; g.fillRect(x + 4, 1008, 44, 20); g.fillRect(x + 12, 1026, 9, 16); g.fillStyle = INK; g.fillRect(x + 4, 1004, 44, 5); });
    const o = { X0, Y0, B, DW: d.en * B, DH: 3 * B, O: .8, YER: yerler(d.en), t }; H0.duvar(g, d, o); if (d.perde) perde(g, d.en, olcu(d.en)); H0.ucan(g, d, o);
  }
  // Dostun duvarı, oyuncu kendininkini yapana kadar mercan örtünün altında durur
  function perde(g, en, { B, X0, Y0 }) {
    const x = X0 - 40, w = en * B + 80, y = Y0 - 30, h = 3 * B + 40; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y); g.lineTo(x + w, y + h); for (let k = 4; k >= 0; k--) g.quadraticCurveTo(x + (k + .5) * w / 5, y + h + 44, x + k * w / 5, y + h); g.closePath(); g.fillStyle = "#ee6a4d"; g.fill(); g.strokeStyle = INK; g.lineWidth = 10; g.stroke();
    g.strokeStyle = "rgba(20,33,61,.25)"; g.lineWidth = 9; g.lineCap = "round"; for (let k = 1; k < 5; k++) { g.beginPath(); g.moveTo(x + k * w / 5, y + 46); g.lineTo(x + k * w / 5, y + h - 14); g.stroke(); } P.kutu(g, x - 24, y - 20, w + 48, 34, 14, "#ffc531");
  }
  // İki ev yan yana: solda oyuncunun, sağda dostunun
  function ikili(g, a, b, ad) {
    const z = .62; [a, b].forEach((d, k) => { g.save(); g.beginPath(); g.rect(k * W / 2, 0, W / 2, H); g.clip(); g.translate(W / 4 + k * W / 2 - 414 * z, 170); g.scale(z, z); ciz(g, d); g.restore(); });
    g.textAlign = "center"; g.textBaseline = "middle"; g.font = "900 40px " + ad.font; ad.yazi.forEach((s, k) => { const x = W / 4 + k * W / 2, w = g.measureText(s).width + 60; A.rr(g, x - w / 2, 900, w, 72, 34); g.fillStyle = k ? "#ee6a4d" : INK; g.fill(); if (k) { g.strokeStyle = INK; g.lineWidth = 8; g.stroke(); } g.fillStyle = k ? INK : "#fff"; g.fillText(s, x, 938); });
  }
  root.Sokak = { W, H, RENK, yerler, ciz, ikili };
})(globalThis);
