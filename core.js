// Underglaze oyun kuralları. Ekrandan bağımsızdır; tarayıcıda da Node'da da çalışır.
(function (root) {
  "use strict";
  const N = 1, E = 2, S = 4, W = 8;
  const DIRS = [[N, 0, -1, S], [E, 1, 0, W], [S, 0, 1, N], [W, -1, 0, E]];
  const BASE = 10, CRACKS = 3, MARKS = 3, IZNIK_CRACKS = 4, IZNIK_BASE = 14;
  const ELBOW = [N | E, E | S, S | W, W | N];

  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const at = (x, y) => (x < 0 || y < 0 || x > 3 || y > 3 ? -1 : y * 4 + x);
  const mirror = i => (i & ~3) + 3 - (i & 3);
  const flipX = c => (c & (N | S)) | (c & E ? W : 0) | (c & W ? E : 0);
  // Çeyrek tur: çinideki yer ve dalların yönü saat yönünde döner.
  const turn = i => at(3 - (i >> 2), i & 3), turnC = c => ((c << 1) | (c >> 3)) & 15;
  const flipY = c => (c & (E | W)) | (c & N ? S : 0) | (c & S ? N : 0);
  function around(i) {
    const x = i & 3, y = i >> 2, out = [];
    for (const [d, dx, dy, back] of DIRS) { const j = at(x + dx, y + dy); if (j >= 0) out.push([j, d, back]); }
    return out;
  }
  function placeCracks(r, n = CRACKS) {
    const s = new Set();
    while (s.size < n) s.add(Math.floor(r() * 16));
    return s;
  }

  // Kütahya: sol yarı üretilir, sağ yarı onun aynasıdır.
  function makeTile(seed, cracks, novelty = 0) {
    const r = rng(seed), left = [0, 1, 4, 5, 8, 9, 12, 13];
    for (;;) {
      const empty = new Set();
      while (empty.size < 2) empty.add(left[Math.floor(r() * 8)]);
      const live = left.filter(i => !empty.has(i));
      const c = Array(16).fill(0), seen = new Set([live[0]]), stack = [live[0]];
      while (stack.length) {
        const i = stack[stack.length - 1];
        const next = around(i).filter(([j]) => live.includes(j) && !seen.has(j));
        if (!next.length) { stack.pop(); continue; }
        const [j, d, back] = next[Math.floor(r() * next.length)];
        c[i] |= d; c[j] |= back; seen.add(j); stack.push(j);
      }
      if (seen.size !== 6) continue;
      for (const i of live) for (const [j, d, back] of around(i))
        if (j > i && live.includes(j) && !(c[i] & d) && r() < 0.2) { c[i] |= d; c[j] |= back; }
      const axis = live.filter(i => (i & 3) === 1), must = axis[Math.floor(r() * axis.length)];
      for (const i of axis) if (i === must || r() < 0.45) c[i] |= E;
      const cells = Array(16);
      for (const i of left) {
        const m = empty.has(i) ? -1 : Math.floor(r() * 3);
        cells[i] = { m, c: c[i] };
        cells[mirror(i)] = { m, c: flipX(c[i]) };
      }
      // Motif numarası: 0-2 baştan bilinenler, 3-5 aynı renklerin kazıda bulunan çeşitleri.
      const v = rng(seed ^ 0x5bd1e995), fresh = [0, 1, 2].map(() => v() < novelty);
      for (const c of cells) if (c.m >= 0 && fresh[c.m]) c.m += 3;
      return { kind: "kutahya", seed, cells, cracks: placeCracks(r, cracks) };
    }
  }

  // İznik: bir çeyrek üretilir, iki yöne aynalanır. Üç motif bütün çiniyi ele verir, buna karşılık çatlak çoktur.
  function makeIznik(seed, cracks = IZNIK_CRACKS, novelty = 0) {
    const r = rng(seed ^ 0x2f6e2b1), gone = Math.floor(r() * 4), c = [0, 0, 0, 0], live = [0, 1, 2, 3].filter(k => k !== gone);
    for (const [a, b, d, back] of [[0, 1, E, W], [2, 3, E, W], [0, 2, S, N], [1, 3, S, N]]) if (a !== gone && b !== gone) { c[a] |= d; c[b] |= back; }
    for (const [d, side] of [[E, [1, 3]], [S, [2, 3]]]) { const ok = side.filter(k => k !== gone), must = ok[Math.floor(r() * ok.length)]; for (const k of ok) if (k === must || r() < 0.45) c[k] |= d; }
    const m = [0, 1, 2, 3].map(k => (live.includes(k) ? Math.floor(r() * 3) : -1)), v = rng(seed ^ 0x5bd1e995), fresh = [0, 1, 2].map(() => v() < novelty);
    const cells = Array(16);
    for (let k = 0; k < 4; k++) {
      const x = k & 1, y = k >> 1, q = m[k] >= 0 && fresh[m[k]] ? m[k] + 3 : m[k];
      cells[at(x, y)] = { m: q, c: c[k] }; cells[at(3 - x, y)] = { m: q, c: flipX(c[k]) };
      cells[at(x, 3 - y)] = { m: q, c: flipY(c[k]) }; cells[at(3 - x, 3 - y)] = { m: q, c: flipX(flipY(c[k])) };
    }
    return { kind: "iznik", base: IZNIK_BASE, seed, cells, cracks: placeCracks(r, cracks) };
  }
  /* Selçuklu yıldızı: ayna yok. Sol üst çeyrek üretilir, çeyrek tur dönerek dört kez tekrar eder; motif de onunla döner.
     Motifler 6-8: tavus, balık, çift başlı kartal. Renkleri öteki motifler gibi numaranın üçe kalanıdır. */
  function makeYildiz(seed, cracks = IZNIK_CRACKS) {
    const r = rng(seed ^ 0x3c79ac5), yon = Math.floor(r() * 4), Q = [0, 1, 4, 5], gone = Q[Math.floor(r() * 4)], c = { 0: 0, 1: 0, 4: 0, 5: 0 }, cells = Array(16);
    for (const [a, b, d, back] of [[0, 1, E, W], [4, 5, E, W], [0, 4, S, N], [1, 5, S, N]]) if (a !== gone && b !== gone) { c[a] |= d; c[b] |= back; }
    // Çeyrekler ya dış halkadan ya göbekten birleşir; ikisi birden de olabilir.
    const dis = gone !== 1 && gone !== 4, ic = gone !== 5, q = r(); if (dis && (!ic || q < .7)) { c[1] |= E; c[4] |= S; } if (ic && (!dis || q > .45)) c[5] |= E | S;
    for (const i of Q) { const m = i === gone ? -1 : 6 + Math.floor(r() * 3); let j = i, k = c[i]; for (let n = 0; n < 4; n++) { cells[j] = { m, c: k, d: yon + n & 3 }; j = turn(j); k = turnC(k); } }
    return { kind: "yildiz", base: IZNIK_BASE, seed, cells, cracks: placeCracks(r, cracks) };
  }
  /* Kazı yerleri: her biri yeni bir şey getirir. cat: çatlak, is: isli bölme oranı, kat: değer katı, hedef: sonraki yeri açan sağlam çini. */
  const KAZI = [
    { ad: "Bahçe", cat: 2, is: 0, kat: .3, hedef: 4 },
    { ad: "Kuyu", cat: 4, is: 0, kat: .5, hedef: 6, altin: true },
    { ad: "Külhan", cat: 4, is: .35, kat: 1.1, hedef: 8, altin: true },
    { ad: "Göl", cat: 4, is: .35, kat: 1.25, hedef: 8, altin: true, yildiz: true },
    { ad: "Han", cat: 4, is: .5, kat: 1.7, hedef: 9, altin: true, iznik: true },
    { ad: "Saray", cat: 5, is: .55, kat: 3.5, hedef: 10, altin: true, iznik: true },
  ], SARAY = 5, SAYILIR = 4; // bu zincirden kısa çini yere sayılmaz, yoksa tek bölme açıp geçilir
  /* Seçme çini tek özellik, Usta işi bir sır ile bir yara taşır. Sır kazandırır; yara zorlaştırır ve değeri katlar. yer: açıldığı kazı yeri, kat: yaranın değer katı.
     Her özellik, zorluğunun karşılığını verdiği yerde açılır. Ölçüm: test/nadir_sim.mjs */
  const OZ = {
    yaldiz: { yer: 1 }, ikiz: { yer: 1 }, boya: { yer: 2 }, dolu: { yer: 4, agir: .5 },
    catlak: { yer: 1, kat: 1.75 }, dal: { yer: 1, kat: 1.5 }, is: { yer: 2, kat: 1.75 }, ayna: { yer: 3, kat: 1.25, saray: 1.5 }, az: { yer: 4, kat: 2.5 },
  }, OZ_ORAN = [0, .18, .18, .18, .18, .2], OZ_GARANTI = 7, USTA_ORAN = [0, 0, .05, .06, .07, .08], USTA_GARANTI = 15,
    KILAVUZ = { ucret: [0, 0, 300, 400, 500, 800], boy: 5, usta: [3, 1] }, // kılavuz: beş çinilik gezi; kalan 3 ve 1 iken, yani üçüncü ve beşinci çini Usta işidir
    AZ = 7, OZ_IS = .15, ALTIN = .4, IKIZ = .1;
  const ozVar = (t, q) => !!t.oz && t.oz.includes(q), ozKat = t => (t.oz || []).reduce((n, q) => n * ((t.yer === SARAY && OZ[q].saray) || OZ[q].kat || 1), 1);
  // Kırılgan çinide kazı hakkı bitti mi?
  const kaziHak = t => (ozVar(t, "az") ? AZ : t.tek === 5 ? TEK.kazi : 0), kaziBitti = (t, s) => !!kaziHak(t) && dugCount(s) >= kaziHak(t);
  const altinlar = t => t.golds || (t.gold === undefined ? [] : [t.gold]);
  // Sıradaki çininin özelliği. u: Usta işi gelmeyen çini sayısı, zorla: bu çini Usta işi olsun. kuru: üst üste gelen sade çini, gor: görülmüş özellikler. İlk Seçme hep yaldızlıdır.
  // nad: Defter'deki buluntular; eksik olan EKSIK kat sık gelir ("+" yaralı çinideki sır). nad verilmezse görülmemiş özellik iki kat sık gelir. yara: kılavuza istenen yara.
  const EKSIK = 3;
  function ozSec(k, seed, kuru, gor, u = 0, zorla = false, { yara = "", nad = null } = {}) {
    if (!OZ_ORAN[k]) return []; if (!zorla && !Object.keys(gor).length) return kuru ? ["yaldiz"] : [];
    const r = rng(seed ^ 0x6a09e667), z = r(), p = USTA_ORAN[k], agir = ek => q => (nad ? (nad[q + ek] ? 1 : EKSIK) : gor[q] ? 1 : 2);
    if (p && (zorla || u >= USTA_GARANTI || z < p)) { const s = ozCek(q => !OZ[q].kat, k, r, agir("+")), y = ozCek(q => OZ[q].kat, k, r, agir("")); return [s, yara && OZ[yara].kat && OZ[yara].yer <= k ? yara : y]; }
    return z >= p + OZ_ORAN[k] && kuru < OZ_GARANTI ? [] : [ozCek(() => true, k, r, agir(""))];
  }
  function ozCek(uygun, k, r, agir) {
    const l = Object.keys(OZ).filter(q => OZ[q].yer <= k && uygun(q)), w = l.map(q => (OZ[q].agir || 1) * agir(q)); let x = r() * w.reduce((a, b) => a + b, 0);
    return l.find((_, i) => (x -= w[i]) < 0) || l[0];
  }
  // Kurallı çatlak kümeleri: "dal" n bitişik bölme, "ayna" n/2 eş çift (yıldızda eş, tam karşıdaki bölmedir).
  const KUMELER = {};
  function kumeler([tur, n, yildiz]) {
    return KUMELER[tur + n + yildiz] ||= (() => {
      let u = new Set([0]); if (tur === "ayna") { const c = [...Array(16).keys()].filter(i => i < (yildiz ? 15 - i : mirror(i))).map(i => 1 << i | 1 << (yildiz ? 15 - i : mirror(i))); for (let k = 0; k < n / 2; k++) { const l = new Set(); for (const m of u) for (const p of c) if (!(m & p)) l.add(m | p); u = l; } }
      else { const kom = [...Array(16).keys()].map(i => around(i).reduce((m, [j]) => m | 1 << j, 0)); for (let k = 0; k < n; k++) { const l = new Set(); for (const m of u) for (let j = 0; j < 16; j++) if (!(m >> j & 1) && (!m || kom[j] & m)) l.add(m | 1 << j); u = l; } }
      return [...u].sort((a, b) => a - b);
    })();
  }
  function yerCini(k, seed, novelty = 0, oz = []) {
    const y = KAZI[k], cat = y.cat + (oz.includes("catlak") ? 1 : 0), t = y.yildiz ? makeYildiz(seed, cat) : y.iznik ? makeIznik(seed, cat, novelty) : makeTile(seed, cat, novelty), r = rng(seed ^ 0x51ed270b), all = [...Array(16).keys()], is = y.is + (oz.includes("is") ? OZ_IS : 0);
    t.yer = k; t.base = BASE * y.kat; t.isli = new Set(all.filter(() => r() < is)); const l = all.filter(i => t.cells[i].m >= 0);
    if (y.altin) t.gold = l[Math.floor(r() * l.length)];
    if (!oz.length) return t; t.oz = oz;
    if (oz.includes("yaldiz")) { const s = new Set([t.gold]); while (s.size < 3) s.add(l[Math.floor(r() * l.length)]); t.golds = [...s]; delete t.gold; }
    if (oz.includes("dal")) t.kume = ["dal", cat, false]; if (oz.includes("ayna")) t.kume = ["ayna", cat + cat % 2, !!y.yildiz];
    if (t.kume) t.cracks = dalSec(kumeler(t.kume), rng(seed + 9));
    if (oz.includes("dolu")) { // boş bölmeler de çiçek açar ve her yana dal verir: zincir 16'ya çıkar
      const bos = t.bos = all.filter(i => t.cells[i].m < 0), m = Math.floor(r() * 3); for (const i of bos) t.cells[i] = { ...t.cells[i], m, c: 0 };
      for (const i of bos) for (const [j, d, b] of around(i)) { t.cells[i].c |= d; t.cells[j].c |= b; }
    }
    return t;
  }
  /* Eşsiz çiniler: Bahçe dışında her yerin bir tane, kendi kuralıyla. Satılmaz, Defter'e girer. iz: o yerde biriken iz dolunca gelir. Ölçüm: test/nadir_sim.mjs essiz
     1 Ters Ayna: karşı bölmede hep öteki motif. 2 Bursa Yeşili: bütün motifler altın, yalnız kazılan sayılır. 3 Lüster Yıldız: desen başta bir kez görünür.
     4 Mercan Karanfil: kırmızılar çamurun altından kabarık durur, yedisi istenir. 5 Sultan Kartalı: tek resim, damga yok, 11 kazı hakkı var. */
  const TEK = { iz: [0, 6, 7, 8, 9, 10], sans: .003, hedef: [0, 7, 8, 7, 7, 10], kazi: 11 };
  function tekCini(k, seed) {
    const y = KAZI[k], r = rng(seed ^ 0x2545f491), all = [...Array(16).keys()]; let t;
    if (k === 1) { t = makeTile(seed, y.cat); const a = Math.floor(r() * 3), b = (a + 1 + Math.floor(r() * 2)) % 3; for (const i of all) if ((i & 3) < 2 && t.cells[i].m >= 0) { const q = r() < .5; t.cells[i].m = q ? a : b; t.cells[mirror(i)].m = q ? b : a; } t.zemin = 3; }
    if (k === 2) { t = makeTile(seed, y.cat); t.golds = all.filter(i => t.cells[i].m >= 0); t.cracks = new Set(); while (t.cracks.size < y.cat) t.cracks.add(t.golds[Math.floor(r() * t.golds.length)]); t.zemin = 4; }
    if (k === 3) { t = makeYildiz(seed, y.cat); t.zemin = 1; }
    if (k === 4) { // iki dörtlü kırmızı, biri değil; çatlağın ikisi kırmızılarda
      t = makeIznik(seed, 0); const l = [0, 1, 4, 5].filter(i => t.cells[i].m >= 0), baska = l[Math.floor(r() * l.length)], m = Math.floor(r() * 2);
      for (const i of l) for (const j of [i, ...partners(t, i)]) t.cells[j].m = i === baska ? m : 2;
      const cek = (a, n) => { const s = new Set(); while (s.size < n) s.add(a[Math.floor(r() * a.length)]); return [...s]; }, kir = all.filter(i => t.cells[i].m === 2); t.cracks = new Set([...cek(kir, 2), ...cek(all.filter(i => !kir.includes(i)), 2)]);
    }
    if (k === 5) t = { kind: "iznik", seed, cells: all.map(i => ({ m: 8, c: around(i).reduce((n, [, d]) => n | d, 0) })), cracks: placeCracks(rng(seed), 6) };
    t.yer = k; t.tek = k; t.base = BASE * y.kat; t.isli = new Set(all.filter(() => r() < y.is)); return t;
  }
  // Hedef: kaçı tamam? Damgaların doğruluğu bitmeden söylenmez (included yalnız biten çinide damgayı sayar).
  function tekDurum(t, s) {
    const l = included(t, s), k = t.tek, n = k === 2 ? l.filter(i => s.open[i]).length : k === 4 ? l.filter(i => t.cells[i].m === 2).length : k === 5 ? l.length : longest(t, s).length;
    return { n: Math.min(n, TEK.hedef[k]), need: TEK.hedef[k] };
  }
  const tekTamam = (t, s) => { const q = tekDurum(t, s); return !broke(t, s) && q.n >= q.need; };
  // Sıradaki çini eşsiz mi? durum: 0 yok, 1 kenetli, 2 sağlam. Göl'ünki ilk kez iz istemez: Göl'ün son çinisidir, Göl'ü geçmiş oyuncuya hemen gelir.
  const tekMi = (k, seed, iz, durum, golSonu) => !!TEK.iz[k] && durum < 2 && (iz >= TEK.iz[k] || (!durum && (k === 3 && golSonu || rng(seed ^ 0x1b873593)() < TEK.sans)));
  /* Usta kazıları: Saray bitince açılır. Her basamakta iki yara birlikte gelir ve sağlam çini belli uzunlukta zincir ister. 12 basamaktan sonra aynı sıra döner. Ölçüm: test/nadir_sim.mjs kazi */
  const UKAZ = { kat: 2, l: [ // kazı yeri, iki yara, istenen zincir
    [3, "dal", "is", 7], [2, "catlak", "is", 6], [5, "dal", "is", 7], [3, "ayna", "is", 7], [5, "ayna", "catlak", 8], [2, "dal", "catlak", 8],
    [3, "az", "catlak", 7], [5, "catlak", "is", 8], [3, "az", "is", 7], [5, "dal", "catlak", 9], [3, "ayna", "catlak", 10], [5, "az", "dal", 7]] };
  const ukaz = n => UKAZ.l[n % UKAZ.l.length], ukazOdul = n => 200 + 50 * Math.min(n, 12);
  function ukazCini(n, seed) { const [y, a, b, need] = ukaz(n), t = yerCini(y, seed, .35, [a, b]); t.base = BASE * UKAZ.kat; t.ukaz = { n, need }; return t; }
  /* Müzenin panosu: 3x4 parça, her biri ayrı kazı. Parça, 16 bölmenin en az `esik` kadarı belli olunca çıkar (açılan ya da eşinden damgalanan). Ölçüm: test/pano.mjs
     ucret: her panonun kazı ücreti; sonraki pano, öncekinin 12 parçası takılınca açılır. Orta sütun kendi içinde aynalıdır; kenar parçanın eşi panonun karşı yanındaki parçadır. Çatlak ve is Saray'daki gibidir, altın ve yıkanmış bölme yoktur.
     kural: "dal" panosunda çatlakların hepsi birbirine değer, tek bir dal gibi. "ayna" panosunda çatlaklar sol-sağ çift çifttir.
     Ayna'da sağlam bölme 10'dur; damgaların hepsi sağlamlara giderse tek çatlakla en çok 11 bölme belli olur. 12 istense parça kırılmadan çıkmazdı, eşik bu yüzden 11. Ölçüm: test/pano_kural.mjs, test/dal.mjs */
  const PANO = { en: 3, boy: 4, ucret: [1000, 1500, 2500], kural: ["", "dal", "ayna"], esik: 12, KURAL: { dal: { cat: 5, esik: 12 }, ayna: { cat: 6, esik: 11, seri: { bas: 2, adim: .1, kat: 4, iade: 100 } } }, es: k => (k % 3 === 1 ? k : k + 2 - 2 * (k % 3)) };
  let DAL; // 5 bitişik bölmeden oluşan bütün kümeler (bit maskesi); her biri eşit olasılıkla gelir
  const dallar = () => DAL ||= (() => {
    const kom = [...Array(16).keys()].map(i => around(i).reduce((m, [j]) => m | 1 << j, 0)); let u = kom.map((_, i) => 1 << i);
    for (let k = 1; k < KAZI[SARAY].cat; k++) { const l = new Set(); for (const m of u) for (let i = 0; i < 16; i++) if (m >> i & 1) for (let j = 0; j < 16; j++) if (kom[i] >> j & 1 && !(m >> j & 1)) l.add(m | 1 << j); u = [...l]; }
    return u.sort((a, b) => a - b);
  })();
  let AYNA; // 3 aynalı çiftten oluşan bütün kümeler
  const aynalar = () => AYNA ||= (() => { const c = [0, 1, 4, 5, 8, 9, 12, 13].map(i => 1 << i | 1 << mirror(i)), l = []; for (let a = 0; a < 8; a++) for (let b = a + 1; b < 8; b++) for (let d = b + 1; d < 8; d++) l.push(c[a] | c[b] | c[d]); return l; })();
  const KUME = { dal: dallar, ayna: aynalar };
  const dalSec = (l, r) => { const m = l[Math.floor(r() * l.length)]; return new Set([...Array(16).keys()].filter(i => m >> i & 1)); };
  // Seri: panoda üst üste sağlam çıkan parça. `bas` parçadan sonra her sağlam parça isi bir kademe artırır, kademe başına `iade` akçe döner; kırılınca başa döner. Ölçüm: test/pano_kural.mjs seri
  const seriKural = no => (PANO.KURAL[PANO.kural[no]] || {}).seri, kademe = (no, seri) => { const q = seriKural(no); return q ? Math.min(q.kat, Math.max(0, seri - q.bas)) : 0; }, seriIade = (no, seri) => { const n = kademe(no, seri); return n && n * seriKural(no).iade; };
  function panoCini(k, seed, no = 0, seri = 0) { const y = KAZI[SARAY], r = rng(seed ^ 0x51ed270b), kural = PANO.kural[no] || "", kd = kademe(no, seri), is = y.is + (kd && kd * seriKural(no).adim); return { kind: "pano", k, no, kural, iade: seriIade(no, seri), esik: kural ? PANO.KURAL[kural].esik : PANO.esik, seed, cells: Array.from({ length: 16 }, () => ({ m: 0, c: 0 })), cracks: kural ? dalSec(KUME[kural](), rng(seed)) : placeCracks(rng(seed), y.cat), isli: new Set([...Array(16).keys()].filter(() => r() < is)) }; }
  // Açık, sağlam ve issiz bölme yanındaki çatlağı gösterir.
  const gosterir = (t, s, i) => s.open[i] && !t.cracks.has(i) && !(t.isli && t.isli.has(i));
  const gorunen = (t, s) => [...t.cracks].filter(i => !s.open[i] && around(i).some(([j]) => gosterir(t, s, j)));
  // İlk kazı hep sağlamdır: çatlağa denk gelirse çatlak, oyuncunun henüz bilgi almadığı bir bölmeye taşınır.
  function ilkGuvenli(t, s, i) {
    if (dugCount(s) || !t.cracks.has(i)) return;
    if (t.kural || t.kume) { const l = (t.kume ? kumeler(t.kume) : KUME[t.kural]()).filter(m => !(m >> i & 1) && !s.open.some((o, k) => o && m >> k & 1) && Object.keys(s.taps).every(k => !!(m >> k & 1) === !!s.taps[k])); if (l.length) { const d = dalSec(l, rng(t.seed + i)); t.cracks.clear(); for (const k of d) t.cracks.add(k); } return; } // bütün küme taşınır, kural bozulmaz; tokmakla duyulan değişmez
    const l = [...Array(16).keys()].filter(j => j !== i && !s.open[j] && !t.cracks.has(j) && s.taps[j] === undefined), puan = j => (around(j).some(([k]) => gosterir(t, s, k)) ? 2 : 0) + ((t.cells[j].m < 0) === (t.cells[i].m < 0) ? 0 : 1);
    if (!l.length) return; const en = Math.min(...l.map(puan)), iyi = l.filter(j => puan(j) === en); t.cracks.delete(i); t.cracks.add(iyi[Math.floor(rng(t.seed + i)() * iyi.length)]);
  }
  // Bir bölmeyle aynı motifi taşıyan öteki bölmeler
  const partners = (t, i) => (t.kind === "yildiz" ? [turn(i), turn(turn(i)), turn(turn(turn(i)))] : t.kind === "kutahya" ? [mirror(i)] : [mirror(i), 12 - (i & ~3) + (i & 3), 15 - i]);

  /* Siparişler: aynı çiniyi başka gözle okutur. Tutturulursa satışa ek akçe verir. */
  function order(n) {
    const r = rng(n * 7919 + 13), tur = ["renk", "saglam", "az", "boydan"][Math.floor(r() * 4)];
    return { tur, renk: Math.floor(r() * 3), odul: { renk: 90, saglam: 70, az: 110, boydan: 60 }[tur] };
  }
  // Siparişin durumu. Çini bitmeden sorulursa yalnız kazılanı sayar, damgaların doğruluğunu ele vermez.
  function progress(o, t, s) {
    const h = hits(t, s), z = longest(t, s), dug = dugCount(s), need = o.need || { renk: 4, saglam: 7, az: 5, boydan: 4 }[o.tur];
    const n = o.tur === "renk" ? z.filter(i => t.cells[i].m % 3 === o.renk).length : o.tur === "boydan" ? new Set(z.map(i => i & 3)).size : z.length;
    return { n: Math.min(n, need), need, dug, dead: broke(t, s) || (o.tur === "saglam" && h > 0) || (o.tur === "az" && dug > 5) };
  }
  const fulfils = (o, t, s) => { const p = progress(o, t, s); return !p.dead && p.n >= p.need; };

  /* Duvar işi: üretilecek çiniye koşul koyar. Biçim koşulu dalların yönüyle, renk koşulu motiflerle çözülür; ikisi birbirini bozmaz. */
  // Ödül, iyi oynayanın 12 tozdan vazgeçtiği satışı (yaklaşık 310 akçe) ortalamada karşılar.
  const SHAPES = [{ halka: 2, odul: 200 }, { zincir: 6, odul: 200 }, { zincir: 8, odul: 280 }, { zincir: 12, odul: 400 }, { halka: 4, odul: 400 }], PANEL = 4, WASH_MAX = 3;
  const covers = (a, b) => (a.halka && b.halka ? a.halka >= b.halka : !!(a.zincir && b.zincir && a.zincir >= b.zincir));
  function job(n, seed) {
    const r = rng(seed * 31 + n * 7919 + 5), renk = Math.floor(r() * 3), color = r() < .6 ? { renk, adet: 8 } : { renk, adet: 0 };
    if (n === 0) return { renk: { renk: 1 + Math.floor(r() * 2), adet: 8 }, odul: 160 };
    // İlk pano: renk, iki halka, 6'lık zincir, 8'lik zincir. Sonrası karışık, ama önceki çininin çözdüğü biçim arka arkaya gelmez.
    let s = SHAPES[Math.min(n, 3) - 1]; const q = rng(seed + 77);
    for (let k = PANEL; k <= n; k++) { const next = SHAPES.filter(x => !covers(s, x)); s = next[Math.floor(q() * next.length)]; }
    return n === 1 ? { sekil: s, odul: s.odul } : { sekil: s, renk: color, odul: s.odul };
  }
  // Bir üretim çinisindeki en uzun zincir ve kapalı halka sayısı
  function shape(t) {
    const seen = new Set(); let zincir = 0, halka = 0;
    for (let a = 0; a < 16; a++) {
      if (seen.has(a)) continue; const comp = [a]; let closed = true; seen.add(a);
      for (let k = 0; k < comp.length; k++) { let deg = 0; for (const [j, d, back] of around(comp[k])) if (linked(t, comp[k], j, d, back)) { deg++; if (!seen.has(j)) { seen.add(j); comp.push(j); } } if (deg < 2) closed = false; }
      zincir = Math.max(zincir, comp.length); if (closed) halka++;
    }
    return { zincir, halka };
  }
  function jobCheck(j, t) {
    const out = [], s = shape(t);
    if (j.sekil) { const k = j.sekil.halka ? "halka" : "zincir"; out.push({ tur: k, n: s[k], need: j.sekil[k], ok: s[k] >= j.sekil[k] }); }
    if (j.renk) { const n = t.cells.filter(c => c.m % 3 === j.renk.renk).length; out.push({ tur: j.renk.adet ? "renk" : "renksiz", renk: j.renk.renk, n, need: j.renk.adet, ok: j.renk.adet ? n >= j.renk.adet : n === 0 }); }
    return out;
  }
  // Eldeki toz bu işe yeter mi? Bir parça 3 toz, çini 4 parçadır.
  function jobAfford(j, toz) {
    const p = toz.map(n => Math.floor(n / 3)), c = j.renk; if (c && !c.adet) p[c.renk] = 0;
    return p[0] + p[1] + p[2] >= 4 && !(c && c.adet && p[c.renk] < 2);
  }
  /* Çeşme: 10 yer, dört bölüm. Her yer bir iş ister. Bölümün iskelesi akçeyle kurulur; ilk üç bölüm, gelen çinilerin bir sağlam bölmesini yıkar. */
  const BOLUM = [2, 2, 3, 3], ISKELE = [0, 60, 120, 200], YERLER = 10;
  const bolum = n => { let b = 0; while (b < BOLUM.length && n >= BOLUM[b]) n -= BOLUM[b++]; return b; }; // biten iş sayısından bölüm; 4 = çeşme bitti
  const kalan = n => { let b = 0; while (b < BOLUM.length && n >= BOLUM[b]) n -= BOLUM[b++]; return b < BOLUM.length ? BOLUM[b] - n : 0; };
  const washed = n => Math.min(WASH_MAX, bolum(n));
  function wash(t, s, n) {
    const r = rng(t.seed ^ 0x3c6ef372), ok = [...Array(16).keys()].filter(i => !t.cracks.has(i) && t.cells[i].m >= 0 && !(ozVar(t, "yaldiz") && t.golds.includes(i))); // yıkanan altın, Yaldızlı'yı kazmadan ele verirdi
    s.yikali = []; for (s.free = 0; s.free < n && ok.length; s.free++) { const i = ok.splice(Math.floor(r() * ok.length), 1)[0]; s.open[i] = true; s.yikali.push(i); }
  }
  const dugCount = s => s.open.filter(Boolean).length - (s.free || 0);

  // Oyuncu çinisi: 4 parça, her biri {m: motif, r: yön}. İki yöne aynalanır.
  function fromQuarter(q, crackSeed) {
    const cells = Array(16);
    q.forEach((p, k) => {
      const x = k & 1, y = k >> 1, c = ELBOW[p.r];
      cells[at(x, y)] = { m: p.m, c };
      cells[at(3 - x, y)] = { m: p.m, c: flipX(c) };
      cells[at(x, 3 - y)] = { m: p.m, c: flipY(c) };
      cells[at(3 - x, 3 - y)] = { m: p.m, c: flipX(flipY(c)) };
    });
    return { kind: "gomulu", quarter: q, seed: crackSeed, cells, cracks: placeCracks(rng(crackSeed)) };
  }
  /* Oyuncunun kendi çinisine koyabildiği sırlar: her birini SIR_OGREN sağlam çinide çıkaran öğrenir. Altınların yeri dizilişten gelir, üretirken görülen yerde kalır. */
  const SIR = ["", "yaldiz", "ikiz", "boya"], SIR_UCRET = [0, 200, 150, 150], SIR_OGREN = 3;
  /* Gömülen çiniye bir yara da konabilir; duvara asılana konmaz. Yeni başlayan dostu kırdırmayan üçü seçildi (İsli %37 kırdırıyor, Kırılgan kazancı düşürüyor). */
  const YARA = ["", "catlak", "dal", "ayna"];
  function sirla(t, sir, yara = 0) {
    if (!sir && !yara) return t; t.oz = [SIR[sir], YARA[yara]].filter(Boolean);
    if (yara) { t.kume = { dal: ["dal", CRACKS, false], ayna: ["ayna", CRACKS + CRACKS % 2, false] }[YARA[yara]]; if (t.kume) t.cracks = dalSec(kumeler(t.kume), rng(t.seed + 9)); else { delete t.kume; t.cracks = placeCracks(rng(t.seed), CRACKS + 1); } }
    if (SIR[sir] === "yaldiz") { const r = rng(t.quarter.reduce((n, p) => n * 32 + p.m * 4 + p.r, 1)), s = new Set(); while (s.size < 3) s.add(Math.floor(r() * 16)); t.golds = [...s]; } return t;
  }
  const kodCini = k => { if (k.yildiz) return { ...yildizCini(k.quarter), seed: k.crackSeed, cracks: placeCracks(rng(k.crackSeed)), ...(k.muhur && { muhur: true }) }; const t = fromQuarter(k.quarter, k.crackSeed); t.zemin = k.zemin; if (k.muhur) t.muhur = true; return sirla(t, k.sir, k.yara); }; // decode'un verdiğinden çini
  /* Hamam: yan yana gelen çinilerin dalları birleşir (ulama). Eski çini sökülmez, komşuları ona uyar.
     Çini aynalı olduğu için karşı kenarları aynıdır: bir satırdaki bütün çiniler aynı yan dalları, bir sütundakiler aynı üst dalları ister.
     Eski çinilerin satırı da sütunu da ayrıdır; aynı çini bütün boş yerlere uymaz. Oda sırası açılış sırasıdır. */
  const HAMAM = [{ ad: "Soğukluk", nin: "Soğukluk'un", e: "Soğukluk'a", zemin: "sarı", en: 2, boy: 2, iskele: 300, eski: { 0: [{ m: 4, r: 0 }, { m: 1, r: 2 }, { m: 4, r: 2 }, { m: 0, r: 0 }], 3: [{ m: 5, r: 2 }, { m: 0, r: 0 }, { m: 2, r: 0 }, { m: 1, r: 2 }] } },
    { ad: "Ilıklık", nin: "Ilıklık'ın", e: "Ilıklık'a", zemin: "pembe", en: 3, boy: 3, iskele: 1200, hediye: { yer: 1, cini: [{ m: 2, r: 1 }, { m: 1, r: 2 }, { m: 1, r: 3 }, { m: 0, r: 0 }] }, eski: { 0: [{ m: 3, r: 1 }, { m: 5, r: 3 }, { m: 1, r: 3 }, { m: 4, r: 1 }], 5: [{ m: 2, r: 3 }, { m: 1, r: 1 }, { m: 0, r: 2 }, { m: 3, r: 0 }] } },
    // Son oda: dost yeri sökülmez, içinde dostun çinisi, yoksa atölyenin çinisi durur. Hangi çini gelirse gelsin oda biter: sökülmeyen üç çininin satırı da sütunu da ayrıdır. sira: gösterilen yerler dostun çevresinden başlar.
    { ad: "Sıcaklık", nin: "Sıcaklık'ın", e: "Sıcaklık'a", zemin: "lila", en: 3, boy: 4, iskele: 3000, dost: 4, atolye: [{ m: 0, r: 0 }, { m: 5, r: 3 }, { m: 4, r: 2 }, { m: 2, r: 1 }], sira: [1, 3, 5, 7, 0, 8, 6, 10, 11], eski: { 2: [{ m: 3, r: 3 }, { m: 1, r: 2 }, { m: 5, r: 2 }, { m: 0, r: 0 }], 9: [{ m: 2, r: 2 }, { m: 4, r: 3 }, { m: 0, r: 0 }, { m: 1, r: 3 }] } }];
  // k yerindeki çiniyi en iyi biçimde çevirince kaç kopuk uç azalır
  function kazanc(du, en, k) {
    let n = 0; const x = k % en, komsu = (j, ok) => (ok && du[j] ? du[j] : null);
    for (const [d, on, arka] of [[N, komsu(k - en, k >= en), komsu(k + en, k + en < du.length)], [W, komsu(k - 1, x > 0), komsu(k + 1, x < en - 1)]]) for (const p of [0, 1]) {
      const ister = []; if (on) ister.push(kenar(on, d === N ? S : E)[p]); if (arka) ister.push(kenar(arka, d)[p]); const v = kenar(du[k], d)[p], var1 = ister.filter(Boolean).length; n += 2 * (ister.filter(q => q !== v).length - Math.min(var1, ister.length - var1));
    } return n;
  }
  // Çevrilecek çini önerisi. Sökülmeyen çini, satırının yan dallarını ve sütununun üst dallarını belirler; ona aykırı çiniler önce, doğru komşusu olanlar en önce gelir.
  // Yalnız kopuk uca bakan öneri 3x4 duvarda aynı iki çini arasında gidip geliyordu (150 duvarın 111'i bitmiyordu).
  const izler = (du, en, sabit) => { const l = { [N]: {}, [W]: {} }; for (const k of sabit) if (du[k]) { l[N][k % en] = kenar(du[k], N); l[W][k / en | 0] = kenar(du[k], W); } return l; };
  const ayni = (a, b) => a.every((v, k) => v === b[k]);
  function cevrilecek(du, en, sabit) {
    const iz = izler(du, en, sabit); let iyi = [0, -1];
    du.forEach((c, k) => { if (!c || sabit.includes(k)) return; let p = 0; for (const [d, sira, adim, var1, var2] of [[N, k % en, en, k >= en, k + en < du.length], [W, k / en | 0, 1, k % en > 0, k % en < en - 1]]) { const h = iz[d][sira]; if (!h || ayni(kenar(c, d), h)) continue; const dogru = j => du[j] && ayni(kenar(du[j], d), h); p += 1 + 4 * ((var1 && dogru(k - adim)) || (var2 && dogru(k + adim))); } if (p > iyi[0]) iyi = [p, k]; });
    if (iyi[1] >= 0) return iyi[1];
    const l = du.map((c, k) => [c && !sabit.includes(k) ? kazanc(du, en, k) : 0, k]).sort((a, b) => b[0] - a[0] || a[1] - b[1]); if (l[0][0] > 0) return l[0][1];
    const q = dikis(du, en).find(x => !x.ok); return q ? (sabit.includes(q.j) ? q.i : q.j) : -1;
  }
  // Karşılıklı iki komşusu ayrı dal isteyen yerde uyulacak komşu: { yon: N|E|S|W } ya da { yon: 0 } (fark etmez). Ayrılık yoksa null.
  function ayrilik(du, en, sabit, k) {
    const iz = izler(du, en, sabit); for (const [d, arka, sira, adim, var1] of [[W, E, k / en | 0, 1, k % en > 0 && k % en < en - 1], [N, S, k % en, en, k >= en && k + en < du.length]]) {
      const a = var1 && du[k - adim], b = var1 && du[k + adim]; if (!a || !b) continue; const u = kenar(a, d), v = kenar(b, d); if (ayni(u, v)) continue; const h = iz[d][sira]; return { yon: h && ayni(u, h) ? d : h && ayni(v, h) ? arka : 0 };
    } return null;
  }
  // Çininin d kenarına çıkan dallar, soldan sağa ya da yukarıdan aşağı dört yer
  const kenar = (t, d) => [0, 1, 2, 3].map(k => !!(t.cells[d === N ? k : d === S ? 12 + k : d === W ? k * 4 : k * 4 + 3].c & d));
  // Dolu iki çininin ortak kenarında dal olan her yer: ok ise iki yanda da dal var, değilse uç kopuk
  function dikis(du, en) {
    const l = []; du.forEach((t, i) => { for (const [j, dik, a, b] of [[i % en < en - 1 ? i + 1 : -1, false, E, W], [i + en, true, S, N]]) { if (!t || !du[j]) continue; const p = kenar(t, a), q = kenar(du[j], b); for (let k = 0; k < 4; k++) if (p[k] || q[k]) l.push({ i, j, dik, k, ok: p[k] && q[k] }); } }); return l;
  }
  /* Sokak: her gün herkese aynı ev. Duvar 2x3, iki eski çini çaprazda; satırları da sütunları da ayrı dal ister, tek çiniyi kopyalamak yetmez. Hepsi gün numarasından çıkar.
     Çarşamba "renk": bir boya hiç kullanılmaz. Pazar "konak": 3x3, üç eski çini; nereden başlanacağını oyun göstermez. Komşusu çok olan yerden gidenin dalları hiç çakışmaz, rastgele gidenin çoğu kez çakışır (test: konak).
     Türler 27 Aralık 2026'da başlar; önceki günlerin evi ve bağlantısı değişmez. */
  // Biten ev yeni çini başına 100 akçe verir. Ev için öğütülen çiniler satılsa biraz daha çok ederdi; ödül iskele beklemesini kısaltır, satışın yerini almaz (test/sokak.mjs).
  const EV_ODUL = 100, evOdul = o => EV_ODUL * o.yeni.length;
  const EV_TUR = 20814, KONAK = [[0, 4, 8], [2, 4, 6], [0, 5, 7], [1, 3, 8], [1, 5, 6], [2, 3, 7]], evTuru = gun => (gun < EV_TUR ? "" : { 0: "konak", 3: "renk" }[(gun + 4) % 7] || "");
  function ev(gun) {
    const tur = evTuru(gun);
    const r = rng(20270101 + gun * 7919), sec = n => Math.floor(r() * n), kol = (q, d) => +!!(ELBOW[q] & d), kar = () => { const l = [0, 1, 2, 3]; for (let i = 3; i > 0; i--) { const j = sec(i + 1); [l[i], l[j]] = [l[j], l[i]]; } return l; }, yasak = tur === "renk" ? sec(3) : -1, a = [sec(4), sec(4)], b = [(a[0] + 1 + sec(3)) % 4, (a[1] + 1 + sec(3)) % 4];
    const cini = ([ust, yan]) => { const l = [...Array(256).keys()].map(k => [k & 3, k >> 2 & 3, k >> 4 & 3, k >> 6]).filter(q => kol(q[0], N) + 2 * kol(q[1], N) === ust && kol(q[0], W) + 2 * kol(q[2], W) === yan), q = l[sec(l.length)], m = [sec(6), sec(6), sec(6), sec(6)].map(x => (x % 3 === yasak ? x - yasak + (yasak + 1 + sec(2)) % 3 : x)); return q.map((x, k) => ({ m: m[k], r: x })); };
    if (tur === "konak") { const l = KONAK[sec(6)], u = kar(), y = kar(); return { tur, yasak, en: 3, boy: 3, serbest: true, eski: Object.fromEntries(l.map((k, i) => [k, cini([u[i], y[i]])])), yeni: [0, 1, 2, 3, 4, 5, 6, 7, 8].filter(k => !l.includes(k)), bicim: 3, baca: 0, renk: gun % 6 }; }
    return { tur, yasak, en: 2, boy: 3, eski: { 0: cini(a), 3: cini(b) }, yeni: [1, 2, 4, 5], bicim: sec(3), baca: sec(2), renk: gun % 6 };
  }
  /* Kervansaray: yıldız çininin çeyreği dönerek tekrar eder, dört köşesinde hep aynı hayvan durur. Haç, çevresindeki dört yıldızın köşesinde görmek istediği hayvanları bilir; sırası önemsizdir.
     coz: duvarın bir çözümü (0 tavus, 1 balık, 2 kartal), haçların isteği ondan çıkar. eski: sökülmeyen yıldızlar. Ölçüm: test/kervan_sim.mjs */
  const KERVAN = [{ ad: "Kapı", en: 2, boy: 2, iskele: 1000, coz: "2100", eski: { 1: [{ m: 7, r: 1 }, { m: 6, r: 2 }, { m: 8, r: 0 }, { m: 7, r: 1 }] } },
    { ad: "Avlu", en: 2, boy: 3, iskele: 1500, coz: "212100", eski: { 0: [{ m: 8, r: 1 }, { m: 7, r: 2 }, { m: 7, r: 0 }, { m: 6, r: 3 }] } },
    { ad: "Kışlık", en: 3, boy: 3, iskele: 2000, coz: "220102011", eski: { 4: [{ m: 6, r: 1 }, { m: 8, r: 2 }, { m: 8, r: 0 }, { m: 7, r: 3 }], 8: [{ m: 7, r: 2 }, { m: 6, r: 1 }, { m: 6, r: 3 }, { m: 8, r: 0 }] } }];
  const haclar = (en, boy) => { const l = []; for (let y = 0; y < boy - 1; y++) for (let x = 0; x < en - 1; x++) { const a = y * en + x; l.push([a, a + 1, a + en, a + en + 1]); } return l; };
  // kose: her yerdeki yıldızın köşe motifi (6-8) ya da -1. fazla: o haçın istemediği hayvanı getiren, sökülebilir yıldızlar
  function hacDurum(o, kose) {
    return haclar(o.en, o.boy).map(yer => {
      const ister = [0, 0, 0], var1 = [0, 0, 0]; for (const k of yer) { ister[+o.coz[k]]++; if (kose[k] >= 6) var1[kose[k] - 6]++; }
      const isaret = ister.flatMap((n, m) => Array.from({ length: n }, (_, k) => ({ m, dolu: k < var1[m] }))); return { yer, isaret, tamam: isaret.every(q => q.dolu), fazla: yer.filter(k => kose[k] >= 6 && !(k in o.eski) && var1[kose[k] - 6] > ister[kose[k] - 6]) };
    });
  }
  function yildizCini(q) { const cells = Array(16); q.forEach((p, n) => { let j = [0, 1, 4, 5][n], k = ELBOW[p.r]; for (let d = 0; d < 4; d++) { cells[j] = { m: p.m, c: k, d }; j = turn(j); k = turnC(k); } }); return { kind: "yildiz", quarter: q, cells }; }
  const yildizKod = q => "y" + q.map(p => "" + p.m + p.r).join(""), yildizAc = k => (/^y([678][0-3]){4}$/.test(k || "") ? [1, 3, 5, 7].map(i => ({ m: +k[i], r: +k[i + 1] })) : null);
  // Dokunulan bölmenin çeyrekteki aslı (0-3)
  const yildizAsil = i => { while (![0, 1, 4, 5].includes(i)) i = turn(i); return [0, 1, 4, 5].indexOf(i); };
  const linked = (t, i, j, d, back) => !!(t.cells[i].c & d && t.cells[j].c & back);

  function newState() { return { open: Array(16).fill(false), marks: {}, taps: {}, kenet: 0, done: false }; }
  const hits = (t, s) => s.open.reduce((n, o, i) => n + (o && t.cracks.has(i) ? 1 : 0), 0);
  // Kenet: her kademe bir çatlağı zararsız kılar.
  const broke = (t, s) => hits(t, s) >= 2 + (s.kenet || 0);
  const hairlines = (t, i) => around(i).filter(([j]) => t.cracks.has(j)).length;

  function included(t, s) {
    const ok = i => t.cells[i].m >= 0 && ((s.open[i] && !t.cracks.has(i)) || (s.done && s.marks[i] === t.cells[i].m));
    return [...Array(16).keys()].filter(ok);
  }
  function longest(t, s) {
    const live = new Set(included(t, s)), seen = new Set(); let best = [];
    for (const a of live) {
      if (seen.has(a)) continue;
      const comp = [a]; seen.add(a);
      for (let k = 0; k < comp.length; k++)
        for (const [j, d, back] of around(comp[k]))
          if (live.has(j) && !seen.has(j) && linked(t, comp[k], j, d, back)) { seen.add(j); comp.push(j); }
      if (comp.length > best.length) best = comp;
    }
    return best;
  }
  // Eş ödülü: aynanın iki yanı da kazılıp sağlam çıkarsa hemen ödenir. Damga sayılmaz.
  // Yıldızda ayna olmadığından eş, tam karşıdaki bölmedir (yarım tur).
  const karsi = (t, i) => (t.kind === "yildiz" ? 15 - i : mirror(i));
  const PAIR = 10, isPair = (t, s, i) => { if (t.tek === 1 || t.tek === 5) return false; const j = karsi(t, i); return t.cells[i].m >= 0 && s.open[i] && s.open[j] && !t.cracks.has(i) && !t.cracks.has(j); };
  const pairPay = (t, s) => PAIR * [...Array(16).keys()].filter(i => (i & 3) < 2 && isPair(t, s, i)).length;
  /* Sır kazarken bulunur: oyuncunun kazdığı bir bölme sırrın izini gösterdi mi? Yaldızlı ilk altında, Dopdolu boş olması gereken bölmede, Boyası bol ikinci motifte, İkizli ilk eşte belli olur. */
  const sirri = t => (t.oz || []).find(q => !OZ[q].kat) || "";
  /* Nadirlik: bulununca patlamanın rengi ve gücü. 0 sade (gri), 1 yeşil, 2 mavi, 3 mor, 4 turuncu, 5 altın (yalnız beş eşsiz). Sırrın sıklığı ile kazancından gelir, yara bir kademe yükseltir. */
  const NADIR = { boya: 1, ikiz: 2, yaldiz: 2, dolu: 3 }, nadirlik = t => (t.tek ? 5 : sirri(t) ? NADIR[sirri(t)] + t.oz.some(q => OZ[q].kat) : 0);
  function sirBelli(t, s) {
    const q = sirri(t), yik = s.yikali || []; if (!q) return false;
    return s.open.filter((o, i) => o && !yik.includes(i) && (q === "yaldiz" ? t.golds.includes(i) : q === "dolu" ? (t.bos || []).includes(i) : !t.cracks.has(i) && t.cells[i].m >= 0 && (q === "boya" || isPair(t, s, i)))).length > (q === "boya" ? 1 : 0);
  }
  const wrongMarks = (t, s) => Object.entries(s.marks).filter(([i, m]) => t.cells[i].m !== m).length;
  function value(t, s) {
    if (broke(t, s)) return 0;
    const h = hits(t, s) > (s.kenet || 0), z = longest(t, s), L = z.length, altin = t.golds ? 1 + ALTIN * t.golds.filter(i => z.includes(i)).length : t.gold !== undefined && z.includes(t.gold) ? 1.5 : 1, oz = ozKat(t) * (ozVar(t, "ikiz") ? 1 + IKIZ * pairPay(t, s) / PAIR : 1);
    return !L ? 0 : Math.max(1, Math.floor(((t.base || BASE) * L * L / 4) * (h ? 0.5 : 1) * altin * oz * Math.pow(0.9, s.done ? wrongMarks(t, s) : 0)));
  }
  const dust = (t, s) => dustSade(t, s).map(n => n * (ozVar(t, "boya") ? 2 : 1));
  function dustSade(t, s) {
    const d = [0, 0, 0];
    for (const i of included(t, s)) d[t.cells[i].m % 3]++;
    if (!broke(t, s)) return d;
    // Kırık çini: yarı toz, artı kırılan bölmelerin tozu. Hiçbir çini boşa gitmez.
    const half = d.map(n => Math.ceil(n / 2));
    for (const i of t.cracks) if (s.open[i] && t.cells[i].m >= 0) half[t.cells[i].m % 3]++;
    if (!half.some(Boolean)) half[0] = 1;
    return half;
  }

  // Değirmen taşı: her kademe %40 fazla boya. Fazlası en çok olan renkten başlayarak dağıtılır.
  function tasla(d, n) {
    const o = d.slice(), sira = [0, 1, 2].filter(k => d[k]).sort((a, b) => d[b] - d[a]); if (!sira.length) return o;
    for (let k = 0, ek = Math.ceil((d[0] + d[1] + d[2]) * 4 * n / 10); k < ek; k++) o[sira[k % sira.length]]++; return o;
  }

  // Bağlantı kodu, sürüm 2: "2" + motif/yön(4x5 bit) + çatlak tohumu(16) + sağlama(8). Sürüm 3 tohumdan sonra zemin rengini taşır. Sürüm 1 (4x4 bit) da okunur.
  const ZEMIN = 4; // krem, sarı, pembe, lila
  const check = s => [...s].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) & 255, 7);
  const hex = (n, w) => n.toString(16).padStart(w, "0");
  // Sürüm 4, zeminden sonra çininin sırrını da taşır (SIR'daki sırası). Sürüm 5 ondan sonra yarayı (YARA'daki sırası) ve mührü (+4) taşır. İkisi de yoksa eski sürüm yazılır, güncellemeyen dost da açar.
  function encode(q, crackSeed, zemin = 0, sir = 0, yara = 0, muhur = false) {
    const ek = yara + (muhur ? 4 : 0), body = (ek ? "5" : sir ? "4" : zemin ? "3" : "2") + hex(q.reduce((n, p) => (n << 5) | (p.m << 2) | p.r, 0), 5) + hex(crackSeed & 65535, 4) + (zemin || sir || ek ? hex(zemin, 1) : "") + (sir || ek ? hex(sir, 1) : "") + (ek ? hex(ek, 1) : "");
    return body + hex(check(body), 2);
  }
  // Yıldız çininin bağlantısı: "y" (mühürlüyse "z") + dört motif/yön + çatlak tohumu(16) + sağlama(8)
  const yildizBag = (q, seed, muhur = false) => { const b = (muhur ? "z" : "y") + yildizKod(q).slice(1) + hex(seed & 65535, 4); return b + hex(check(b), 2); };
  function decode(code) {
    if (typeof code === "string" && /^[yz]/.test(code)) { const q = code.length === 15 && yildizAc("y" + code.slice(1, 9)), s = code.slice(9, 13); return q && /^[0-9a-f]{4}$/.test(s) && hex(check(code.slice(0, 13)), 2) === code.slice(13) ? { quarter: q, crackSeed: parseInt(s, 16), zemin: 0, sir: 0, yara: 0, muhur: code[0] === "z", yildiz: true } : null; }
    if (typeof code !== "string" || !/^(1[0-9a-f]{10}|2[0-9a-f]{11}|3[0-9a-f]{12}|4[0-9a-f]{13}|5[0-9a-f]{14})$/.test(code)) return null;
    const old = code[0] === "1", w = old ? 4 : 5, body = code.slice(0, -2), zemin = code[0] > "2" ? parseInt(code[10], 16) : 0, sir = code[0] > "3" ? parseInt(code[11], 16) : 0, ek = code[0] === "5" ? parseInt(code[12], 16) : 0; if (zemin >= ZEMIN || sir >= SIR.length || ek > 7) return null;
    if (hex(check(body), 2) !== code.slice(-2)) return null;
    const n = parseInt(code.slice(1, 1 + w), 16);
    const q = [3, 2, 1, 0].map(k => ({ m: (n >> (k * w + 2)) & (old ? 3 : 7), r: (n >> (k * w)) & 3 }));
    return q.some(p => p.m > (old ? 2 : 5)) ? null : { quarter: q, crackSeed: parseInt(code.slice(1 + w, 5 + w), 16), zemin, sir, yara: ek & 3, muhur: ek > 3 };
  }

  root.Core = { YARA, OZ, OZ_ORAN, OZ_GARANTI, UKAZ, ukaz, ukazOdul, ukazCini, USTA_ORAN, USTA_GARANTI, KILAVUZ, TEK, tekCini, tekDurum, tekTamam, tekMi, AZ, ALTIN, IKIZ, sirri, sirBelli, nadirlik, ozVar, ozKat, ozSec, kaziHak, kaziBitti, altinlar, kumeler, KERVAN, haclar, hacDurum, yildizCini, yildizKod, yildizAc, yildizAsil, N, E, S, W, KAZI, SAYILIR, PANO, seriKural, kademe, seriIade, dallar, aynalar, panoCini, yerCini, gosterir, gorunen, ilkGuvenli, broke, tasla, BASE, CRACKS, MARKS, ELBOW, rng, around, mirror, karsi, turn, partners, makeTile, makeIznik, makeYildiz, order, progress, fulfils, BOLUM, ISKELE, YERLER, bolum, kalan, PANEL, WASH_MAX, job, shape, jobCheck, jobAfford, washed, wash, dugCount, SIR, SIR_UCRET, SIR_OGREN, sirla, kodCini, fromQuarter, HAMAM, kenar, dikis, kazanc, cevrilecek, ayrilik, ev, evTuru, evOdul, linked, newState, hits, hairlines, included, longest, PAIR, isPair, pairPay, wrongMarks, value, dust, encode, decode, yildizBag };
})(globalThis);
