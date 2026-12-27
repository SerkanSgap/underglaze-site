// Hamam odası: duvarını oyuncunun çinileri kaplar, yan yana gelen dallar birleşir. Yalnız çizim; kurallar core.js'te. 828x1120 birim.
(function (root) {
  "use strict";
  const A = root.Art, P = root.Cesme.parca, INK = A.INK, W = 828, H = 1120;
  const olcu = (en, boy) => { const b = boy > en ? 154 : 580 / en; return { b, x: W / 2 - en * b / 2, y: boy > en ? 325 : 348 }; }; // kare duvar her odada aynı boyda, uzun duvar kurnaya kadar iner
  const yerler = (en, boy = en) => { const { b, x, y } = olcu(en, boy); return Array.from({ length: en * boy }, (_, i) => [x + i % en * b, y + (i / en | 0) * b, b]); };
  // Her odanın kubbesi, duvarı, camı ve kurnaları ayrı: [ışıksız, ışıklı]
  const TEMA = [{ kubbe: ["#8f86a8", "#c9c2dc"], duvar: ["#d8bf97", "#f8ead0"], kurna: [414] }, { kubbe: ["#a0604f", "#f2a58d"], duvar: ["#cfa78c", "#fbe0d0"], kurna: [234, 594], yildiz: true }, { kubbe: ["#8c3b30", "#ee6a4d"], duvar: ["#c9a07c", "#ffe0ad"], kurna: [96, 732], alti: true, tas: true }];
  const cam = (g, x, y, r, T) => { g.beginPath(); if (T.alti) for (let k = 0; k < 6; k++) g.lineTo(x + Math.cos(k * Math.PI / 3) * r * 1.1, y + Math.sin(k * Math.PI / 3) * r * 1.1); else if (!T.yildiz) g.arc(x, y, r, 0, 7); else for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, q = k % 2 ? r * .8 : r * 1.15; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill(); };
  const GOZ = [[414, 92, 27], [306, 132, 22], [522, 132, 22], [226, 208, 20], [360, 196, 25], [468, 196, 25], [602, 208, 20]];
  const renk = (a, b, t) => "#" + [1, 3, 5].map(k => { const x = parseInt(a.slice(k, k + 2), 16), y = parseInt(b.slice(k, k + 2), 16); return Math.round(x + (y - x) * t).toString(16).padStart(2, "0"); }).join("");
  // Birleşen dal sarı düğüm, kopuk uç kırmızı çarpı
  function dugum(g, x, y, ok, s = 1) {
    g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = INK; g.beginPath(); g.arc(0, 0, ok ? 15 : 23, 0, 7); g.fill(); g.fillStyle = ok ? "#ffc531" : "#ee4a30"; g.beginPath(); g.arc(0, 0, ok ? 9 : 16, 0, 7); g.fill();
    if (!ok) { g.strokeStyle = "#fff"; g.lineWidth = 6; g.lineCap = "round"; g.beginPath(); g.moveTo(-7, -7); g.lineTo(7, 7); g.moveTo(7, -7); g.lineTo(-7, 7); g.stroke(); } g.restore();
  }
  // Çini duvarı: hamam odaları ve sokaktaki evler ortak kullanır. o: { X0, Y0, B, DW, DH, O, YER, t }
  function duvar(g, d, { X0, Y0, B, DW, DH, O, YER, t }) {
    g.fillStyle = INK; A.rr(g, X0 - 27, Y0 - 27, DW + 54, DH + 58, 26); g.fill(); g.fillStyle = A.COL[0]; A.rr(g, X0 - 17, Y0 - 17, DW + 34, DH + 34, 18); g.fill();
    YER.forEach(([x, y, b], k) => {
      const gelen = d.uc && d.uc.k === k && d.uc.t < 1, p = gelen ? d.uc.eski : d.du[k]; if (p) { g.drawImage(p, x, y, b, b); if (d.eski.includes(k)) { g.fillStyle = "rgba(150,104,52,.22)"; g.fillRect(x, y, b, b); } return; }
      g.fillStyle = "#a9683f"; g.fillRect(x, y, b, b); g.fillStyle = "#8a4f2c"; g.fillRect(x, y, b, 16); g.strokeStyle = "#8a4f2c"; g.lineWidth = 8; g.lineCap = "round"; const r = root.Core.rng(k * 31 + 4); for (let n = 0; n < 5; n++) { const X = x + b * (.15 + r() * .65), Y = y + b * (.2 + r() * .65); g.beginPath(); g.moveTo(X, Y); g.lineTo(X + 24, Y + 12); g.lineTo(X + 18, Y + 38); g.stroke(); }
      if (!d.acik) P.tahta(g, x + b * .155, y + b * .155, b * .69); else if ((k === d.hedef || d.hepsi) && !d.uc) { g.strokeStyle = "#ffc531"; g.lineWidth = 12; g.setLineDash([28, 20]); g.lineDashOffset = -t * 30; A.rr(g, x + 18, y + 18, b - 36, b - 36, 16); g.stroke(); g.setLineDash([]); g.lineDashOffset = 0; }
    });
    g.strokeStyle = "rgba(20,33,61,.28)"; g.lineWidth = 4; g.lineCap = "butt"; g.beginPath(); for (let k = 1; k < d.en; k++) { g.moveTo(X0 + B * k, Y0); g.lineTo(X0 + B * k, Y0 + DH); } for (let k = 1; k < d.boy; k++) { g.moveTo(X0, Y0 + B * k); g.lineTo(X0 + DW, Y0 + B * k); } g.stroke();
    if (d.dost !== undefined) { const [x, y, b] = YER[d.dost]; for (const [c, w] of [[INK, 17], ["#ee6a4d", 8]]) { g.strokeStyle = c; g.lineWidth = w; A.rr(g, x + 1, y + 1, b - 2, b - 2, 10); g.stroke(); } } // dost yeri, çeşmedeki hediye rengiyle çerçeveli
    for (const q of d.dikis) { if (d.uc && d.uc.t < 1 && (q.i === d.uc.k || q.j === d.uc.k)) continue; const [x, y] = YER[q.i], o = (q.k + .5) * B / 4; dugum(g, q.dik ? x + o : x + B, q.dik ? y + B : y + o, q.ok, O * (q.ok || d.calm ? 1 : 1 + .1 * Math.sin(t * 5))); }
    if (d.komsu && !d.uc) for (const j of d.komsu) { // seçilen yerin dolu komşuya bakan kenarı
      const [x, y] = YER[d.hedef], [p, q] = YER[j], X = (x + p + B) / 2, Y = (y + q + B) / 2, w = p === x ? B * .5 : 20, h = p === x ? 20 : B * .5; g.fillStyle = INK; A.rr(g, X - w / 2 - 8, Y - h / 2 - 8, w + 16, h + 16, 18); g.fill(); g.fillStyle = "#ffc531"; A.rr(g, X - w / 2, Y - h / 2, w, h, 10); g.fill(); }
    if (d.acik && d.kur < 1) P.iskele(g, YER.filter((s, k) => !d.eski.includes(k)).map(s => [...s, 0]), 1 - Math.abs(d.kur * 2 - 1));
    if (d.sec >= 0) { const [x, y, b] = YER[d.sec]; for (const [c, w] of [[INK, 30], ["#ffc531", 15]]) { g.strokeStyle = c; g.lineWidth = w; A.rr(g, x + 4, y + 4, b - 8, b - 8, 14); g.stroke(); } }
  }
  // Yerine uçan çini
  function ucan(g, d, { YER }) {
    if (d.uc) { const [x, y, b] = YER[d.uc.k]; if (d.uc.t < 1) { const e = d.uc.t ** 2 * (3 - 2 * d.uc.t), z = 1.5 - .5 * e; g.save(); g.translate(414 + (x + b / 2 - 414) * e, 900 + (y + b / 2 - 900) * e); g.scale(z, z); g.fillStyle = INK; A.rr(g, -b / 2 - 10, -b / 2 - 10, b + 20, b + 24, 18); g.fill(); g.drawImage(d.uc.pic, -b / 2, -b / 2, b, b); g.restore(); } else if (d.uc.t < 2) { const q = d.uc.t - 1; g.globalAlpha = 1 - q; g.strokeStyle = "#ffc531"; g.lineWidth = 14; A.rr(g, x - q * 36, y - q * 36, b + q * 72, b + q * 72, 24); g.stroke(); g.globalAlpha = 1; } }
  }
  /* d: { no: oda, en, boy, dost: dost yeri|undefined, du:[resim|null], eski: [yer], dikis:[{i,j,dik,k,ok}], acik, kur: 0-1, isik: 0-1, sec, hedef, hepsi: bütün boş yerler seçilebilir, uc: {k,t,pic,eski}|null, now, calm } */
  function ciz(g, d) {
    const t = d.calm ? 0 : d.now / 1000, L = d.isik, YER = yerler(d.en, d.boy), { b: B, x: X0, y: Y0 } = olcu(d.en, d.boy), DW = B * d.en, DH = B * d.boy, O = Math.max(.7, B / 290), T = TEMA[d.no]; g.lineJoin = "round"; g.imageSmoothingQuality = "high";
    // Kubbe ve cam gözleri
    g.beginPath(); g.moveTo(84, 300); g.bezierCurveTo(84, 60, 270, 14, 414, 14); g.bezierCurveTo(558, 14, 744, 60, 744, 300); g.closePath(); g.fillStyle = renk(...T.kubbe, .35 + .65 * L); g.fill(); g.strokeStyle = INK; g.lineWidth = 10; g.stroke();
    GOZ.forEach(([x, y, r], k) => { const y1 = Math.max(0, Math.min(1, L * 2.2 - k * .17)); g.fillStyle = INK; cam(g, x, y, r + 7, T); g.fillStyle = renk("#4c4866", "#ffe48a", y1); cam(g, x, y, r - 1, T); });
    P.kutu(g, 24, 288, 780, 782, 14, renk(...T.duvar, L)); P.kutu(g, 14, 1056, 800, 54, 16, "#c9c2dc");
    if (L > 0) { g.save(); A.rr(g, 29, 293, 770, 757, 10); g.clip(); g.globalAlpha = .5 * L; g.fillStyle = "#fff3c4"; for (const [x, k] of [[250, -150], [414, 0], [578, 150]]) { g.beginPath(); g.moveTo(x - 26, 288); g.lineTo(x + 26, 288); g.lineTo(x + k + 120, 1070); g.lineTo(x + k - 120, 1070); g.fill(); } g.restore(); }
    const o = { X0, Y0, B, DW, DH, O, YER, t }; duvar(g, d, o);
    if (T.tas) { P.kutu(g, 234, 1024, 360, 40, 12, "#c9c2dc"); P.kutu(g, 214, 994, 400, 38, 14, "#e7e2f2"); g.fillStyle = "#c9c2dc"; for (const x of [300, 414, 528]) { g.beginPath(); for (let k = 0; k < 8; k++) g.lineTo(x + Math.cos(k * Math.PI / 4) * 26, 1013 + Math.sin(k * Math.PI / 4) * 8); g.fill(); } } // göbektaşı
    // Kurna
    for (const kx of T.kurna) { g.save(); g.translate(kx - 414, 0); P.kutu(g, 398, 962, 32, 34, 9, "#ffc531", 8); P.kutu(g, 330, 1002, 168, 58, 22, "#e7e2f2"); if (L > .5) { g.fillStyle = INK; g.fillRect(406, 994, 16, 18); g.fillStyle = "#7ff3e4"; g.fillRect(410, 994, 8, 18); }
    g.fillStyle = L > .5 ? "#7ff3e4" : "#4c4866"; A.rr(g, 346, 1010, 136, 14, 7); g.fill(); g.restore(); }
    ucan(g, d, o);
  }
  root.Hamam = { W, H, yerler, ciz, dugum, duvar, ucan };
})(globalThis);
