// Ek modern dokunuşlar: ⌘K komut menüsü, canlı Fethiye saati.
(function () {
  'use strict';
  var reduce = false;

  /* ---------- canlı saat (İstanbul saat dilimi) ---------- */
  var clock = document.getElementById('clock');
  if (clock && window.Intl) {
    var fmt = new Intl.DateTimeFormat('tr-TR', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Istanbul' });
    var tick = function () { clock.textContent = fmt.format(new Date()); };
    tick(); setInterval(tick, 15000);
  }

  /* ---------- ⌘K / Ctrl+K komut menüsü ---------- */
  var box = document.getElementById('cmdk'), input = document.getElementById('kInput'), list = document.getElementById('kList');
  var items = list ? Array.prototype.slice.call(list.children) : [], sel = 0, lastFocus = null;
  function visible() { return items.filter(function (li) { return !li.hidden; }); }
  function mark() { var v = visible(); items.forEach(function (li) { li.classList.remove('sel'); li.setAttribute('aria-selected', 'false'); }); if (v[sel]) { v[sel].classList.add('sel'); v[sel].setAttribute('aria-selected', 'true'); v[sel].scrollIntoView({ block: 'nearest' }); } }
  function open() { if (!box) return; lastFocus = document.activeElement; box.hidden = false; requestAnimationFrame(function () { box.classList.add('on'); }); input.value = ''; filter(); input.focus(); }
  function close() { if (!box || box.hidden) return; box.classList.remove('on'); setTimeout(function () { box.hidden = true; }, reduce ? 0 : 180); if (lastFocus) lastFocus.focus(); }
  function filter() {
    var q = input.value.trim().toLocaleLowerCase('tr');
    items.forEach(function (li) { li.hidden = q && li.textContent.toLocaleLowerCase('tr').indexOf(q) < 0; });
    sel = 0; mark();
  }
  function run(li) {
    if (!li) return;
    if (li.dataset.go) { close(); var t = document.querySelector(li.dataset.go); if (t) t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); }
    else if (li.dataset.href) { close(); window.open(li.dataset.href, '_blank', 'noopener'); }
    else if (li.dataset.link) { close(); location.href = li.dataset.link; }
    else if (li.dataset.copy) {
      var small = li.querySelector('small'), done = function () { small.textContent = 'kopyalandı ✓'; setTimeout(function () { small.textContent = 'kopyala'; }, 1600); };
      if (navigator.clipboard) navigator.clipboard.writeText(li.dataset.copy).then(done, function () { small.textContent = li.dataset.copy; });
      else small.textContent = li.dataset.copy;
    }
  }
  if (box) {
    document.getElementById('kOpen').addEventListener('click', open);
    window.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); box.hidden ? open() : close(); return; }
      if (box.hidden) return;
      var v = visible();
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowDown') { e.preventDefault(); sel = (sel + 1) % Math.max(1, v.length); mark(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); sel = (sel - 1 + v.length) % Math.max(1, v.length); mark(); }
      else if (e.key === 'Enter') { e.preventDefault(); run(v[sel]); }
    });
    input.addEventListener('input', filter);
    box.addEventListener('click', function (e) { if (e.target === box) close(); });
    items.forEach(function (li) {
      li.addEventListener('click', function () { run(li); });
      li.addEventListener('pointermove', function () { sel = visible().indexOf(li); mark(); });
    });
  }

})();

// Mehmet Açıkgöz · kişisel site: menü, beliriş, teklif formu. 3B giriş sahnesi js/sahne.js içinde.
(function () {
  'use strict';
  var reduce = false;

  // Menü
  var nav = document.querySelector('.nav');
  var toggle = document.querySelector('.nav-toggle');
  var menu = document.getElementById('menu');
  toggle.addEventListener('click', function () {
    var open = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(open));
    menu.classList.toggle('open', open);
  });
  menu.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') { toggle.setAttribute('aria-expanded', 'false'); menu.classList.remove('open'); }
  });
  var onScroll = function () { nav.classList.toggle('scrolled', window.scrollY > 20); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Kaydırınca beliren öğeler
  var items = document.querySelectorAll('.reveal');
  if (reduce || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    items.forEach(function (el) {
      // aynı kapsayıcıdaki kardeşlere küçük gecikme
      var sibs = el.parentElement.querySelectorAll(':scope > .reveal');
      var i = Array.prototype.indexOf.call(sibs, el);
      el.style.setProperty('--rd', Math.min(i, 5) * 0.08 + 's');
      io.observe(el);
    });
  }

  // Turnstile: site anahtarı varsa ve sayfa sunucudan açıldıysa robot doğrulamasını yükle
  var AY = window.SITE_AYAR || {}, sunucu = false;
  function tsYukle(cb) {
    if (!AY.turnstile || !sunucu) return;
    if (window.turnstile) return cb();
    window.__tsHazir = cb; var sc = document.createElement('script');
    sc.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?onload=__tsHazir&render=explicit'; sc.async = true; document.head.appendChild(sc);
  }
  var tsKimlik = null;
  var tsYorum = null;
  tsYukle(function () {
    tsKimlik = window.turnstile.render('#tsForm', { sitekey: AY.turnstile, language: 'tr', theme: 'light' });
    tsYorum = window.turnstile.render('#tsYorum', { sitekey: AY.turnstile, language: 'tr', theme: 'light' });
  });

  // Teklif formu: /api/iletisim'e gönderir; sunucuya ulaşılamazsa e-posta uygulamasını açar
  var form = document.getElementById('quoteForm');
  var note = document.getElementById('formNote');
  var v = function (id) { return document.getElementById(id).value.trim(); };
  function postaAc() {
    var subject = 'Teklif isteği: ' + v('f-type') + (v('f-biz') ? ' · ' + v('f-biz') : '');
    var body = 'Ad: ' + v('f-name') + '\nİşletme: ' + (v('f-biz') || '-') + '\nİletişim: ' + v('f-contact') + '\nİstek: ' + v('f-type') + '\n\n' + v('f-msg');
    window.location.href = 'mailto:mehmetacikgoz.software@gmail.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    note.textContent = 'E-posta uygulamanız açılıyor. Açılmazsa mehmetacikgoz.software@gmail.com adresine yazabilirsiniz.';
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var ok = true;
    ['f-name', 'f-contact', 'f-msg'].forEach(function (id) {
      var el = document.getElementById(id);
      var bad = !el.value.trim();
      el.parentElement.classList.toggle('err', bad);
      el.setAttribute('aria-invalid', String(bad));
      if (bad && ok) { el.focus(); ok = false; }
    });
    if (!ok) { note.textContent = 'Lütfen adınızı, telefon ya da e-postanızı ve kısa bir açıklama yazın.'; return; }
    if (!sunucu) { postaAc(); return; }
    var btn = form.querySelector('button[type=submit]'); btn.disabled = true; note.textContent = 'Gönderiliyor…';
    fetch('/api/iletisim', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({
      ad: v('f-name'), isletme: v('f-biz'), iletisim: v('f-contact'), tur: v('f-type'), mesaj: v('f-msg'), web: v('f-web'),
      turnstile: tsKimlik !== null && window.turnstile ? window.turnstile.getResponse(tsKimlik) : ''
    }) }).then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
      .then(function (x) {
        if (x.ok) { form.reset(); note.textContent = 'Teşekkürler! Mesajınız bana ulaştı, en kısa sürede dönüş yapacağım.'; form.classList.add('sent'); }
        else note.textContent = x.d.hata || 'Bir sorun oldu, lütfen tekrar deneyin ya da arayın.';
      })
      .catch(function () { postaAc(); })
      .then(function () { btn.disabled = false; if (tsKimlik !== null && window.turnstile) window.turnstile.reset(tsKimlik); });
  });

  // Müşteri yorumları: onaylanmış yorumlar listelenir; yorum yoksa "ilk yorumu siz yazın" kutusu kalır
  var esc = function (t) { var x = document.createElement('div'); x.textContent = t == null ? '' : String(t); return x.innerHTML; };
  if (sunucu) fetch('/api/yorumlar').then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
    if (!d || !d.yorumlar || !d.yorumlar.length) return;
    document.getElementById('yorumListe').innerHTML = d.yorumlar.map(function (y) {
      var yil = (y.tarih || '').slice(0, 4), p = Math.max(1, Math.min(5, +y.puan || 0));
      return '<figure class="rv-card"><div class="rv-stars" aria-label="' + p + ' / 5">' + '★★★★★'.slice(0, p) + '<span>' + '★★★★★'.slice(p) + '</span></div>' +
        '<blockquote>' + esc(y.metin) + '</blockquote><figcaption><strong>' + esc(y.ad) + '</strong>' + (y.isletme ? '<span>' + esc(y.isletme) + '</span>' : '') +
        '<small class="mono">' + esc(y.proje) + (yil ? ' · ' + yil : '') + '</small>' + (y.dogrulandi ? '<b class="rv-dog">✓ Doğrulanmış müşteri</b>' : '') + '</figcaption></figure>';
    }).join('');
  }).catch(function () {});

  // "Yorum yaz": formu açar; gönderilen yorum onay bekler, Mehmet onaylayınca yayınlanır
  var rvAc = document.getElementById('rvAc'), rvForm = document.getElementById('rvForm'), rvNote = document.getElementById('rvNote');
  if (rvAc && rvForm) { // yorum formu yalnız ana sayfada var
  rvAc.addEventListener('click', function () {
    var ac = rvForm.hidden; rvForm.hidden = !ac; rvAc.setAttribute('aria-expanded', String(ac));
    rvAc.textContent = ac ? 'Vazgeç' : 'Yorum yaz';
    if (ac) setTimeout(function () { document.getElementById('r-ad').focus({ preventScroll: true }); rvForm.scrollIntoView({ behavior: false ? 'auto' : 'smooth', block: 'nearest' }); }, 30);
  });
  // düzeltilen alanın kırmızı işareti hemen kalksın
  rvForm.addEventListener('input', temizle); rvForm.addEventListener('change', temizle);
  function temizle(e) {
    var t = e.target, kutu = t.closest('.rv-puan') || (t.id === 'r-izin' ? t.parentElement : t.closest('.field'));
    if (!kutu || !kutu.classList.contains('err')) return;
    var iyi = t.type === 'radio' ? true : t.type === 'checkbox' ? t.checked : t.id === 'r-metin' ? t.value.trim().length >= 10 : !!t.value.trim();
    if (iyi) { kutu.classList.remove('err'); t.setAttribute('aria-invalid', 'false'); }
  }
  rvForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var puanEl = rvForm.querySelector('input[name=puan]:checked'), puan = puanEl ? +puanEl.value : 0;
    var hatalar = [], ilk = null;
    function isaret(el, kutu, bad) { kutu.classList.toggle('err', bad); if (el) el.setAttribute('aria-invalid', String(bad)); if (bad && !ilk) ilk = el; }
    isaret(document.getElementById('r-ad'), document.getElementById('r-ad').parentElement, !v('r-ad'));
    isaret(document.getElementById('p5'), rvForm.querySelector('.rv-puan'), !puan);
    isaret(document.getElementById('r-metin'), document.getElementById('r-metin').parentElement, v('r-metin').length < 10);
    var izin = document.getElementById('r-izin');
    isaret(izin, izin.parentElement, !izin.checked);
    if (ilk) { ilk.focus(); rvNote.textContent = 'Lütfen adınızı, puanınızı, en az bir cümlelik yorumunuzu yazın ve yayın iznini işaretleyin.'; return; }
    var veri = { ad: v('r-ad'), isletme: v('r-isl'), proje: v('r-is'), puan: puan, metin: v('r-metin'), izin: true, web: v('r-web'),
      turnstile: tsYorum !== null && window.turnstile ? window.turnstile.getResponse(tsYorum) : '' };
    if (!sunucu) {
      var govde = 'Ad: ' + veri.ad + '\nİşletme: ' + (veri.isletme || '-') + '\nİş: ' + veri.proje + '\nPuan: ' + puan + '/5\n\n' + veri.metin + '\n\n(Yayınlanmasına izin veriyorum.)';
      window.location.href = 'mailto:mehmetacikgoz.software@gmail.com?subject=' + encodeURIComponent('Site yorumu: ' + veri.ad) + '&body=' + encodeURIComponent(govde);
      rvNote.textContent = 'E-posta uygulamanız açılıyor. Yorumunuzu oradan gönderebilirsiniz.'; return;
    }
    var btn = rvForm.querySelector('button[type=submit]'); btn.disabled = true; rvNote.textContent = 'Gönderiliyor…';
    fetch('/api/yorum', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(veri) })
      .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
      .then(function (x) {
        if (x.ok) { rvForm.reset(); rvForm.classList.add('sent'); rvAc.hidden = true; rvNote.textContent = 'Teşekkürler! Yorumunuz bana ulaştı. Okuyup onayladıktan sonra burada görünecek.'; }
        else rvNote.textContent = x.d.hata || 'Bir sorun oldu, lütfen tekrar deneyin.';
      })
      .catch(function () { rvNote.textContent = 'Bağlantı kurulamadı, lütfen biraz sonra tekrar deneyin.'; })
      .then(function () { btn.disabled = false; if (tsYorum !== null && window.turnstile) window.turnstile.reset(tsYorum); });
  });
  }

  // sayfa sonlarındaki imza: görününce kalemle atılır, sayfa kapanınca yeniden atılmak üzere sıfırlanır
  if ('IntersectionObserver' in window) {
    var izIO = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle('ciz', e.isIntersecting); }); }, { threshold: .6 });
    [].forEach.call(document.querySelectorAll('.imza-son .imza'), function (el) { izIO.observe(el); });
  } else [].forEach.call(document.querySelectorAll('.imza.bekle'), function (el) { el.classList.remove('bekle'); });

  document.getElementById('year').textContent = new Date().getFullYear();
})();

// Alttaki menü çubuğu: sığmadığında parmakla ve fareyle tutup sürüklenerek kaydırılır; sona gelince sağ kenardaki
// "devamı var" solması kalkar. Sürüklemeden sonra gelen tıklama sekmeyi açmaz.
(function () {
  var dk = document.getElementById('dock') || document.querySelector('.dock'); if (!dk) return;
  function bak() { dk.classList.toggle('sonda', dk.scrollLeft + dk.clientWidth >= dk.scrollWidth - 4); dk.classList.toggle('kayar', dk.scrollWidth > dk.clientWidth + 2); }
  dk.addEventListener('scroll', bak, { passive: true }); addEventListener('resize', bak); bak(); setTimeout(bak, 1500);
  // tekerlek: dikey tekerlek de çubuğu yatay kaydırır
  dk.addEventListener('wheel', function (e) { if (dk.scrollWidth <= dk.clientWidth + 2) return; dk.scrollLeft += Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX; e.preventDefault(); }, { passive: false });
  // fareyle tut-sürükle (dokunmatikte tarayıcının kendi kaydırması çalışır)
  var bas = null, kaydi = false;
  dk.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' || e.button || dk.scrollWidth <= dk.clientWidth + 2) return; bas = { x: e.clientX, s: dk.scrollLeft }; kaydi = false; });
  addEventListener('pointermove', function (e) { if (!bas) return; var dx = e.clientX - bas.x; if (!kaydi && Math.abs(dx) > 6) { kaydi = true; dk.classList.add('tutuluyor'); } if (kaydi) dk.scrollLeft = bas.s - dx; });
  addEventListener('pointerup', function () { if (!bas) return; bas = null; dk.classList.remove('tutuluyor'); if (kaydi) setTimeout(function () { kaydi = false; }, 0); });
  dk.addEventListener('click', function (e) { if (kaydi) { e.preventDefault(); e.stopPropagation(); } }, true);
  dk.addEventListener('dragstart', function (e) { e.preventDefault(); });
})();

// Ana sayfada "Tasarımlarım" daveti: açılıştan 4 sn sonra bildirim kartı; 14 sn sonra ya da kapatılınca gider,
// kapatılırsa bu ziyarette bir daha çıkmaz. Bölüm sayfası ya da teklif penceresi açıkken görünmez (CSS).
(function () {
  var hedef = document.querySelector('#dock a[data-id="ornekler"]'); if (!hedef) return;
  try { if (sessionStorage.getItem('tas-bildirim') === '1') return; } catch (e) {}
  var href = hedef.getAttribute('href') || 'ornekler.html', root = document.documentElement, zaman = null;
  var k = document.createElement('div'); k.className = 'tas-bildirim'; k.setAttribute('role', 'status');
  k.innerHTML = '<span class="tb-ik" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M3 8h18M8 21h8M12 17v4"/></svg></span>'
    + '<div><b>İşletmenize uygun tasarımlar</b><span>Otel, restoran ve daha fazlası için hazırladığım siteleri inceleyin.</span></div>'
    + '<a class="tb-git" href="' + href + '">İncele →</a><button class="tb-x" type="button" aria-label="Bildirimi kapat">✕</button><i class="tb-sure" aria-hidden="true"></i>';
  document.body.appendChild(k);
  function kapat(kalici) { k.classList.remove('gor'); clearTimeout(zaman); if (kalici) try { sessionStorage.setItem('tas-bildirim', '1'); } catch (e) {} }
  k.querySelector('.tb-x').addEventListener('click', function () { kapat(true); });
  k.querySelector('.tb-git').addEventListener('click', function () { kapat(true); });
  k.addEventListener('mouseenter', function () { clearTimeout(zaman); });
  k.addEventListener('mouseleave', function () { zaman = setTimeout(function () { kapat(false); }, 5000); });
  function goster() { k.classList.add('gor'); zaman = setTimeout(function () { kapat(false); }, 14000); }
  (function bekle() { if (root.classList.contains('intro-on') || !root.classList.contains('intro-done') && root.classList.contains('gl')) return setTimeout(bekle, 500); setTimeout(goster, 4000); })();
})();

// İmza + 3B: yüzen düğmeler ve ortada açılan teklif penceresi (#iletisim bağlantıları açar)
(function () {
  'use strict';
  var doc = document.documentElement, cek = document.getElementById('iletisim'), perde = document.getElementById('perde'), reduce = false, onceki = null;
  if (!cek) return;
  function ac(e) {
    if (e) { e.preventDefault(); e.stopPropagation(); } onceki = document.activeElement; perde.hidden = false;
    requestAnimationFrame(function () { doc.classList.add('cf-acik'); });
    setTimeout(function () { var f = document.getElementById('f-name'); if (f) f.focus({ preventScroll: true }); }, reduce ? 0 : 380);
  }
  function kapat() {
    if (!doc.classList.contains('cf-acik')) return; doc.classList.remove('cf-acik');
    setTimeout(function () { perde.hidden = true; }, reduce ? 0 : 360); if (onceki && onceki.focus) onceki.focus({ preventScroll: true });
  }
  document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[href="#iletisim"], [data-go="#iletisim"]'); if (a) setTimeout(function () { ac(); }, a.dataset.go ? 60 : 0), e.preventDefault(), a.dataset.go || e.stopPropagation(); }, true);
  document.getElementById('cfKapat').addEventListener('click', kapat); perde.addEventListener('click', kapat);
  addEventListener('keydown', function (e) {
    if (!doc.classList.contains('cf-acik')) return;
    if (e.key === 'Escape') { e.stopPropagation(); kapat(); }
    if (e.key === 'Tab') {
      // yüzen kapatma düğmesi çekmecenin dışında; odak döngüsüne o da girer
      var f = [document.getElementById('cfKapat')].concat([].filter.call(cek.querySelectorAll('a[href], button, input, select, textarea'), function (x) { return !x.disabled && x.offsetParent !== null && x.tabIndex >= 0; }));
      if (!f.length) return; var ilk = f[0], son = f[f.length - 1];
      if (e.shiftKey && document.activeElement === ilk) { e.preventDefault(); son.focus(); } else if (!e.shiftKey && document.activeElement === son) { e.preventDefault(); ilk.focus(); }
    }
  }, true);
})();

