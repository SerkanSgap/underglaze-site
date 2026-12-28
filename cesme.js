// Çeşme: yıkık başlar, oyuncunun çinileriyle onarılır. Yalnız çizim; kurallar core.js'te. 828x1120 birim.
(function (root) {
  "use strict";
  const A = root.Art, INK = A.INK, W = 828, H = 1120, TAS = "#f8ead0", KIR = "#cfa877";
  // Çini yerleri: niş üst sırası, niş alt sırası, sol sütun, sağ sütun. [x, y, boy, bölüm]
  const YER = [[259, 440, 150, 0], [419, 440, 150, 0], [259, 600, 150, 1], [419, 600, 150, 1], [38, 400, 128, 2], [38, 540, 128, 2], [38, 680, 128, 2], [662, 400, 128, 3], [662, 540, 128, 3], [662, 680, 128, 3]];
  const UST = [[126, 100, 150], [316, 80, 196], [552, 100, 150]]; // sağlam, misafir, sağlam
  const LEKE = [[[300, 415, 60, 22], [560, 520, 34, 50], [250, 480, 26, 44]], [[250, 700, 30, 60], [580, 760, 44, 30], [470, 765, 60, 18]], [[102, 372, 62, 22], [70, 840, 48, 40], [184, 600, 16, 70]], [[726, 372, 58, 24], [760, 850, 40, 46], [646, 640, 14, 70]]];
  const clamp = v => Math.max(0, Math.min(1, v));
  function kemer(g) { g.beginPath(); g.moveTo(204, 940); g.lineTo(204, 500); g.bezierCurveTo(204, 400, 330, 372, 414, 306); g.bezierCurveTo(498, 372, 624, 400, 624, 500); g.lineTo(624, 940); }
  function kutu(g, x, y, w, h, r, c, k = 10) { A.rr(g, x, y, w, h, r); g.fillStyle = c; g.fill(); g.strokeStyle = INK; g.lineWidth = k; g.stroke(); }
  function cini(g, x, y, b, pic, z = 1) {
    g.save(); g.translate(x + b / 2, y + b / 2); g.scale(z, z); g.translate(-b / 2, -b / 2); g.fillStyle = INK; A.rr(g, -8, -8, b + 16, b + 20, 18); g.fill(); g.fillStyle = "#c9562f"; A.rr(g, 0, 2, b, b + 3, 12); g.fill();
    A.rr(g, 0, 0, b, b, 12); g.clip(); g.imageSmoothingQuality = "high"; g.drawImage(pic, 0, 0, b, b); g.restore();
  }
  function bosluk(g, x, y, b, n) { // çinisi düşmüş yer
    const r = root.Core.rng(n * 97 + 5); g.fillStyle = INK; A.rr(g, x - 8, y - 8, b + 16, b + 16, 18); g.fill(); g.fillStyle = "#a9683f"; A.rr(g, x, y, b, b, 12); g.fill(); g.fillStyle = "#8a4f2c"; A.rr(g, x, y, b, 15, 10); g.fill();
    g.strokeStyle = "#8a4f2c"; g.lineWidth = 7; g.lineCap = "round"; for (let k = 0; k < 3; k++) { const X = x + b * (.22 + r() * .56), Y = y + b * (.3 + r() * .5); g.beginPath(); g.moveTo(X, Y); g.lineTo(X + 16 + r() * 14, Y + 10); g.lineTo(X + 12, Y + 30); g.stroke(); }
  }
  function tahta(g, x, y, b) { // kapalı bölüm: çapraz iki tahta
    for (const s of [-1, 1]) { g.save(); g.translate(x + b / 2, y + b / 2); g.rotate(s * .62); kutu(g, -b * .62, -15, b * 1.24, 30, 8, "#e0a95c", 8); g.fillStyle = INK; for (const q of [-1, 1]) { g.beginPath(); g.arc(q * b * .5, 0, 5, 0, 7); g.fill(); } g.restore(); }
  }
  function iskele(g, l, up) { // kurulan iskele, bölümün arkasında yükselir
    const x0 = Math.min(...l.map(s => s[0])) - 24, x1 = Math.max(...l.map(s => s[0] + s[2])) + 24, y1 = Math.max(...l.map(s => s[1] + s[2])) + 26, y0 = y1 - (y1 - Math.min(...l.map(s => s[1])) + 34) * up;
    for (const x of [x0, x1]) kutu(g, x - 9, y0, 18, y1 - y0, 7, "#ffc531", 7); kutu(g, x0 - 16, y1 - 10, x1 - x0 + 32, 24, 8, "#e0a95c", 7);
  }
  /* d: { cini:[resim|null x10], saglam:[2 resim], misafir, n: dolu yer, acik: açılan bölüm, su: 0-4, kur: 0-1, uc: {k,t}|null, now, calm } */
  function ciz(g, d) {
    const t = d.calm ? 0 : d.now / 1000, bol = d.n < 10 ? YER[d.n][3] : 4; g.lineJoin = "round";
    kutu(g, 14, 1062, 800, 50, 16, "#c9c2dc"); kutu(g, 24, 70, 780, 1000, 14, TAS);
    // Saçak
    g.beginPath(); g.moveTo(52, 8); g.lineTo(776, 8); g.lineTo(822, 62); g.lineTo(6, 62); g.closePath(); g.fillStyle = "#ee6a4d"; g.fill(); g.strokeStyle = INK; g.lineWidth = 10; g.stroke();
    g.lineWidth = 7; for (let k = 1; k < 12; k++) { g.beginPath(); g.moveTo(52 + k * 60.3, 8); g.lineTo(6 + k * 68, 62); g.stroke(); }
    // Kemer: iki renk taş, içi koyu niş
    g.lineCap = "butt"; kemer(g); g.strokeStyle = INK; g.lineWidth = 66; g.stroke(); g.strokeStyle = "#fff6e2"; g.lineWidth = 48; g.stroke(); g.setLineDash([44, 44]); g.strokeStyle = "#ee6a4d"; g.lineWidth = 48; g.stroke(); g.setLineDash([]);
    kemer(g); g.closePath(); g.fillStyle = "#0e6f78"; g.fill(); g.strokeStyle = INK; g.lineWidth = 10; g.stroke();
    // Kir ve sıva çatlağı: bölüm onarıldıkça silinir
    LEKE.forEach((l, b) => { const a = 1 - clamp(d.su - b); if (a <= 0) return; g.globalAlpha = a; for (const [x, y, rx, ry] of l) { g.fillStyle = b < 2 ? "#0a565e" : KIR; g.beginPath(); g.ellipse(x, y, rx, ry, .2, 0, 7); g.ellipse(x + rx * .7, y + ry * .6, rx * .5, ry * .5, 0, 0, 7); g.fill(); } g.globalAlpha = 1; });
    { const a = 1 - clamp(d.su - 3); if (a > 0) { g.globalAlpha = a; g.strokeStyle = INK; g.lineWidth = 7; g.lineCap = "round"; for (const p of [[[60, 96], [92, 150], [78, 190], [112, 240], [104, 300]], [[770, 110], [738, 168], [752, 214], [716, 262]], [[60, 900], [100, 940], [92, 990], [140, 1040]]]) { g.beginPath(); p.forEach(v => g.lineTo(...v)); g.stroke(); } g.globalAlpha = 1; } }
    // Üst sıra: iki sağlam çini, ortada misafirin yeri
    cini(g, ...UST[0], d.saglam[0]); cini(g, ...UST[2], d.saglam[1]);
    { const [x, y, b] = UST[1]; A.rr(g, x - 17, y - 17, b + 34, b + 36, 26); g.fillStyle = INK; g.fill(); A.rr(g, x - 9, y - 9, b + 18, b + 18, 20); g.fillStyle = "#ffc531"; g.fill();
      if (d.misafir && !(d.uc && d.uc.k === YER.length && d.uc.t < 1)) cini(g, x + 5, y + 5, b - 10, d.misafir); else { A.rr(g, x + 5, y + 5, b - 10, b - 10, 12); g.fillStyle = "#fff6e2"; g.fill(); g.save(); g.translate(x + b / 2, y + b / 2); g.scale(b / 150, b / 150); g.translate(-x - 75, -y - 75); kutu(g, x + 38, y + 64, 74, 52, 8, "#ee6a4d", 8); kutu(g, x + 30, y + 46, 90, 26, 8, "#ee6a4d", 8); g.fillStyle = "#ffc531"; g.fillRect(x + 68, y + 50, 14, 62); g.lineWidth = 8; g.beginPath(); g.ellipse(x + 60, y + 34, 15, 10, .5, 0, 7); g.ellipse(x + 90, y + 34, 15, 10, -.5, 0, 7); g.stroke(); g.restore(); } }
    if (d.yazi) { kutu(g, 322, 280, 184, 48, 12, "#ee6a4d", 8); g.fillStyle = INK; g.font = "900 34px " + d.yazi; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(root.Dil ? root.Dil.L("DOSTTAN") : "DOSTTAN", 414, 306, 164); }
    // Çini yerleri
    if (bol < 4 && d.acik >= bol && d.kur > 0) iskele(g, YER.filter(s => s[3] === bol), d.kur);
    YER.forEach(([x, y, b, r], k) => {
      const gelen = d.uc && d.uc.k === k && d.uc.t < 1;
      if (k < d.n && !gelen) return cini(g, x, y, b, d.cini[k] || d.saglam[k % 2]); if (gelen && d.uc.eski) return cini(g, x, y, b, d.uc.eski);
      bosluk(g, x, y, b, k); if (r > d.acik) tahta(g, x, y, b);
      else if (k === d.n && !d.uc) { g.strokeStyle = "#ffc531"; g.lineWidth = 10; g.setLineDash([24, 16]); g.lineDashOffset = -t * 30; A.rr(g, x + 10, y + 10, b - 20, b - 20, 12); g.stroke(); g.setLineDash([]); g.lineDashOffset = 0; }
    });
    if (d.sec >= 0) { const [x, y, b] = YER[d.sec]; for (const [c, w] of [[INK, 34], ["#ffc531", 18]]) { g.strokeStyle = c; g.lineWidth = w; A.rr(g, x - 6, y - 6, b + 12, b + 14, 18); g.stroke(); } }
    // Tekne, lüle ve su
    const su = d.su, en = su <= 0 ? 0 : 8 + su * 12, yuz = 948 - su * 5; kutu(g, 158, 926, 512, 138, 26, "#c9c2dc"); A.rr(g, 184, 936, 460, 40, 16); g.fillStyle = "#4c4866"; g.fill();
    if (su > .05) {
      g.save(); A.rr(g, 184, 936, 460, 40, 16); g.clip(); g.fillStyle = "#7ff3e4"; g.fillRect(184, yuz, 460, 60); g.strokeStyle = "#fff"; g.lineWidth = 6; for (let k = 0; k < 2; k++) { const q = (t * .7 + k * .5) % 1; g.globalAlpha = 1 - q; g.beginPath(); g.ellipse(414, yuz + 16, 40 + q * 190, 6 + q * 12, 0, 0, 7); g.stroke(); } g.restore();
      const sal = Math.sin(t * 9) * 2; g.fillStyle = INK; A.rr(g, 414 - en / 2 - 7, 836, en + 14, yuz + 14 - 836, 9); g.fill(); g.fillStyle = "#7ff3e4"; A.rr(g, 414 - en / 2 + sal * .3, 836, en, yuz + 16 - 836, 8); g.fill();
      g.strokeStyle = "#fff"; g.lineWidth = Math.max(4, en * .16); g.lineCap = "round"; g.save(); A.rr(g, 414 - en / 2, 840, en, yuz - 836, 6); g.clip(); g.setLineDash([26, 34]); g.lineDashOffset = -t * 220; for (const q of su > 1.5 ? [-.24, .2] : [0]) { g.beginPath(); g.moveTo(414 + q * en, 830); g.lineTo(414 + q * en, yuz + 10); g.stroke(); } g.setLineDash([]); g.lineDashOffset = 0; g.restore();
    }
    const tas = clamp(su - 3); if (tas > 0) { // dolunca tekne taşar
      for (const x of [214, 586]) { const h = 128 * tas; g.fillStyle = INK; A.rr(g, x - 7, 958, 42, h + 7, 10); g.fill(); g.fillStyle = "#7ff3e4"; A.rr(g, x, 952, 28, h + 6, 8); g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 6; g.setLineDash([20, 30]); g.lineDashOffset = -t * 160 - x; g.beginPath(); g.moveTo(x + 14, 962); g.lineTo(x + 14, 950 + h); g.stroke(); g.setLineDash([]); g.lineDashOffset = 0; }
      g.globalAlpha = tas; kutu(g, 120, 1072, 588, 24, 12, "#7ff3e4", 8); g.globalAlpha = 1;
    }
    g.fillStyle = INK; g.beginPath(); g.arc(414, 806, 41, 0, 7); g.fill(); g.fillStyle = "#ffc531"; g.beginPath(); g.arc(414, 802, 32, 0, 7); g.fill(); kutu(g, 398, 804, 32, 38, 9, "#ffc531", 8);
    if (su < .05) { g.strokeStyle = "#35935c"; g.lineWidth = 9; g.lineCap = "round"; for (const [x, s] of [[210, -1], [234, 1], [600, 1]]) { g.beginPath(); g.moveTo(x, 930); g.quadraticCurveTo(x, 900, x + s * 24, 880); g.stroke(); } }
    if (tas >= 1) for (const [x, y, s] of [[60, 330, 0], [770, 320, 1.1], [414, 270, 2.2], [640, 890, .6], [186, 880, 1.7]]) { const z = d.calm ? 16 : Math.max(0, Math.sin(t * 2 + s)) * 24; g.fillStyle = "#fff"; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); for (let k = 0; k < 8; k++) { const q = k % 2 ? z * .34 : z, a = k * Math.PI / 4; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); if (z > 4) { g.stroke(); g.fill(); } }
    // Uçan çini yerine oturur
    if (d.uc && d.uc.t < 1) { const [x, y, b] = YER[d.uc.k] || UST[1], e = d.uc.t ** 2 * (3 - 2 * d.uc.t); cini(g, 414 - b / 2 + (x - 414 + b / 2) * e, 760 + (y - 760) * e, b, d.uc.pic, 3.2 - 2.2 * e); }
    else if (d.uc && d.uc.t < 2) { const [x, y, b] = YER[d.uc.k] || UST[1], q = d.uc.t - 1; g.globalAlpha = 1 - q; g.strokeStyle = "#ffc531"; g.lineWidth = 14; A.rr(g, x - 10 - q * 40, y - 10 - q * 40, b + 20 + q * 80, b + 20 + q * 80, 26); g.stroke(); g.globalAlpha = 1; }
  }
  root.Cesme = { W, H, YER, UST, ciz, parca: { kutu, tahta, iskele } };
})(globalThis);
