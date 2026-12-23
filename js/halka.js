// v6 "Sistem": sitenin kendisi tek ekranlık bir 3B yazılım sistemi.
// Kod karakterlerinden (0 1 { } < > / ; = #) parçacıklar ekran çerçevelerini kurar; ekranlar bir halkada
// durur, ortadaki merkez düğümden ekranlara bağlantılar uzanır ve üzerlerinde veri paketleri akar.
// Menü gibi gezinilir: alt çubuk, oklar, sürükleme, fare tekerleği, klavye. Öndeki ekrana tıklayınca
// detay paneli açılır. Açılışta parçacıklar "MEHMET AÇIKGÖZ" yazar, sonra sisteme dönüşür.
// Three.js r159. WebGL yoksa paneller normal sayfa gibi alt alta görünür.
// Kullanıcı kararı (11.12.2026): cihazdaki "hareketi azalt" vb. ayarlar animasyonları kapatmaz; sitenin tamamında böyle.
(function () {
  'use strict';
  var T = window.THREE, root = document.documentElement;
  var still = false;
  var intro = document.getElementById('intro');
  function endIntro() { root.classList.remove('intro-on'); root.classList.add('intro-done'); if (intro) setTimeout(function () { intro.remove(); }, 1200); }
  // WebGL yoksa Tasarımlarım'daki ekranlar kart olarak dizilir
  function kartDiz() {
    if (document.querySelector('.panel')) return; var d = document.getElementById('dock'), k = document.createElement('div'); if (!d) return; k.className = 'kart-dizi';
    d.querySelectorAll('a[data-id]').forEach(function (a) { var im = document.querySelector('#uc-' + a.dataset.id + ' img'), b = document.createElement('a'); if (!im) return; b.href = a.getAttribute('href'); var g = new Image(); g.alt = ''; g.width = 1280; g.height = 800; g.src = im.src; var y = document.createElement('span'); y.textContent = a.lastChild.nodeValue; b.append(g, y); k.append(b); });
    if (k.children.length) { d.after(k); d.remove(); var l = document.querySelector('.hero-t .lead'); if (l) l.textContent = l.textContent.replace('Ekranları çevirin, birine tıklayıp açın', 'Birine tıklayıp açın'); }
  }
  if (!T || still) { endIntro(); kartDiz(); return; }
  var canvas = document.getElementById('pc'), renderer;
  try { renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
  catch (e) { endIntro(); kartDiz(); return; }
  root.classList.add('gl');

  // renk teması: CSS ile aynı tablo (html[data-tema])
  var TM = { sicak: { fog: 0xebe8e2, g1: [.23, .22, .2], g2: [.55, .53, .5], ac: [.06, .46, .42], ach: 0x0f766e, sh: 0x3a342c, so: .14 },
    mavi: { fog: 0xf1f3f7, g1: [.07, .13, .3], g2: [.45, .52, .68], ac: [.18, .36, 1], ach: 0x2f5bff, sh: 0x0b1b3f, so: .13 },
    kobalt: { fog: 0x2740f0, g1: [.85, .89, 1], g2: [.55, .63, 1], ac: [.83, 1, .23], ach: 0xd4ff3a, sh: 0x0a1580, so: .32 },
    gunbatimi: { fog: 0xf7e2e2, g1: [.2, .1, .27], g2: [.55, .42, .55], ac: [1, .35, .24], ach: 0xff5a3c, sh: 0x3a1f40, so: .14 } };
  TM.gelecek = { fog: 0xeef2f7, g1: [.09, .13, .26], g2: [.5, .58, .72], ac: [.24, .35, 1], ach: 0x3d5afe, sh: 0x1a2340, so: .12, fut: true };
  // imza: kâğıt ve mürekkep (masa grisi zemin, krem kâğıt ekranlar, dolma kalem mavisi), 3B yapı gelecek temasıyla aynı
  TM.imza = { fog: 0xe6e8ec, g1: [.05, .07, .14], g2: [.42, .46, .56], ac: [.11, .16, .32], ach: 0x1c2a52, sh: 0x0b1020, so: .13, fut: true, ink: true };
  var TH = TM[root.getAttribute('data-tema')] || TM.gelecek, HF = TH.ink ? '"Instrument Serif", Georgia, serif' : 'Unbounded, Sora, sans-serif', AC = TH.ink ? '#1c2a52' : AC;
  var mob = innerWidth < 760, N = TH.fut ? (mob ? 1800 : 3200) : (mob ? 2600 : 4600);
  var PR = Math.min(devicePixelRatio || 1, 1.5); renderer.setPixelRatio(PR); // kasmayı azaltır: 2x yerine en çok 1.5x renderer.outputColorSpace = T.SRGBColorSpace; renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
  var scene = new T.Scene(), cam = new T.PerspectiveCamera(46, 1, .1, 100); cam.position.set(0, .9, mob ? 11 : 12.2);
  var group = new T.Group(); scene.add(group); scene.fog = new T.Fog(TH.fog, 8.5, 17.5);
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function gauss() { return (Math.random() + Math.random() + Math.random() - 1.5) / 1.5; }
  function L(a, b, k) { return a + (b - a) * k; }
  function norm(a) { return Math.atan2(Math.sin(a), Math.cos(a)); }

  // ---------- ekranlar ----------
  // telefonda da geniş ekrandaki halka: yarıçap aynı, dar ekranda tüm halka ölçeklenir (bkz. olcek())
  var S = mob ? .95 : 1, R = 4.7;
  var SCR = [
    { id: 'pati', ad: 'PatiBlok', alt: 'Mobil blok bulmaca · Yakında Google Play’de', imgs: '#pati .st-phones .ph', w: 3.2, h: 1.95, kind: 'trio', rozet: ['Yakında Google Play’de', '#f5a524'] },
    { id: 'stick', ad: 'Stick & Step', alt: 'Android refleks oyunu · Google Play’de yayında', imgs: '#stick .st-phones .ph', w: 3.2, h: 1.95, kind: 'trio', rozet: ['Google Play’de yayında', '#22c55e'] },
    { id: 'solar', ad: 'solarsanalmarket.com', alt: 'E-ticaret teması, mobil iyileştirme ve SEO · Canlıda', imgs: '#uc-solar img', w: 3.0, h: 1.875, kind: 'duo', rozet: ['Canlıda', '#22c55e'] }, // masaüstü + telefon (kullanıcı isteği)
    { id: 'hizmetler', ad: 'Hizmetler', alt: 'Web sitesi, e-ticaret, SEO, Android · dört adımda yayında', draw: 'svc', w: 3, h: 1.95 },
    { id: 'hakkimda', ad: 'Hakkımda', alt: 'Yazılım geliştirici ve e-ticaret ürün yöneticisi', draw: 'who', w: 3, h: 1.95 },
    { id: 'yorumlar', ad: 'Yorumlar', alt: 'Birlikte çalıştığım işletmelerin yorumları · siz de yazın', draw: 'rv', w: 3, h: 1.95, stars: true },
    { id: 'ornekler', ad: 'Tasarımlarım', alt: 'Kendi tasarladığım örnek siteler · otel, restoran, kırtasiye, teknoloji, galeri, lojistik, güzellik merkezi, mimarlık, waffle kafe', imgs: '#uc-tasarim img', w: 3.0, h: 1.875, kind: 'duo', rozet: ['Otel · Restoran · Kırtasiye', '#2f4fe0', 'Tasarımlarım'], href: 'ornekler.html' }, // masaüstü + sağında telefon (kullanıcı isteği)
    // ornekler.html halkası
    { id: 'otel', ad: 'Otel', alt: 'Butik otel sitesi · odalar, restoran, spa, rezervasyon', imgs: '#uc-otel img', w: 3.0, h: 1.875, kind: 'duo', href: 'ornekler/otel.html' }, // masaüstü + sağında telefon (kullanıcı isteği)
    { id: 'restoran', ad: 'İtalyan Restoranı', alt: 'Restoran sitesi · 3B açılan menü kitabı, odun fırını, masa rezervasyonu', imgs: '#uc-restoran img', w: 3.0, h: 1.875, kind: 'duo', href: 'ornekler/restoran.html' },
    { id: 'kirtasiye', ad: 'Kırtasiye ve Kitabevi', alt: 'Kırtasiye sitesi · 3B kütüphane, isim baskılı defter, sipariş', imgs: '#uc-kirtasiye img', w: 3.0, h: 1.875, kind: 'duo', href: 'ornekler/kirtasiye.html' },
    { id: 'teknoloji', ad: 'Teknoloji Mağazası', alt: 'Teknoloji mağazası · 3B mağaza, taksitli satın alma', imgs: '#uc-teknoloji img', w: 3.0, h: 1.875, kind: 'duo', href: 'ornekler/teknoloji.html' },
    { id: 'galeri', ad: 'Oto Galeri', alt: 'Premium araç galerisi · kaydırdıkça açılan kaput, ekspertiz şeması, kredi', imgs: '#uc-galeri img', w: 3.0, h: 1.875, kind: 'duo', href: 'ornekler/galeri.html' },
    { id: 'lojistik', ad: 'Lojistik', alt: 'Lojistik şirketi · gemiden vinçle tıra, uçakla havaya; yük takip, hızlı fiyat', imgs: '#uc-lojistik img', w: 3.0, h: 1.875, kind: 'duo', href: 'ornekler/lojistik.html' },
    { id: 'guzellik', ad: 'Güzellik Merkezi', alt: 'Güzellik merkezi · açılan tül, yüz üzerinde cilt haritası, lazer ve randevu', imgs: '#uc-guzellik img', w: 3.0, h: 1.875, kind: 'duo', href: 'ornekler/guzellik.html' },
    { id: 'mimarlik', ad: 'Mimarlık', alt: 'Mimarlık ofisi · çizimden eve dönüşen film, gezilen odalar', imgs: '#uc-mimarlik img', w: 3.0, h: 1.875, kind: 'duo', href: 'ornekler/mimarlik.html' },
    { id: 'waffle', ad: 'Waffle Kafe', alt: 'Waffle, kahve, pastane · kaydıkça dolan kova, saate göre ikililer', imgs: '#uc-waffle img', w: 3.0, h: 1.875, kind: 'duo', href: 'ornekler/waffle.html' },
    { id: 'teklif', ad: 'İletişim', alt: 'Projeniz için teklif alın, e-postayla dönerim', draw: 'hi', w: 3, h: 1.95 }
  ];
  SCR = SCR.filter(function (f) { return document.getElementById(f.id) || document.querySelector('#dock a[data-id="' + f.id + '"]'); });
  var n = SCR.length, STEP = Math.PI * 2 / n;
  SCR.forEach(function (f, i) { f.w *= S; f.h *= S; f.a = i * STEP; f.x = Math.sin(f.a) * R; f.z = Math.cos(f.a) * R; });

  // kod editörü görünümlü ekran dokuları
  var COL = { k: '#5eead4', s: '#e7d7a8', p: '#c9d4d4', c: '#5f7476', f: '#9fd8ff' };
  function editor(file, rows) {
    var W = 900, H = 585, c = document.createElement('canvas'); c.width = W; c.height = H; var g = c.getContext('2d');
    g.fillStyle = '#0c1215'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#131b1f'; g.fillRect(0, 0, W, 54);
    ['#ff5f57', '#febc2e', '#28c840'].forEach(function (cl, i) { g.fillStyle = cl; g.beginPath(); g.arc(30 + i * 24, 27, 7, 0, 7); g.fill(); });
    g.fillStyle = '#8fa3a5'; g.font = '500 20px "JetBrains Mono", monospace'; g.fillText(file, 120, 34);
    g.font = '500 27px "JetBrains Mono", monospace';
    rows.forEach(function (row, l) {
      var x = 76, y = 110 + l * 44; g.fillStyle = '#34464a'; g.fillText(String(l + 1), 26, y);
      row.forEach(function (t) { g.fillStyle = COL[t[0]]; g.fillText(t[1], x, y); x += g.measureText(t[1]).width; });
    });
    var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
  }
  function chamfer(g, x, y, w, h, c) { g.beginPath(); g.moveTo(x + c, y); g.lineTo(x + w, y); g.lineTo(x + w, y + h - c); g.lineTo(x + w - c, y + h); g.lineTo(x, y + h); g.lineTo(x, y + c); g.closePath(); }
  function wrapT(g, t, x, y, mw, lh) { var w = t.split(' '), line = ''; w.forEach(function (s) { var tt = line ? line + ' ' + s : s; if (g.measureText(tt).width > mw && line) { g.fillText(line, x, y); y += lh; line = s; } else line = tt; }); g.fillText(line, x, y); }
  function card(fn) {
    var W = 900, H = 585, c = document.createElement('canvas'); c.width = W; c.height = H; var g = c.getContext('2d');
    var bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, TH.ink ? '#fffefb' : '#fbfcfe'); bg.addColorStop(1, TH.ink ? '#f7f5ef' : '#e9eef6'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
    if (TH.ink) { fn(g, W, H); var tk = new T.CanvasTexture(g.canvas); tk.colorSpace = T.SRGBColorSpace; tk.anisotropy = 8; return tk; }
    [['rgba(124,200,255,.35)', 120, 80], ['rgba(190,170,255,.32)', 820, 90], ['rgba(255,190,225,.3)', 700, 560]].forEach(function (b) { var r = g.createRadialGradient(b[1], b[2], 0, b[1], b[2], 320); r.addColorStop(0, b[0]); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, W, H); });
    g.strokeStyle = 'rgba(12,18,32,.05)'; g.lineWidth = 1; for (var i = 0; i < W; i += 45) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, H); g.stroke(); } for (i = 0; i < H; i += 45) { g.beginPath(); g.moveTo(0, i); g.lineTo(W, i); g.stroke(); }
    var hg = g.createLinearGradient(0, 0, W, 0); hg.addColorStop(0, '#00c2ff'); hg.addColorStop(.45, '#6a5cff'); hg.addColorStop(.8, '#ff6ad5'); hg.addColorStop(1, '#ffb36b'); g.fillStyle = hg; g.fillRect(0, 0, W, 6);
    fn(g, W, H);
    var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
  }
  function star(g, cx, cy, r, fill, line, lw) { // beş köşeli yıldız
    g.beginPath(); for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } g.closePath();
    g.lineJoin = 'round'; if (line) { g.lineWidth = lw * 2; g.strokeStyle = line; g.stroke(); } g.fillStyle = fill; g.fill();
  }
  function head(g, k, t) { g.fillStyle = AC; g.fillRect(56, 56, 9, 9); g.font = '500 17px "JetBrains Mono", monospace'; g.fillText(k, 78, 66); if (t) { g.fillStyle = '#0c1220'; g.font = (TH.ink ? '400 62px ' : '500 46px ') + HF; g.fillText(t, 54, 150); } }
  function icon(g, k, x, y) {
    g.save(); g.translate(x, y); g.strokeStyle = AC; g.lineWidth = 3.2; g.lineCap = g.lineJoin = 'round'; g.beginPath();
    if (k === 'web') { g.rect(-18, -15, 36, 25); g.moveTo(-18, -7); g.lineTo(18, -7); g.moveTo(-7, 17); g.lineTo(7, 17); g.moveTo(0, 10); g.lineTo(0, 17); }
    else if (k === 'shop') { g.moveTo(-19, -15); g.lineTo(-14, -15); g.lineTo(-9, 8); g.lineTo(13, 8); g.lineTo(18, -8); g.lineTo(-12, -8); g.moveTo(-5, 15); g.arc(-7, 15, 2.5, 0, 7); g.moveTo(12, 15); g.arc(10, 15, 2.5, 0, 7); }
    else if (k === 'seo') { g.arc(-3, -3, 12, 0, 7); g.moveTo(6, 6); g.lineTo(17, 17); }
    else { g.rect(-11, -19, 22, 38); g.moveTo(-3, 13); g.lineTo(3, 13); }
    g.stroke(); g.restore();
  }
  var DRAW = {
    ex: function () { return card(function (g, W, H) {
      head(g, 'TASARIMLARIM', 'Sektörünüze göre.');
      [['Otel', 'Odalar, galeri, rezervasyon talebi'], ['İtalyan restoranı', '3B açılan menü kitabı'], ['Kırtasiye', '3B kütüphane, isim baskılı defter'], ['Teknoloji mağazası', '3B mağaza, taksitli satın alma'], ['Oto galeri', 'Kaydırınca açılan kaput, ekspertiz'], ['Lojistik', 'Gemiden vinçle tıra, uçakla havaya'], ['Güzellik merkezi', 'Açılan tül, 3B portre, cilt haritası']].forEach(function (r, i) { var y = 180 + i * 56;
        g.fillStyle = 'rgba(11,16,32,.12)'; g.fillRect(56, y, 788, 1.5);
        g.fillStyle = '#0c1220'; g.font = '400 34px ' + HF; g.fillText(r[0], 56, y + 43);
        g.fillStyle = '#47506a'; g.font = '400 20px Inter, sans-serif'; g.textAlign = 'right'; g.fillText(r[1], 844, y + 40); g.textAlign = 'left'; });
    }); },
    soon: function (f) { return card(function (g, W, H) {
      head(g, 'TASARIM · YAKINDA', f.ad + '.');
      g.fillStyle = 'rgba(11,16,32,.12)'; g.fillRect(56, 210, 788, 1.5);
      g.fillStyle = '#47506a'; g.font = '400 26px Inter, sans-serif'; wrapT(g, f.alt.replace(/^Yakında · /, '').replace(/^./, function (c) { return c.toLocaleUpperCase('tr'); }) + '.', 56, 290, 700, 38);
      g.fillStyle = AC; g.font = '500 18px "JetBrains Mono", monospace'; g.fillText('HAZIRLANIYOR', 56, 500);
    }); },
    svc: function () { return card(function (g, W, H) {
      head(g, 'HİZMETLER · 04', 'İşletmenize ne lazımsa.');
      var items = [['Tanıtım web sitesi', 'web'], ['E-ticaret mağaza düzeni', 'shop'], ['SEO düzenlemesi', 'seo'], ['Android uygulama', 'app']];
      items.forEach(function (it, i) { var x = 56 + (i % 2) * 404, y = 206 + Math.floor(i / 2) * 168, w = 384, h = 150;
        chamfer(g, x, y, w, h, 16); g.fillStyle = 'rgba(255,255,255,.86)'; g.fill(); g.strokeStyle = 'rgba(12,18,32,.1)'; g.lineWidth = 2; g.stroke();
        g.fillStyle = '#e6ebff'; chamfer(g, x + 22, y + 24, 64, 64, 10); g.fill(); icon(g, it[1], x + 54, y + 56);
        g.fillStyle = '#8b93a8'; g.font = '500 17px "JetBrains Mono", monospace'; g.fillText('0' + (i + 1), x + 108, y + 46);
        g.fillStyle = '#0c1220'; g.font = '500 25px ' + HF; wrapT(g, it[0], x + 108, y + 82, w - 128, 32); });
    }); },
    who: function () { return card(function (g, W, H) {
      head(g, 'HAKKIMDA', '');
      if (TH.ink && window.Path2D) { var izF = document.getElementById('izF'), izG = document.getElementById('izG');
        if (izF) { g.save(); g.translate(60, 150); g.scale(2.55, 2.55); g.fillStyle = '#0b1020'; g.fill(new Path2D(izF.getAttribute('d')), 'evenodd'); g.fill(new Path2D(izG.getAttribute('d'))); g.restore(); }
        g.fillStyle = '#0c1220'; g.font = '400 58px ' + HF; g.fillText('Mehmet', 400, 236); g.fillText('Açıkgöz', 400, 296);
        g.fillStyle = AC; g.font = '500 19px "JetBrains Mono", monospace'; g.fillText('YAZILIM GELİŞTİRİCİ', 402, 342); g.fillStyle = '#47506a'; g.fillText('E-TİCARET ÜRÜN YÖNETİCİSİ', 402, 372);
        var x0 = 402, y0 = 412; ['C#', '.NET', 'Unity', 'Android', 'SEO'].forEach(function (t) { g.font = '500 18px "JetBrains Mono", monospace'; var w = g.measureText(t).width + 30; if (x0 + w > W - 40) { x0 = 402; y0 += 50; } g.strokeStyle = 'rgba(12,18,32,.2)'; g.lineWidth = 1.5; g.strokeRect(x0, y0, w, 38); g.fillStyle = '#0c1220'; g.fillText(t, x0 + 15, y0 + 25); x0 += w + 10; });
        return; }
      var cx = 210, cy = 300, gr = g.createLinearGradient(cx - 130, cy - 130, cx + 130, cy + 130); gr.addColorStop(0, '#00c2ff'); gr.addColorStop(.45, '#6a5cff'); gr.addColorStop(.8, '#ff6ad5'); gr.addColorStop(1, '#ffb36b');
      g.beginPath(); g.arc(cx, cy, 128, 0, 7); g.fillStyle = gr; g.fill(); g.beginPath(); g.arc(cx, cy, 118, 0, 7); g.fillStyle = '#f7f9fc'; g.fill();
      g.fillStyle = '#0c1220'; g.font = '600 82px ' + HF; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('MA', cx, cy + 4); g.textAlign = 'left'; g.textBaseline = 'alphabetic';
      g.fillStyle = '#0c1220'; g.font = '500 44px ' + HF; g.fillText('Mehmet', 390, 236); g.fillText('Açıkgöz', 390, 290);
      g.fillStyle = AC; g.font = '500 19px "JetBrains Mono", monospace'; g.fillText('YAZILIM GELİŞTİRİCİ', 392, 336); g.fillStyle = '#47506a'; g.fillText('E-TİCARET ÜRÜN YÖNETİCİSİ', 392, 366);
      var x = 390, y = 412; ['C#', '.NET', 'Unity', 'Android', 'SEO', 'E-ticaret'].forEach(function (t) { g.font = '500 18px "JetBrains Mono", monospace'; var w = g.measureText(t).width + 30; if (x + w > W - 40) { x = 390; y += 50; } chamfer(g, x, y, w, 38, 8); g.fillStyle = 'rgba(255,255,255,.9)'; g.fill(); g.strokeStyle = 'rgba(12,18,32,.14)'; g.lineWidth = 1.5; g.stroke(); g.fillStyle = '#0c1220'; g.fillText(t, x + 15, y + 25); x += w + 10; });
    }); },
    rv: function () { return card(function (g, W, H) {
      head(g, 'YORUMLAR', 'Ne dediler?');
      for (var i = 0; i < 5; i++) star(g, 92 + i * 92, 262, 38, '#ffb020', '#0c1220', 4);
      g.fillStyle = '#47506a'; g.font = '500 26px Inter, sans-serif'; wrapT(g, 'Birlikte çalıştığım işletmelerin yorumları burada. Benimle çalıştıysanız siz de yazın.', 56, 360, 700, 38);
      chamfer(g, 54, 452, 290, 72, 12); g.fillStyle = '#0c1220'; g.fill(); g.fillStyle = '#fff'; g.font = '600 18px "JetBrains Mono", monospace'; g.fillText('YORUM YAZ  →', 86, 495);
    }); },
    hi: function () { return card(function (g, W, H) {
      head(g, 'İLETİŞİM', 'Bir fikriniz mi var?');
      var hg = g.createLinearGradient(54, 0, 540, 0); hg.addColorStop(0, '#00c2ff'); hg.addColorStop(.5, '#6a5cff'); hg.addColorStop(1, '#ff6ad5'); g.fillStyle = hg; g.font = '500 64px ' + HF; g.fillText('Konuşalım.', 52, 238);
      [['TELEFON', '0542 532 70 46'], ['E-POSTA', 'mehmetacikgoz.software@gmail.com'], ['TEKLİF', 'Formu doldurun, size dönüş yapayım']].forEach(function (r, i) { var y = 290 + i * 88;
        chamfer(g, 54, y, 792, 72, 12); g.fillStyle = 'rgba(255,255,255,.88)'; g.fill(); g.strokeStyle = 'rgba(12,18,32,.1)'; g.lineWidth = 1.5; g.stroke();
        g.fillStyle = AC; g.font = '500 16px "JetBrains Mono", monospace'; g.fillText(r[0], 80, y + 43); g.fillStyle = '#0c1220'; g.font = '500 24px Inter, sans-serif'; g.fillText(r[1], 220, y + 45);
        g.fillStyle = i === 2 ? '#0c1220' : '#e6ebff'; chamfer(g, 786, y + 16, 40, 40, 8); g.fill(); g.fillStyle = i === 2 ? '#fff' : AC; g.font = '600 20px Inter, sans-serif'; g.fillText('→', 796, y + 43); });
    }); }
  };

  function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function cover(g, im, x, y, w, h) { var iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, k = Math.max(w / iw, h / ih), sw = w / k, sh = h / k; g.drawImage(im, (iw - sw) / 2, TH.ink ? 0 : (ih - sh) / 2, sw, sh, x, y, w, h); }
  function trio(f, els) { // açılan sayfadaki gibi üç ekran yan yana, çerçevesiz
    var K = 440, W = Math.round(f.w / S * K), H = Math.round(f.h / S * K), c = document.createElement('canvas'); c.width = W; c.height = H; var g = c.getContext('2d');
    // geniş (masaüstü) görüntüler: ortadaki büyük, yanlardakiler küçük ve arkada, kenarlarından görünür
    var e1 = els[1], genis = (e1.naturalWidth || e1.width) > (e1.naturalHeight || e1.height);
    var spec = genis ? [[0, .66, -.035, 0], [2, .66, .035, 0], [1, .82, 0, 0]] : [[0, .84, -.05, -.3], [2, .84, .05, .3], [1, 1, 0, 0]]; f.lay = [];
    spec.forEach(function (q) { var im = els[q[0]], hh = H * q[1] * .96, ww = hh * (im.naturalWidth || im.width) / (im.naturalHeight || im.height), yan = genis ? W / 2 - 24 - ww / 2 : W * .27, cx = W / 2 + (q[0] === 0 ? -yan : q[0] === 2 ? yan : 0), cy = H / 2 + (q[0] === 1 ? (genis ? H * .03 : 0) : (genis ? -H * .07 : H * .04));
      f.lay.push({ x: (cx - W / 2) / W * f.w, y: -(cy - H / 2) / H * f.h, w: ww / W * f.w, h: hh / H * f.h, r: -q[2] }); // gölge için dünya ölçüsünde konum
      g.save(); g.translate(cx, cy); g.rotate(q[2]); g.shadowColor = 'rgba(11,16,32,.28)'; g.shadowBlur = 26; g.shadowOffsetY = 12; g.fillStyle = '#fff'; var ko = genis ? Math.min(ww, hh) * .035 : ww * .06; rr(g, -ww / 2, -hh / 2, ww, hh, ko); g.fill(); g.shadowColor = 'transparent'; rr(g, -ww / 2, -hh / 2, ww, hh, ko); g.clip(); g.drawImage(im, -ww / 2, -hh / 2, ww, hh); g.restore(); });
    var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
  }
  function device(f, im) { // telefon çerçevesi, tarayıcı penceresi ya da yuvarlak köşeli editör
    var K = 440, W = Math.round(f.w / S * K), H = Math.round(f.h / S * K), c = document.createElement('canvas'); c.width = W; c.height = H; var g = c.getContext('2d');
    if (TH.ink && f.kind === 'web') { g.save(); rr(g, 0, 0, W, H, Math.min(W, H) * .035); g.clip(); cover(g, im, 0, 0, W, H); g.restore(); }
    else if (f.kind === 'phone') {
      var b = Math.round(W * .05), r = W * .13; g.fillStyle = '#10181a'; rr(g, 0, 0, W, H, r); g.fill();
      g.save(); rr(g, b, b, W - 2 * b, H - 2 * b, r - b); g.clip(); cover(g, im, b, b, W - 2 * b, H - 2 * b); g.restore();
    } else if (f.kind === 'web') {
      var bar = Math.round(H * .085); g.save(); rr(g, 0, 0, W, H, W * .02); g.clip(); g.fillStyle = '#eef2f2'; g.fillRect(0, 0, W, bar);
      ['#ff5f57', '#febc2e', '#28c840'].forEach(function (cl, i) { g.fillStyle = cl; g.beginPath(); g.arc(bar * .6 + i * bar * .5, bar / 2, bar * .14, 0, 7); g.fill(); });
      g.fillStyle = '#fff'; rr(g, W * .3, bar * .2, W * .4, bar * .6, bar * .3); g.fill(); g.fillStyle = '#5b6b6d'; g.font = '500 ' + Math.round(bar * .34) + 'px "JetBrains Mono", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('solarsanalmarket.com', W / 2, bar / 2 + 1);
      cover(g, im, 0, bar, W, H - bar); g.restore();
    } else { g.save(); rr(g, 0, 0, W, H, W * .025); g.clip(); g.drawImage(im, 0, 0, W, H); g.restore(); }
    var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
  }
  function drawn(f) { return device(f, DRAW[f.draw](f).image); }

  // ---------- parçacık şekilleri ----------
  function galaxy() { var a = new Float32Array(N * 3); for (var i = 0; i < N; i++) { var arm = i % 3, r = Math.pow(Math.random(), .7) * 9, t = r * .55 + arm * 2.094 + gauss() * .35; a[i * 3] = Math.cos(t) * r; a[i * 3 + 1] = gauss() * .5 + Math.sin(t) * r * .35; a[i * 3 + 2] = Math.sin(t) * r - 3; } return a; }
  function text(lines, W) {
    var c = document.createElement('canvas'), g = c.getContext('2d'), fs = 160, lh = fs * 1.05;
    g.font = '800 ' + fs + 'px Sora, "Arial Black", sans-serif';
    var mw = Math.max.apply(null, lines.map(function (l) { return g.measureText(l).width; }));
    c.width = Math.ceil(mw + 40); c.height = Math.ceil(lh * lines.length + 40);
    g.font = '800 ' + fs + 'px Sora, "Arial Black", sans-serif'; g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    lines.forEach(function (l, i) { g.fillText(l, c.width / 2, 20 + lh * (i + .5)); });
    var d = g.getImageData(0, 0, c.width, c.height).data, pts = [];
    for (var y = 0; y < c.height; y += 2) for (var x = 0; x < c.width; x += 2) if (d[(y * c.width + x) * 4 + 3] > 128) pts.push(x, y);
    var a = new Float32Array(N * 3), sc = W / c.width, M = pts.length / 2 || 1;
    for (var i = 0; i < N; i++) { var j = (Math.random() * M | 0) * 2; a[i * 3] = (pts[j] - c.width / 2) * sc + gauss() * .015; a[i * 3 + 1] = -(pts[j + 1] - c.height / 2) * sc + 1 + gauss() * .015; a[i * 3 + 2] = 3 + gauss() * .1; }
    return a;
  }
  function system() { // ekranların çevresinde ve arkasında seyrek kod tozu
    var a = new Float32Array(N * 3);
    for (var i = 0; i < N; i++) {
      var th = Math.random() * Math.PI * 2, rad = rnd(R + 1.6, R + 8), h = gauss() * 3.4;
      a[i * 3] = Math.cos(th) * rad; a[i * 3 + 1] = h; a[i * 3 + 2] = Math.min(Math.sin(th) * rad, 1.5);
    }
    return a;
  }
  var shapes = {};
  function build() { shapes.galaxy = galaxy(); shapes.system = system(); }
  build();

  // ---------- kod karakteri parçacıkları ----------
  var GL = '01{}<>/;=#', atlas = document.createElement('canvas'); atlas.width = 640; atlas.height = 64;
  function drawAtlas() { var g = atlas.getContext('2d'); g.clearRect(0, 0, 640, 64); g.fillStyle = '#fff'; g.font = '600 46px "JetBrains Mono", ui-monospace, monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (var i = 0; i < 10; i++) g.fillText(GL[i], i * 64 + 32, 34); }
  drawAtlas(); var atex = new T.CanvasTexture(atlas);
  var pos = new Float32Array(shapes.galaxy), tgt = shapes.galaxy, spd = new Float32Array(N), col = new Float32Array(N * 3), sz = new Float32Array(N), gly = new Float32Array(N);
  for (var i = 0; i < N; i++) { var q = Math.random(), c = q < .1 ? TH.ac : q < .7 ? TH.g1 : TH.g2; col.set(c, i * 3); spd[i] = rnd(.03, .07); sz[i] = rnd(2.6, 3.7); gly[i] = Math.floor(Math.random() * 10); }
  var geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.BufferAttribute(pos, 3).setUsage(T.DynamicDrawUsage));
  geo.setAttribute('aColor', new T.BufferAttribute(col, 3)); geo.setAttribute('aSize', new T.BufferAttribute(sz, 1)); geo.setAttribute('aG', new T.BufferAttribute(gly, 1));
  var uni = { uTime: { value: 0 }, uPix: { value: renderer.getPixelRatio() }, uMouse: { value: new T.Vector3(99, 99, 0) }, uMR: { value: mob ? 0 : 1.1 }, uTex: { value: atex }, uAc: { value: new T.Vector3(TH.ac[0], TH.ac[1], TH.ac[2]) } };
  var pgroup = new T.Group(); scene.add(pgroup);
  pgroup.add(new T.Points(geo, new T.ShaderMaterial({
    uniforms: uni, transparent: true, depthWrite: false, blending: T.NormalBlending,
    vertexShader: [
      'attribute vec3 aColor; attribute float aSize; attribute float aG; uniform float uTime, uPix, uMR; uniform vec3 uMouse, uAc; varying vec3 vC; varying float vA; varying float vG;',
      'void main(){ vec3 p = position + vec3(sin(uTime*.7+position.y*1.9), cos(uTime*.6+position.x*1.4), sin(uTime*.5+position.z*1.2))*.025;',
      ' vec4 wp = modelMatrix*vec4(p,1.); vec2 d = wp.xy-uMouse.xy; float f = uMR > 0. ? smoothstep(uMR, 0., length(d)) : 0.;',
      ' wp.xy += normalize(d+1e-4)*f*.5;',
      ' vec4 mv = viewMatrix*wp; gl_Position = projectionMatrix*mv; gl_PointSize = aSize*uPix*28./-mv.z;',
      ' float depth = clamp((wp.z+6.)/10., .25, 1.); vC = mix(aColor, uAc, f); vA = (.36+.6*f)*depth; vG = aG; }'
    ].join('\n'),
    fragmentShader: 'uniform sampler2D uTex; varying vec3 vC; varying float vA; varying float vG; void main(){ float a = texture2D(uTex, vec2((vG + gl_PointCoord.x)/10., 1.-gl_PointCoord.y)).a; if(a<.05) discard; gl_FragColor = vec4(vC, a*vA*.75); }'
  })));

  // ---------- merkez, bağlantılar, paketler, yörünge ----------
  var hub = new T.Group(); group.add(hub);
  var dc = document.createElement('canvas'); dc.width = dc.height = 64; (function (g) { var gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, '#fff'); gr.addColorStop(.45, 'rgba(255,255,255,.95)'); gr.addColorStop(.55, 'rgba(255,255,255,.25)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); })(dc.getContext('2d'));
  var dot = new T.CanvasTexture(dc);
  var ORB = -1.75 * S - (mob ? .1 : .2);
  var orbit = new T.LineLoop(new T.BufferGeometry().setFromPoints(Array.from({ length: 180 }, function (_, k) { var a = k / 180 * Math.PI * 2; return new T.Vector3(Math.sin(a) * R, ORB, Math.cos(a) * R); })), new T.LineBasicMaterial({ color: TH.ach, transparent: true, opacity: .2, depthWrite: false }));
  hub.add(orbit);
  var sp = [], core = new T.Vector3(0, ORB, 0);
  SCR.forEach(function (f) { sp.push(core.x, core.y, core.z, f.x, -f.h / 2, f.z); });
  var spokes = new T.LineSegments(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(sp, 3)), new T.LineBasicMaterial({ color: 0x56706f, transparent: true, opacity: .2, depthWrite: false }));
  hub.add(spokes);
  hub.add(new T.Points(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute([0, ORB, 0], 3)), new T.PointsMaterial({ color: TH.ach, size: .32, map: dot, transparent: true, opacity: .95, depthWrite: false })));
  var NP = 36, pk = [], ppos = new Float32Array(NP * 3), pgeo = new T.BufferGeometry(); pgeo.setAttribute('position', new T.BufferAttribute(ppos, 3).setUsage(T.DynamicDrawUsage));
  for (var p = 0; p < NP; p++) pk.push({ s: p % n, t: Math.random(), v: rnd(.25, .6), orb: p % 3 === 0, a: Math.random() * 6.28 });
  hub.add(new T.Points(pgeo, new T.PointsMaterial({ color: TH.ach, size: .11, map: dot, transparent: true, opacity: .95, depthWrite: false })));
  if (TH.fut) { // holografik platform: halkalar ve kadran çizgileri
    var envC = document.createElement('canvas'); envC.width = 512; envC.height = 256; (function (g) { var gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.45, '#dfe8f5'); gr.addColorStop(.55, '#c7d3e6'); gr.addColorStop(1, '#8b97b0'); g.fillStyle = gr; g.fillRect(0, 0, 512, 256); [['#bfeaff', 60], ['#e2d6ff', 250], ['#ffd6ec', 420]].forEach(function (c) { g.fillStyle = c[0]; g.fillRect(c[1], 70, 50, 60); }); g.fillStyle = '#fff'; g.fillRect(300, 40, 90, 50); })(envC.getContext('2d'));
    var envT = new T.CanvasTexture(envC); envT.mapping = T.EquirectangularReflectionMapping; envT.colorSpace = T.SRGBColorSpace;
    var pmg = new T.PMREMGenerator(renderer); scene.environment = pmg.fromEquirectangular(envT).texture; pmg.dispose();
    var ringM = new T.LineBasicMaterial({ color: TH.ach, transparent: true, opacity: .18, depthWrite: false });
    [R - 1.2, R + .9, R + 1.6].forEach(function (rr, j) { hub.add(new T.LineLoop(new T.BufferGeometry().setFromPoints(Array.from({ length: 160 }, function (_, k) { var a = k / 160 * Math.PI * 2; return new T.Vector3(Math.sin(a) * rr, ORB, Math.cos(a) * rr); })), j === 1 ? new T.LineDashedMaterial({ color: TH.ach, transparent: true, opacity: .3, dashSize: .12, gapSize: .1, depthWrite: false }) : ringM)); });
    hub.children[hub.children.length - 2].computeLineDistances();
    var tk = []; for (var q = 0; q < 120; q++) { var a = q / 120 * Math.PI * 2, l = q % 10 === 0 ? .32 : .12, r0 = R + .25; tk.push(Math.sin(a) * r0, ORB, Math.cos(a) * r0, Math.sin(a) * (r0 + l), ORB, Math.cos(a) * (r0 + l)); }
    hub.add(new T.LineSegments(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(tk, 3)), new T.LineBasicMaterial({ color: 0x0c1220, transparent: true, opacity: .22, depthWrite: false })));
  }
  hub.visible = false;
  if (TH.ink) pgroup.visible = false;

  // ---------- ekran yüzeyleri ----------
  // gerçek ışık: yumuşak gölgeler zemine düşer, cihazların kalınlığı var
  scene.add(new T.HemisphereLight(0xffffff, 0xcfc8bb, 1.1));
  var sun = new T.DirectionalLight(0xfff6ea, 2.2); sun.position.set(-5, 10, 8); sun.castShadow = true;
  sun.shadow.mapSize.set(mob ? 1024 : 1536, mob ? 1024 : 1536); sun.shadow.radius = 6; sun.shadow.bias = -.0006;
  var sc = sun.shadow.camera; sc.left = -10; sc.right = 10; sc.top = 10; sc.bottom = -10; sc.near = 1; sc.far = 40; scene.add(sun, sun.target);
  var FLOOR = -1.75 * S - (mob ? .1 : .2) - .02;
  var floor = new T.Mesh(new T.CircleGeometry(R + 6, 64), new T.ShadowMaterial({ color: TH.sh, opacity: 0, transparent: true, depthWrite: false }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = FLOOR; floor.receiveShadow = true; group.add(floor);

  // ---------- derinlik: ufka uzanan ışık ızgarası, uzak ışık sütunları, zemin yansıması ----------
  var ac3 = new T.Color(TH.ach);
  var grid = new T.Mesh(new T.PlaneGeometry(140, 140, 1, 1), new T.ShaderMaterial({
    transparent: true, depthWrite: false, extensions: { derivatives: true },
    uniforms: { uA: { value: 0 }, uTime: uni.uTime, uC: { value: ac3 }, uFut: { value: TH.fut ? 1 : 0 }, uR: { value: R }, uCam: { value: cam.position } },
    vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }',
    fragmentShader: [
      'uniform float uA, uTime, uFut, uR; uniform vec3 uC, uCam; varying vec3 vW;',
      'float ln(vec2 p, float s){ vec2 g = abs(fract(p/s-.5)-.5)/fwidth(p/s); return 1.-min(min(g.x,g.y),1.); }',
      'void main(){ vec2 p = vW.xz + vec2(0., -uTime*.35);',
      ' float a = ln(p, 1.)*.3 + ln(p, 5.)*.85;',
      ' float d = length(vW.xz - uCam.xz); float far = smoothstep(34., 8., d);',
      ' float r = length(vW.xz); float near = smoothstep(uR-1.6, uR+2.4, r)*.75+.25;',
      ' vec3 holo = mix(mix(vec3(.33,.78,1.), vec3(.55,.45,1.), smoothstep(-14.,0.,vW.x)), vec3(1.,.5,.8), smoothstep(0.,14.,vW.x));',
      ' vec3 c = mix(uC, holo, uFut*.55);',
      ' float glow = exp(-abs(d-24.)*.12)*.10*uFut;',
      ' gl_FragColor = vec4(c, clamp(a*far*near*.42 + glow*far, 0., 1.)*uA); }'
    ].join('\n')
  }));
  grid.rotation.x = -Math.PI / 2; grid.renderOrder = -1; scene.add(grid); if (TH.ink) grid.visible = false;
  // cam platform: halkanın oturduğu kalın, ışıklı kenarlı disk
  // imza temasında platform, bölüm sayfalarındaki krem kâğıt katmanıdır: mat krem disk, ince açık gri kenar (kullanıcı isteği 11.12.2026)
  var plat = new T.Group(); group.add(plat);
  var PH = TH.ink ? .16 : .32, pR = R + 1.1;
  var pm = TH.ink ? new T.MeshStandardMaterial({ color: 0xfffdf8, roughness: .95, metalness: 0, transparent: true, opacity: 0, depthWrite: false }) : TH.fut ? new T.MeshPhysicalMaterial({ color: 0xf3f6fc, metalness: .25, roughness: .18, clearcoat: 1, clearcoatRoughness: .1, iridescence: .7, iridescenceIOR: 1.3, transparent: true, opacity: 0, depthWrite: false })
    : new T.MeshStandardMaterial({ color: TH.fog, metalness: .2, roughness: .4, transparent: true, opacity: 0, depthWrite: false });
  var disc = new T.Mesh(new T.CylinderGeometry(pR, pR - (TH.ink ? .06 : .18), PH, 160, 1, false), pm); disc.position.y = FLOOR - PH / 2 - .006; disc.receiveShadow = !TH.ink; plat.add(disc);
  // kâğıt platformda gölgeyi yalnızca zemin katmanı çizer (çift gölge olmasın), kâğıdın üstüne düşsün
  if (TH.ink) { disc.renderOrder = -1; floor.renderOrder = 1; }
  var rimC = TH.ink ? [0xc4c9d3, 0xd5d9e0] : TH.fut ? [0x3d5afe, 0xff8fc8] : [TH.ach, TH.ach], rims = [];
  (TH.ink ? [[pR, FLOOR - .004, .014, rimC[0], .9], [pR - .06, FLOOR - PH - .006, .012, rimC[1], .6]]
    : [[pR, FLOOR - .004, .028, rimC[0], .85], [pR - .18, FLOOR - PH - .006, .02, rimC[1], .55], [pR - .55, FLOOR - .002, .012, rimC[0], .35]]).forEach(function (r) {
    var tm = new T.Mesh(new T.TorusGeometry(r[0], r[2], 8, 200), new T.MeshBasicMaterial({ color: r[3], transparent: true, opacity: 0, depthWrite: false }));
    tm.rotation.x = Math.PI / 2; tm.position.y = r[1]; tm.userData.o = r[4]; plat.add(tm); rims.push(tm);
  });
  // kenarda ölçek çentikleri: halka dönünce platformun döndüğü görülür
  var nk = []; for (var q = 0; q < 72; q++) { var a = q / 72 * Math.PI * 2, big = q % 6 === 0, y0 = FLOOR - .02, y1 = FLOOR - (big ? PH * .85 : PH * .4); nk.push(Math.sin(a) * pR, y0, Math.cos(a) * pR, Math.sin(a) * pR, y1, Math.cos(a) * pR); }
  var notch = new T.LineSegments(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(nk, 3)), new T.LineBasicMaterial({ color: 0x0c1220, transparent: true, opacity: 0, depthWrite: false })); plat.add(notch); if (TH.ink) notch.visible = false;
  // ışık koridoru: arkaya doğru küçülen yarım halka kapılar, sırayla nabız atar
  var gates = new T.Group(); scene.add(gates); if (TH.ink) gates.visible = false;
  var GC = TH.ink ? [0x2340d8, 0x0b1020, 0x2340d8, 0x5a6b9a, 0x2340d8, 0x0b1020] : TH.fut ? [0x5ac8ff, 0x8a7dff, 0xff8fc8, 0x3d5afe, 0x5ac8ff, 0x8a7dff] : [TH.ach];
  for (var gk = 0; gk < 6; gk++) {
    var gm = new T.Mesh(new T.TorusGeometry(mob ? 6.2 : 10.5, .03, 8, 120, Math.PI), new T.MeshBasicMaterial({ color: GC[gk % GC.length], transparent: true, opacity: 0, depthWrite: false, fog: false }));
    gm.position.z = -5 - gk * 5.5; gm.userData.k = gk; gm.userData.o = .5 * Math.pow(.8, gk); gates.add(gm);
  }
  // merkezde ışık çekirdeği
  var coreB = new T.Mesh(new T.CylinderGeometry(.08, .32, 3.2, 24, 1, true), new T.MeshBasicMaterial({ color: TH.ach, transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending }));
  coreB.position.y = FLOOR + 1.6; group.add(coreB); if (TH.ink) coreB.visible = false;
  // uzak ışık sütunları: ölçek ve derinlik hissi verir
  var bc = document.createElement('canvas'); bc.width = 32; bc.height = 256; (function (g) { var gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.55, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,1)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 256); g.globalCompositeOperation = 'destination-in'; var hx = g.createLinearGradient(0, 0, 32, 0); hx.addColorStop(0, 'rgba(0,0,0,0)'); hx.addColorStop(.5, 'rgba(0,0,0,1)'); hx.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = hx; g.fillRect(0, 0, 32, 256); })(bc.getContext('2d'));
  var btex = new T.CanvasTexture(bc), beams = new T.Group(); scene.add(beams); if (TH.ink) beams.visible = false;
  var BC = TH.ink ? [0x2340d8, 0x5a6b9a] : TH.fut ? [0x5ac8ff, 0x8a7dff, 0xff8fc8, 0x3d5afe] : [TH.ach];
  for (var b = 0; b < (mob ? 8 : 14); b++) {
    var bx = (b % 2 ? 1 : -1) * rnd(R + 3.5, 22), bz = -rnd(3, 13), bh = rnd(3, 9);
    var bm = new T.Mesh(new T.PlaneGeometry(rnd(.18, .45), bh), new T.MeshBasicMaterial({ map: btex, color: BC[b % BC.length], transparent: true, opacity: 0, depthWrite: false, fog: false }));
    bm.position.set(bx, bh / 2, bz); bm.userData.o = rnd(.22, .45); bm.userData.v = rnd(.4, 1.2); beams.add(bm);
  }
  // zemin yansıması: her ekranın soluk, aşağı doğru sönen ayna görüntüsü
  var rc = document.createElement('canvas'); rc.width = 4; rc.height = 128; (function (g) { var gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, '#000'); gr.addColorStop(.62, '#000'); gr.addColorStop(1, '#fff'); g.fillStyle = gr; g.fillRect(0, 0, 4, 128); })(rc.getContext('2d'));
  var rfade = new T.CanvasTexture(rc), refl = [];
  function body(f) { // yuvarlak köşeli, kenarı pahlı gövde
    var bw = f.w + (f.kind === 'phone' ? .02 : .08) * S, bh = f.h + (f.kind === 'phone' ? .02 : .08) * S, r = TH.ink ? Math.min(bw, bh) * .035 : f.kind === 'phone' ? bw * .14 : .07 * S, sh = new T.Shape(), x = -bw / 2, y = -bh / 2;
    sh.moveTo(x + r, y); sh.lineTo(x + bw - r, y); sh.quadraticCurveTo(x + bw, y, x + bw, y + r); sh.lineTo(x + bw, y + bh - r); sh.quadraticCurveTo(x + bw, y + bh, x + bw - r, y + bh); sh.lineTo(x + r, y + bh); sh.quadraticCurveTo(x, y + bh, x, y + bh - r); sh.lineTo(x, y + r); sh.quadraticCurveTo(x, y, x + r, y);
    var d = TH.ink ? .03 * S : f.kind === 'phone' ? .09 * S : .06 * S, g = new T.ExtrudeGeometry(sh, { depth: d, bevelEnabled: true, bevelThickness: .018, bevelSize: .018, bevelSegments: 3, curveSegments: 10 }); g.translate(0, 0, -d - .022);
    var m = TH.ink ? new T.MeshStandardMaterial({ color: f.kind === 'phone' ? 0x10141f : 0xfffdf8, roughness: f.kind === 'phone' ? .45 : .85, metalness: f.kind === 'phone' ? .3 : 0, transparent: true, opacity: 0 }) : TH.fut ? new T.MeshPhysicalMaterial({ color: f.kind === 'web' ? 0xf2f4f8 : 0xdfe5ee, metalness: .85, roughness: .2, iridescence: 1, iridescenceIOR: 1.35, iridescenceThicknessRange: [180, 520], clearcoat: 1, clearcoatRoughness: .15, transparent: true, opacity: 0 }) : new T.MeshStandardMaterial({ color: f.kind === 'web' ? 0xd7d9d6 : 0x22282a, metalness: f.kind === 'web' ? .55 : .35, roughness: f.kind === 'web' ? .38 : .42, transparent: true, opacity: 0 });
    var me = new T.Mesh(g, m); me.castShadow = true; if (TH.ink && f.kind === 'trio') me.visible = false; return me;
  }
  var planes = [], bodies = [], holds = [], starG = [], stT = null, duoM = [], duoPick = [];
  // ekranın yanındaki bağımsız katmanlar (ikilide telefon, üçlüde yan telefonlar): üzerine gelince kendi yönlerine açılırlar
  var parcalar = [];
  function oran(im) { var w = im.naturalWidth || +im.getAttribute('width') || 390, h = im.naturalHeight || +im.getAttribute('height') || 844; return w / h; }
  function yukle(im, fn) { if (im.complete && im.naturalWidth) fn(); else im.addEventListener('load', fn, { once: true }); }
  function kartTex(im, w, h) { // çerçevesiz, beyaz zeminli yuvarlak köşeli ekran (uygulama görüntüleri)
    var K = 700, W = Math.round(w / S * K), H = Math.round(h / S * K), c = document.createElement('canvas'); c.width = W; c.height = H; var g = c.getContext('2d');
    g.fillStyle = '#fff'; rr(g, 0, 0, W, H, W * .06); g.fill(); g.save(); rr(g, 0, 0, W, H, W * .06); g.clip(); cover(g, im, 0, 0, W, H); g.restore();
    var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
  }
  function parca(i, hold, im, w, h, telefon, x, y, z, rz, ac, sira) {
    var mt = new T.MeshBasicMaterial({ transparent: true, opacity: 0, alphaTest: .02, depthWrite: false }), me = new T.Mesh(new T.PlaneGeometry(w, h), mt);
    me.position.set(x, y, z); me.rotation.z = rz; me.renderOrder = sira; me.userData.i = i; hold.add(me); duoPick.push(me);
    var gc = new T.Mesh(new T.BoxGeometry(w * .96, h * .96, .05 * S), golgeM); gc.position.z = -.04; gc.castShadow = true; me.add(gc); // kendi gölgesi
    yukle(im, function () { mt.map = telefon ? device({ w: w * 2, h: h * 2, kind: 'phone' }, im) : kartTex(im, w, h); mt.needsUpdate = true; });
    (parcalar[i] = parcalar[i] || []).push({ m: me, x: x, y: y, z: z, dx: ac.dx, dy: ac.dy, dz: ac.dz, ry: ac.ry });
  }
  // masaüstü + telefon ikilisi ayrılınca toplam genişliği (sığdırma hesabı için)
  var ikiliW = SCR.reduce(function (m, f) { return f.kind === 'duo' ? Math.max(m, f.w * 1.45) : f.kind === 'trio' ? Math.max(m, f.w * 1.3) : m; }, 0);
  // üç telefonlu ekranlar (PatiBlok, Stick & Step): her telefon için ayrı, görünmez ama gölge düşüren ince gövde
  var golgeM = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
  function telGolgesi(f, hold) {
    if (!f.lay || !hold || f.golge) return; f.golge = true;
    f.lay.forEach(function (p) { var d = .04 * S, m = new T.Mesh(new T.BoxGeometry(p.w, p.h, d), golgeM);
      m.position.set(p.x, p.y, -d / 2 - .02); m.rotation.z = p.r; m.castShadow = true; hold.add(m); });
  }
  // gerçek işler: ekranın sol üst köşesinin üstünde '● Gerçek proje · Canlıda' rozeti (ekran içeriğini kapatmaz)
  var rozetM = [];
  function rozetTex(r) {
    var c = document.createElement('canvas'), g = c.getContext('2d'), fs = 30, px = 22, dot = 11, f1 = '600 ' + fs + 'px Inter, sans-serif', f2 = '400 ' + fs + 'px Inter, sans-serif', t1 = r[2] || 'Gerçek proje', t2 = '  ·  ' + r[0]; // rozet: [ikinci yazı, nokta rengi, (isteğe bağlı) ilk yazı]
    g.font = f1; var w1 = g.measureText(t1).width; g.font = f2; var w2 = g.measureText(t2).width;
    c.width = Math.ceil(px * 2 + dot * 2 + 14 + w1 + w2); c.height = 64;
    g.fillStyle = '#0b1020'; rr(g, 0, 0, c.width, c.height, 18); g.fill();
    g.fillStyle = r[1]; g.beginPath(); g.arc(px + dot, 32, dot, 0, 7); g.fill();
    g.globalAlpha = .35; g.beginPath(); g.arc(px + dot, 32, dot + 5, 0, 7); g.fill(); g.globalAlpha = 1;
    g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.font = f1; var x = px + dot * 2 + 14; g.fillText(t1, x, 34);
    g.fillStyle = '#c3cbe0'; g.font = f2; g.fillText(t2, x + w1, 34);
    var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.userData = { a: c.width / c.height }; return t;
  }
  function starTex() { // beyaz dolgu, kalın koyu kontur, altta hafif gölge
    if (stT) return stT; var c = document.createElement('canvas'); c.width = c.height = 128; var g = c.getContext('2d');
    g.save(); g.translate(0, 6); star(g, 64, 66, 52, 'rgba(11,16,32,.22)', 'rgba(11,16,32,.22)', 7); g.restore();
    star(g, 64, 64, 52, '#ffffff', '#0b1020', 7);
    var hl = g.createLinearGradient(0, 20, 0, 100); hl.addColorStop(0, 'rgba(255,255,255,0)'); hl.addColorStop(1, 'rgba(190,200,230,.45)'); star(g, 64, 64, 48, hl, null, 0);
    stT = new T.CanvasTexture(c); stT.colorSpace = T.SRGBColorSpace; stT.anisotropy = 8; return stT;
  }
  SCR.forEach(function (f, i) {
    var m = new T.MeshBasicMaterial({ transparent: true, opacity: 0, alphaTest: .02, depthWrite: false });
    if (f.draw) m.map = drawn(f);
    else if (f.kind === 'trio') { // üç telefon: ortadaki bu yüzey, yanlardakiler ayrı katman (aşağıda); üzerine gelince açılırlar
      var e1 = document.querySelectorAll(f.imgs)[1]; yukle(e1, function () { m.map = kartTex(e1, f.h * .96 * oran(e1), f.h * .96); m.needsUpdate = true; });
    }
    else if (f.kind === 'duo') { // tasarım: masaüstü görüntüsü (bu yüzey) + sağında telefon görüntüsü (aşağıda ayrı katman)
      var de = document.querySelectorAll(f.imgs); yukle(de[0], function () { m.map = device({ w: f.w * 1.6, h: f.h * 1.6, kind: 'web' }, de[0]); m.needsUpdate = true; });
    }
    else { var el = document.querySelector(f.img); if (el) { var go = function () { m.map = device(f, el); m.needsUpdate = true; }; if (el.complete && el.naturalWidth) go(); else el.addEventListener('load', go, { once: true }); } }
    var hold = new T.Object3D(); hold.position.set(f.x, 0, f.z); hold.rotation.y = f.a; group.add(hold); holds.push(hold);
    var pl = new T.Mesh(new T.PlaneGeometry(f.w, f.h), m); pl.userData.i = i; pl.renderOrder = 2; hold.add(pl); planes.push(pl);
    var bd = body(f); hold.add(bd); bodies.push(bd); telGolgesi(f, hold);
    if (f.kind === 'duo') {
      // telefon görüntüsü masaüstünün sağ alt köşesine biraz biner, biraz önde durur; ikili ortalansın diye masaüstü hafif sola kayar
      var dt2 = document.querySelectorAll(f.imgs)[1], tph = f.h * .9, tpw = tph * (390 / 844);
      f.plx = -tpw * .32; f.pdx = -.18 * S; pl.position.x = bd.position.x = f.plx;
      parca(i, hold, dt2, tpw, tph, true, f.plx + f.w / 2 + tpw * .12, -f.h / 2 + tph / 2 - .12 * S, .18 * S, 0, { dx: .42 * S, dy: .1 * S, dz: .34 * S, ry: -.2 }, 4);
    }
    if (f.kind === 'trio') {
      // ortadaki telefon bu yüzey; yanlardakiler biraz küçük, arkada ve hafif eğik. Üzerine gelince dışa açılıp ortaya dönerler.
      var te = document.querySelectorAll(f.imgs), ch = f.h * .96, cw = ch * oran(te[1]);
      pl.geometry.dispose(); pl.geometry = new T.PlaneGeometry(cw, ch);
      var gc = new T.Mesh(new T.BoxGeometry(cw * .96, ch * .96, .04 * S), golgeM); gc.position.z = -.04; gc.castShadow = true; pl.add(gc);
      [[0, -1], [2, 1]].forEach(function (k) { var im = te[k[0]], sh = f.h * .84 * .96, sw = sh * oran(im), yon = k[1];
        parca(i, hold, im, sw, sh, false, yon * f.w * .27, -f.h * .04, -.06 * S, -yon * .05, { dx: yon * .34 * S, dy: 0, dz: -.04 * S, ry: -yon * .24 }, 1); });
    }
    if (f.rozet) {
      var rt = rozetTex(f.rozet), rh = .24 * S, rw = rh * rt.userData.a;
      var rmz = new T.Mesh(new T.PlaneGeometry(rw, rh), new T.MeshBasicMaterial({ map: rt, transparent: true, opacity: 0, depthWrite: false }));
      rmz.position.set((f.plx || 0) - f.w / 2 + rw / 2, f.h / 2 + rh * .95, .02); rmz.renderOrder = 3; hold.add(rmz); rozetM[i] = rmz;
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { rmz.material.map = rozetTex(f.rozet); rmz.material.needsUpdate = true; }); // Inter yüklenince yeniden çiz
    }
    if (f.stars) {
      var sg = new T.Group(), ss = (mob ? .3 : .34) * S, gap = ss * 1.12; sg.position.set(0, f.h / 2 + ss * 1.75, .02); hold.add(sg); starG[i] = sg;
      for (var si = 0; si < 5; si++) { var sm = new T.Mesh(new T.PlaneGeometry(ss, ss), new T.MeshBasicMaterial({ map: starTex(), transparent: true, opacity: 0, depthWrite: false })); sm.position.x = (si - 2) * gap; sm.renderOrder = 3; sg.add(sm); }
    }
    var rm = new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide, alphaMap: rfade });
    var rp = new T.Mesh(pl.geometry, rm); rp.scale.y = -1; rp.position.y = 2 * FLOOR; hold.add(rp); refl.push(rp);
  });

  // ---------- arayüz ----------
  var focus = 0, dragOff = 0, opened = -1, shown = false, dockHov = -1, popv = SCR.map(function () { return 0; }), HOVER = matchMedia('(hover: hover) and (pointer: fine)').matches, camL = new T.Vector3(), camP = new T.Vector3(), camF = new T.Vector3(), popD = SCR.map(function () { return false; });
  var cap = document.getElementById('cap'), capN = document.getElementById('capN'), capT = document.getElementById('capT'), capS = document.getElementById('capS');
  var dock = [].slice.call(document.querySelectorAll('#dock a')), panels = SCR.map(function (f) { return document.getElementById(f.id); });
  function idx() { return ((focus % n) + n) % n; }
  function pad(k) { return (k < 10 ? '0' : '') + k; }
  function ui() {
    var k = idx(), f = SCR[k];
    capN.textContent = (TH.fut && !TH.ink ? 'MODÜL ' : '') + pad(k + 1) + ' / ' + pad(n); capT.textContent = f.ad; capS.textContent = f.alt;
    var rl = document.getElementById('retiL'); if (rl) rl.textContent = 'HEDEF ' + pad(k + 1) + ' · ' + f.ad.toLocaleUpperCase('tr');
    cap.classList.remove('flip'); void cap.offsetWidth; cap.classList.add('flip');
    dock.forEach(function (a, q) { a.classList.toggle('on', q === k); if (q === k) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    // menü çubuğu kaydırılabiliyorsa seçili sekme ortaya gelsin (telefonda okla ya da halkayı çevirince de görünür kalır)
    var dk = dock[k] && dock[k].parentNode;
    if (dk && dk.scrollWidth > dk.clientWidth + 2) dk.scrollTo({ left: dock[k].offsetLeft - (dk.clientWidth - dock[k].offsetWidth) / 2, behavior: 'smooth' });
  }
  function goTo(k) { // en kısa yoldan k. ekrana dön
    var d = ((k - idx()) % n + n) % n; if (d > n / 2) d -= n; focus += d; ui();
  }
  function step(d) { if (opened >= 0) return; focus += d; ui(); }

  // ---------- inceleme: öndeki ekran büyüyüp tam sayfa olur ----------
  var RV = '.st-hero .eyebrow,.proj-title,.st-lead,.facts,.st-btns,.ph,.win,.st-h,.st-cards li,.st-gal figure,.tech,.st-end,.page .eyebrow,.page h2,.page .tile,.page .sub-h,.sv,.flow,.flow li,.quote-l,.quote-form';
  panels.forEach(function (pnl) { if (pnl) [].forEach.call(pnl.querySelectorAll(RV), function (el) { el.classList.add('rv'); }); });
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    var q = 0; es.forEach(function (e) { if (!e.isIntersecting) return; var el = e.target; el.style.transitionDelay = (q++ * 90) + 'ms'; el.classList.add('shw'); io.unobserve(el); });
  }, { threshold: .12 }) : null;
  function reveal(pnl) { [].forEach.call(pnl.querySelectorAll('.rv'), function (el) { if (io) io.observe(el); else el.classList.add('shw'); }); }
  function unreveal(pnl) { [].forEach.call(pnl.querySelectorAll('.rv'), function (el) { if (io) io.unobserve(el); el.classList.remove('shw'); el.style.transitionDelay = ''; }); }
  function clipFrom(k) { // öndeki ekranın ekrandaki dikdörtgeni; görünmüyorsa ortada küçük bir kutu
    var pl = planes[k], g = pl.geometry.parameters, w = g.width / 2 * pl.scale.x, h = g.height / 2 * pl.scale.y, x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, v = new T.Vector3();
    var rel = Math.abs(norm(SCR[k].a + group.rotation.y));
    if (rel < .35 || popv[k] > .3) {
      pl.updateWorldMatrix(true, false);
      [[-w, -h], [w, -h], [w, h], [-w, h]].forEach(function (c) { v.set(c[0] / pl.scale.x, c[1] / pl.scale.y, 0).applyMatrix4(pl.matrixWorld).project(cam); var X = (v.x + 1) / 2 * innerWidth, Y = (1 - v.y) / 2 * innerHeight; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); });
    } else { x0 = innerWidth * .35; x1 = innerWidth * .65; y0 = innerHeight * .3; y1 = innerHeight * .7; }
    function c(n) { return Math.max(0, Math.round(n)) + 'px'; }
    return 'inset(' + c(y0) + ' ' + c(innerWidth - x1) + ' ' + c(innerHeight - y1) + ' ' + c(x0) + ' round 18px)';
  }
  var FULL = 'inset(0px 0px 0px 0px round 0px)', revT = 0, closeT = 0, openedAt = 0;
  function open(k) {
    if (SCR[k] && SCR[k].href) { location.href = SCR[k].href; return; } // örnek siteler kendi sayfasında açılır
    if (opened === k) return; var pnl = panels[k]; if (!pnl) return;
    clearTimeout(revT); clearTimeout(closeT);
    var swap = opened >= 0;
    panels.forEach(function (o) { if (o && o !== pnl && o.classList.contains('open')) { o.classList.remove('open', 'closing'); o.style.clipPath = ''; unreveal(o); } });
    pnl.classList.remove('closing'); unreveal(pnl);
    var from = swap ? FULL : clipFrom(k);
    if (idx() !== k) goTo(k);
    opened = k; openedAt = performance.now(); root.classList.add('panel-open');
    pnl.style.transition = 'none'; pnl.style.clipPath = from; pnl.classList.add('open'); pnl.scrollTop = 0; void pnl.offsetWidth;
    pnl.style.transition = ''; pnl.style.clipPath = FULL;
    revT = setTimeout(function () { reveal(pnl); }, swap ? 80 : 480);
    setTimeout(function () { pnl.focus({ preventScroll: true }); }, 60);
  }
  function close() {
    if (opened < 0) return; var k = opened, pnl = panels[k]; opened = -1; clearTimeout(revT);
    root.classList.remove('panel-open'); pnl.classList.add('closing'); pnl.style.clipPath = clipFrom(k);
    closeT = setTimeout(function () { pnl.classList.remove('open', 'closing'); pnl.style.clipPath = ''; unreveal(pnl); }, 700);
  }
  panels.forEach(function (pnl, k) {
    if (!pnl) return;
    pnl.scrollIntoView = function () { open(k); }; // ⌘K menüsü ve bağlantılar sayfayı açsın
    var x = pnl.querySelector('.panel-x'); if (x) x.addEventListener('click', function () { close(); });
  });
  // solar sayfası: aşağı kaydırdıkça kartlar iskambil gibi yer değiştirir (önce ana sayfa, sonra güneşten prize)
  var deck = document.querySelector('#solar .st-deck');
  if (deck) {
    var cA = deck.querySelector('.c-a'), cB = deck.querySelector('.c-b'), hint = deck.querySelector('.st-hint');
    var ease = function (x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
    var dk = function () {
      var r = deck.getBoundingClientRect(), max = deck.offsetHeight - innerHeight, p = max > 0 ? Math.min(1, Math.max(0, -r.top / max)) : 0, q = ease(p), up = Math.sin(q * Math.PI);
      // A (ana sayfa) önde başlar, sola fırlatılır ve arkaya geçer; B (güneşten prize) sağdan kalkıp öne oturur
      cA.style.translate = (-3 * up - 5 * q) + '% ' + (34 * up * (innerWidth > 1000 ? 1 : .25) - 9 * q) + '%'; cA.style.rotate = (-2 - 14 * up - 3 * q) + 'deg'; cA.style.scale = String(1 - .07 * q);
      cB.style.translate = (5 * (1 - q) + 30 * up) + '% ' + (-9 * (1 - q) - 22 * up) + '%'; cB.style.rotate = (5 * (1 - q) + 12 * up + 1 * q) + 'deg'; cB.style.scale = String(.93 + .07 * q);
      cA.style.zIndex = q < .5 ? 2 : 1; cB.style.zIndex = q < .5 ? 1 : 2; cA.style.filter = 'brightness(' + (1 - .08 * q) + ')'; cB.style.filter = 'brightness(' + (.92 + .08 * q) + ')';
      if (hint) hint.style.opacity = String(Math.max(0, 1 - p * 5));
    };
    if (panels[2]) panels[2].addEventListener('scroll', dk, { passive: true });
    addEventListener('scroll', dk, { passive: true }); addEventListener('resize', dk); dk();
  }
  dock.forEach(function (a, q) { a.addEventListener('mouseenter', function () { dockHov = q; }); a.addEventListener('mouseleave', function () { if (dockHov === q) dockHov = -1; }); });
  document.getElementById('prev').addEventListener('click', function () { step(-1); });
  document.getElementById('next').addEventListener('click', function () { step(1); });
  document.getElementById('capOpen').addEventListener('click', function () { open(idx()); });
  document.addEventListener('click', function (e) { // #pati gibi bağlantılar paneli açar
    var a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a) return;
    var id = a.getAttribute('href').slice(1), k = SCR.findIndex(function (f) { return f.id === id; });
    if (k >= 0) { e.preventDefault(); if (a.closest('#dock') && opened < 0 && !HOVER) goTo(k); else open(k); }
    else if (id === 'top') { e.preventDefault(); close(); }
  });
  addEventListener('keydown', function (e) {
    if (root.classList.contains('intro-on') || e.target.closest('input,textarea,select,.cmdk')) return;
    if (e.key === 'Escape') close();
    else if (opened >= 0) return;
    else if (e.key === 'ArrowRight') step(1); else if (e.key === 'ArrowLeft') step(-1);
    else if (e.key === 'Enter' && opened < 0 && e.target === document.body) open(idx());
  });
  var wheelT = 0;
  addEventListener('wheel', function (e) {
    if (root.classList.contains('intro-on') || e.target.closest('.panel,.cmdk,.dock')) return; // menü çubuğunda tekerlek çubuğu kaydırır
    var now = performance.now(), d = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    if (Math.abs(d) < 8 || now - wheelT < 650) return; wheelT = now; step(d > 0 ? 1 : -1);
  }, { passive: true });

  // sürükleme, tıklama, üzerine gelme
  var ray = new T.Raycaster(), plane0 = new T.Plane(new T.Vector3(0, 0, 1), -2), mv = new T.Vector2(), hit = new T.Vector3(), mx = 0, my = 0, drag = false, lx = 0, moved = 0, hov = -1;
  function isBg(t) { return !(t && t.closest && t.closest('a,button,input,textarea,select,summary,label,.panel,.nav,.hud,.dock,.cmdk,.intro,.hero-t')); }
  // tasarımlardaki telefon katmanı da üzerine gelmeyi algılar
  function pick() { ray.setFromCamera(mv, cam); var h = ray.intersectObjects(duoPick.length ? planes.concat(duoPick) : planes, false); return h.length ? h[0].object.userData.i : -1; }
  addEventListener('pointermove', function (e) {
    mv.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); mx = mv.x; my = mv.y;
    ray.setFromCamera(mv, cam); if (ray.ray.intersectPlane(plane0, hit)) uni.uMouse.value.copy(hit);
    if (drag) { var d = e.clientX - lx; lx = e.clientX; moved += Math.abs(d); dragOff += d * (mob ? .012 : .005); }
    var bg = isBg(e.target); hov = bg && shown ? pick() : -1;
    root.classList.toggle('bg-hot', hov >= 0); root.classList.toggle('bg-grab', bg && hov < 0 && shown);
  }, { passive: true });
  addEventListener('pointerdown', function (e) { if (e.button || !isBg(e.target) || !shown) return; drag = true; lx = e.clientX; moved = 0; root.classList.add('dragging'); });
  function release(e) {
    if (!drag) return; drag = false; root.classList.remove('dragging');
    if (moved < 6) { dragOff = 0; var h = pick(); if (h < 0) { if (opened >= 0) close(); return; } if (h === idx() || HOVER) open(h); else { goTo(h); if (opened >= 0) open(h); } return; }
    var s = Math.round(dragOff / STEP); dragOff -= s * STEP; focus -= s; ui(); dragOff = 0; if (opened >= 0) open(idx());
  }
  addEventListener('pointerup', release); addEventListener('pointercancel', release);
  // dar ekranda halka genişteki gibi ferah kalsın: öndeki ekran ekran genişliğinin F kadarını kaplar
  // (hesapta geniş %29, kare %34, telefon %80; kamera eğik baktığından ekrandaki oran biraz farklı: telefonda ~%65);
  // yan ekranlar ve gölgeleri birbirine binmez
  var CAMZ = cam.position.z, TANV = Math.tan(cam.fov / 2 * Math.PI / 180);
  function olcek() {
    var a = innerWidth / innerHeight, F = a >= 1.45 ? .29 : a >= 1 ? .34 - (a - 1) / .45 * .05 : Math.min(.8, .34 + (1 - a) / .5 * .46);
    var w = 1.6 * S, k = F * TANV * a * CAMZ / (w + F * TANV * a * R);
    group.scale.setScalar(Math.min(1, k));
    // telefon (dikey ekran): kâğıt platform küçülür ve soluklaşır; ön kenarı başlıktan uzak durur, aradaki beyaz şerit incelir
    var dar = Math.max(0, Math.min(1, (1 - a) / .5)); // geniş/kare 0, telefon 1
    var ps = 1 - .17 * dar; plat.scale.set(ps, 1, ps); platO = 1 - .45 * dar;
  }
  var platO = 1;
  function size() { renderer.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); olcek(); }
  size(); addEventListener('resize', size);

  // ---------- jenerik: isim kod yazılır gibi yazılır ----------
  var CODE = [
    [['c', '// portfolyo.ts']],
    [['k', 'const '], ['f', 'gelistirici'], ['p', ' = {']],
    [['p', '  ad: '], ['n', '"Mehmet Açıkgöz"'], ['p', ',']],
    [['p', '  rol: ['], ['s', '"yazılım geliştirici"'], ['p', ', '], ['s', '"e-ticaret ürün yöneticisi"'], ['p', '],']],
    [['p', '  odak: '], ['s', '"hızlı ve modern ürünler"'], ['p', ',']],
    [['p', '};']],
    [['f', 'yayinla'], ['p', '(gelistirici);']]
  ];
  function typeCode(cb) {
    var pre = document.getElementById('inPre'); if (!pre) { cb(); return; }
    var q = [], cur = document.createElement('span'); cur.className = 'cur';
    CODE.forEach(function (row, l) { q.push({ nl: true, l: l }); row.forEach(function (t) { q.push({ tok: t }); }); });
    var line, i = 0;
    function next() {
      if (done) return;
      if (i >= q.length) { var ok = document.createElement('div'); ok.className = 'ln ok'; ok.textContent = '✓ derlendi · sistem açılıyor'; pre.appendChild(ok); intro.classList.add('s2'); var iz = intro.querySelector('.imza'); if (iz) iz.classList.add('ciz'); cb(); return; }
      var it = q[i++];
      if (it.nl) { line = document.createElement('div'); line.className = 'ln'; line.setAttribute('data-n', it.l + 1); pre.appendChild(line); line.appendChild(cur); timers.push(setTimeout(next, it.l ? 70 : 200)); return; }
      var sp = document.createElement('span'), txt = it.tok[1], k = 0, slow = it.tok[0] === 'n'; sp.className = 'cx-' + it.tok[0]; line.insertBefore(sp, cur);
      (function ch() { if (done) return; k += slow ? 1 : 2; sp.textContent = txt.slice(0, k); if (k < txt.length) timers.push(setTimeout(ch, slow ? 48 : 9)); else timers.push(setTimeout(next, slow ? 220 : 8)); })();
    }
    timers.push(setTimeout(next, 350));
  }
  var timers = [], done = false, imzaBasla = null, imzaT = 0;
  function finish() { if (done) return; done = true; timers.forEach(clearTimeout); endIntro(); group.rotation.y = norm(group.rotation.y); pgroup.rotation.y = norm(pgroup.rotation.y); focus = Math.round(group.rotation.y / -STEP / n) * n; tgt = shapes.system; shown = true; hub.visible = !TH.ink; ui(); }
  if (intro && root.classList.contains('intro-on')) {
    if (TH.ink) {
      // imza, sahne jenerik örtüsünün arkasında ilk kez çizilip hazırlandıktan SONRA başlar (hazırlık imzanın ortasında takılma yapmasın)
      imzaBasla = function () { imzaBasla = null; imzaT = performance.now(); intro.classList.add('s2'); var iz = intro.querySelector('.imza'); if (iz) iz.classList.add('ciz'); timers.push(setTimeout(finish, 2450)); };
      timers.push(setTimeout(function () { if (imzaBasla) imzaBasla(); }, 2500)); // güvenlik: hazırlık çok uzun sürerse yine de başla
    }
    else typeCode(function () { timers.push(setTimeout(finish, 2300)); }); // imza atılana kadar bekle
    intro.addEventListener('click', finish);
    addEventListener('keydown', function (e) { if (e.key !== 'Tab') finish(); }, { once: true });
    addEventListener('wheel', finish, { once: true, passive: true });
    addEventListener('touchstart', finish, { once: true, passive: true });
    setTimeout(finish, 10000);
  } else finish();
  function jenerikSonra(fn) { (function bak() { if (root.classList.contains('intro-on')) return setTimeout(bak, 300); fn(); })(); }
  if (document.fonts && document.fonts.load) Promise.all([document.fonts.load('400 46px "Instrument Serif"'), document.fonts.load('500 46px Unbounded'), document.fonts.load('800 160px Sora'), document.fonts.load('600 46px "JetBrains Mono"')]).then(function () {
    jenerikSonra(function () {
      var was = tgt === shapes.system ? 'system' : 'galaxy'; build(); tgt = shapes[was];
      drawAtlas(); atex.needsUpdate = true;
      SCR.forEach(function (f, i) { if (f.draw) { planes[i].material.map.dispose(); planes[i].material.map = drawn(f); planes[i].material.needsUpdate = true; } });
    });
  });

  // ---------- döngü ----------
  var CAMY = mob ? 2.3 : 2.7, LOOKY = mob ? .2 : -.05;
  var heroH = document.querySelector('.hero-t h1'), heroL = document.querySelector('.hero-t .lead');
  var reti = document.getElementById('reti'), rx = innerWidth / 2, ry = innerHeight / 2, rw = 0, rh = 0, retiL = document.getElementById('retiL'), lastRk = -1;
  var t0 = performance.now(), last = t0, gx = 0, gy = 0, isinma = 0, cfZaman = 0;
  new MutationObserver(function () { if (root.classList.contains('cf-acik') && !cfZaman) cfZaman = performance.now(); else if (!root.classList.contains('cf-acik')) cfZaman = 0; }).observe(root, { attributes: true, attributeFilter: ['class'] });
  // uyarlanan kalite: jenerikten sonra kareler yavaşsa (zayıf cihaz) çözünürlük ve gölge düşürülür
  var olcum = { n: 0, top: 0, bitti: false };
  function kaliteBak(dtMs) {
    if (olcum.bitti || root.classList.contains('intro-on') || opened >= 0) return;
    olcum.n++; if (olcum.n < 30) return; olcum.top += dtMs;
    if (olcum.n >= 150) { olcum.bitti = true; var ort = olcum.top / 120;
      if (ort > 24) { renderer.setPixelRatio(1); size(); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } sun.shadow.mapSize.set(1024, 1024); } } }
  (function frame(now) {
    kaliteBak(now - last); var dt = Math.min(.05, (now - last) / 1000); last = now; uni.uTime.value = (now - t0) / 1000;
    if (pgroup.visible) { // bu temada parçacıklar gizli: her karede 3.200 noktayı hesaplayıp göndermeye gerek yok
      for (var i = 0, j = 0; i < N; i++, j += 3) { var s = spd[i]; pos[j] += (tgt[j] - pos[j]) * s; pos[j + 1] += (tgt[j + 1] - pos[j + 1]) * s; pos[j + 2] += (tgt[j + 2] - pos[j + 2]) * s; }
      geo.attributes.position.needsUpdate = true;
    }
    // jenerik ekranı tamamen kaplarken sahne çizilmez (imza akıcı çizilsin). İlk karede ve imza bitince birer kez çizilir:
    // gölgelendiriciler ve dokular jenerik örtüsünün arkasında hazırlanır, açılışta takılma olmaz.
    if (TH.ink && root.classList.contains('intro-on')) {
      if (isinma === 0) { isinma = 1; renderer.render(scene, cam); requestAnimationFrame(function () { requestAnimationFrame(function () { if (imzaBasla) setTimeout(imzaBasla, 80); }); }); }
      else if (isinma === 1 && imzaT && now - imzaT > 2050) { isinma = 2; renderer.render(scene, cam); } // imza bitince geç yüklenen dokular hazırlansın
      requestAnimationFrame(frame); return;
    }
    if (root.classList.contains('cf-acik') && now - cfZaman > 600) { requestAnimationFrame(frame); return; } // teklif penceresi açıkken arka plan bulanık ve sabit
    // halka konumu: panel açıkken sola (telefonda yukarı) kayar
    if (opened >= 0 && now - openedAt > 900) { requestAnimationFrame(frame); return; } // sayfa açıkken sahne beklemede
    gy = L(gy, mob ? 1.25 : 1.4, .06); group.position.set(0, gy, 0); pgroup.position.copy(group.position);
    pgroup.rotation.y = L(pgroup.rotation.y, shown ? mx * .06 : uni.uTime.value * .12, shown ? .02 : .2); pgroup.rotation.x = group.rotation.x;
    var ryT = shown ? -focus * STEP + dragOff + mx * .08 : mx * .1, rxT = shown ? .08 - my * .05 : 0;
    group.rotation.y = L(group.rotation.y, ryT, drag ? .3 : .07); group.rotation.x = L(group.rotation.x, rxT, .06);
    var k = idx(), hl = shown && opened < 0 && !drag ? (hov >= 0 ? hov : dockHov) : -1;
    // öne gelen ekran her genişlikte sığsın: görünür genişliğin en çok %88'ini kaplayacak kadar uzakta durur
    var gsk = group.scale.x, fit = function (wl) { return wl / (1.76 * TANV * cam.aspect); }; // yerel genişlik → gereken yerel uzaklık
    group.updateMatrixWorld(); camL.copy(cam.position); group.worldToLocal(camL); cam.getWorldDirection(camF); camP.copy(cam.position).addScaledVector(camF, Math.max(mob ? 5 : 5.6, fit(Math.max(3.2 * S, ikiliW)) * gsk)); camP.y += .35; group.worldToLocal(camP);
    planes.forEach(function (pl, q) {
      var rel = Math.abs(norm(SCR[q].a + group.rotation.y)), want = !shown || !pl.material.map ? 0 : rel > 1.75 && popv[q] < .05 ? 0 : hl >= 0 && q !== hl ? .3 : 1;
      pl.material.opacity = L(pl.material.opacity, want, .08); bodies[q].material.opacity = pl.material.opacity; holds[q].visible = pl.material.opacity > .01; var rm = refl[q].material; if (rm.map !== pl.material.map) { rm.map = pl.material.map; rm.needsUpdate = true; } rm.opacity = 0; refl[q].visible = false;
      var bob = Math.sin(uni.uTime.value * .8 + q * 1.7) * .07, pp = popv[q] = L(popv[q], q === hl ? 1 : 0, q === hl ? .09 : .12), f = SCR[q], e = pp * (pp * (3 - 2 * pp)) ;
      // üzerine gelinen ekran kameraya doğru (görüş çizgisi boyunca) yaklaşır ve yüzünü döner
      if (q === hl) popD[q] = hl === dockHov && hov < 0; // menüden gelindiyse ortaya uçar, ekranın üstünden gelindiyse olduğu yerde yaklaşır
      // yerinde yaklaşma: dar ekranda kameraya ancak ekran sığacak kadar yaklaşır
      var d0 = Math.hypot(camL.x - f.x, camL.y - bob, camL.z - f.z), wIn = Math.min(.34, Math.max(0, 1 - fit(f.kind === 'duo' ? f.w * 1.45 : f.kind === 'trio' ? f.w * 1.3 : f.w) / d0));
      var tg = popD[q] ? camP : camL, w = popD[q] ? 1 : wIn, hx = L(f.x, tg.x, w * e), hy = L(bob, tg.y, w * e) + (popD[q] ? 0 : .1 * e), hz = L(f.z, tg.z, w * e); holds[q].position.set(hx, hy, hz);
      var dx = camL.x - hx, dy = camL.y - hy, dz = camL.z - hz; holds[q].rotation.order = 'YXZ'; holds[q].rotation.y = f.a + norm(Math.atan2(dx, dz) - f.a) * e; holds[q].rotation.x = -Math.atan2(dy, Math.hypot(dx, dz)) * e;
      if (rozetM[q]) rozetM[q].material.opacity = pl.material.opacity;
      if (parcalar[q]) { // üzerine gelince yaklaşırken parçalar birbirinden hafifçe ayrılır
        parcalar[q].forEach(function (p) { p.m.material.opacity = pl.material.opacity; p.m.position.set(p.x + e * p.dx, p.y + e * p.dy, p.z + e * p.dz); p.m.rotation.y = e * p.ry; });
        if (f.plx !== undefined) pl.position.x = bodies[q].position.x = f.plx + e * f.pdx;
      }
      if (starG[q]) starG[q].children.forEach(function (st, si) { // her zaman 5 yıldız; üzerine gelince dalga gibi sırayla zıplar
        st.material.opacity = pl.material.opacity; var wv = Math.max(0, Math.sin(uni.uTime.value * 5 - si * .7)); st.position.y = wv * .12 * pp; var k2 = 1 + wv * .22 * pp; st.scale.set(k2, k2, 1);
      });
      refl[q].position.y = 2 * FLOOR - 2 * bob; var sc = 1; pl.scale.x = L(pl.scale.x, sc, .12); pl.scale.y = pl.scale.x;
    });
    if (hub.visible) {
      pk.forEach(function (o, q) {
        o.t += dt * o.v; if (o.t > 1) { o.t = 0; o.s = (Math.random() * n) | 0; }
        if (o.orb) { o.a += dt * .35; ppos[q * 3] = Math.sin(o.a) * R; ppos[q * 3 + 1] = ORB; ppos[q * 3 + 2] = Math.cos(o.a) * R; }
        else { var f = SCR[o.s]; ppos[q * 3] = f.x * o.t; ppos[q * 3 + 1] = L(ORB, -f.h / 2, o.t); ppos[q * 3 + 2] = f.z * o.t; }
      });
      pgeo.attributes.position.needsUpdate = true;
    }
    // kamera fareyle hafifçe kayar: yakın ekranlar, ızgara ve uzak sütunlar farklı hızda hareket eder (gerçek paralaks)
    var cxT = shown ? (mob ? Math.sin(uni.uTime.value * .25) * .35 : mx * 1.1) : 0, cyT = shown ? CAMY + (mob ? 0 : my * .4) : .9;
    cam.position.x = L(cam.position.x, cxT, .04); cam.position.y = L(cam.position.y, cyT, .03); cam.lookAt(0, L(.9, LOOKY, Math.min(1, Math.max(0, (cam.position.y - .9) / (CAMY - .9)))), 0);
    var pa = shown ? 1 : 0; pm.opacity = L(pm.opacity, pa * (TH.ink ? platO : TH.fut ? .62 : .5), .04); notch.material.opacity = pm.opacity * .35; rims.forEach(function (r) { r.material.opacity = pm.opacity / .62 * r.userData.o; }); coreB.material.opacity = L(coreB.material.opacity, pa * (.16 + .06 * Math.sin(uni.uTime.value * 2)), .05);
    gates.position.y = gy + FLOOR; gates.children.forEach(function (g) { g.material.opacity = L(g.material.opacity, pa * g.userData.o * (.55 + .45 * Math.max(0, Math.sin(uni.uTime.value * 1.6 - g.userData.k * .9))), .08); });
    grid.position.y = gy + FLOOR - .01; grid.material.uniforms.uA.value = L(grid.material.uniforms.uA.value, shown ? 1 : 0, .03);
    beams.children.forEach(function (bm) { bm.material.opacity = L(bm.material.opacity, shown ? bm.userData.o * (.75 + .25 * Math.sin(uni.uTime.value * bm.userData.v + bm.position.x)) : 0, .04); bm.position.y = gy + FLOOR + bm.geometry.parameters.height / 2; });
    if (heroH && !mob) { var tx = 'perspective(900px) rotateY(' + (mx * 5).toFixed(2) + 'deg) rotateX(' + (-my * 3).toFixed(2) + 'deg)'; heroH.style.transform = tx + ' translateZ(30px)'; if (heroL) heroL.style.transform = tx; }
    floor.material.opacity = L(floor.material.opacity, shown ? TH.so : 0, .05); sun.target.position.set(0, gy - 1, 0);
    if (reti) {
      var rk = hl >= 0 && popv[hl] > .3 ? hl : k; var on = shown && opened < 0 && planes[rk].material.opacity > .5;
      if (on) { var cr = clipFrom(rk).match(/[\d.]+px/g).map(parseFloat); rx = L(rx, cr[3] - 14, .25); ry = L(ry, cr[0] - 14, .25); rw = L(rw, innerWidth - cr[1] - cr[3] + 28, .25); rh = L(rh, innerHeight - cr[2] - cr[0] + 28, .25);
        reti.style.transform = 'translate(' + rx.toFixed(1) + 'px,' + ry.toFixed(1) + 'px)'; reti.style.width = rw.toFixed(1) + 'px'; reti.style.height = rh.toFixed(1) + 'px'; }
      if (rk !== lastRk && retiL) { lastRk = rk; retiL.textContent = (TH.ink ? '№ ' + pad(rk + 1) + ' · ' + SCR[rk].ad : 'HEDEF ' + pad(rk + 1) + ' · ' + SCR[rk].ad.toLocaleUpperCase('tr')); capN.textContent = (TH.fut && !TH.ink ? 'MODÜL ' : '') + pad(rk + 1) + ' / ' + pad(n); capT.textContent = SCR[rk].ad; capS.textContent = SCR[rk].alt; }
      reti.classList.toggle('on', on);
    }
    renderer.render(scene, cam);
    requestAnimationFrame(frame);
  })(t0);
})();

