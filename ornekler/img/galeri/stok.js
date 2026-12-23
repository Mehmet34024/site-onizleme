/* Rota Prestij (kurgusal) · stok verisi
   Fotoğraflar: img/galeri/<id>/01..10.jpg (1280 px) ve k01..k10.jpg (500 px).
   Kaynak: Wikimedia Commons, “The Car Spy” Flickr arşivi, CC BY 2.0. Her aracın 10 fotoğrafı aynı araca aittir.
   nk: kırmızı noktalar [kaynak foto sırası, hedef foto sırası, x %, y %, ipucu, geçiş yazısı] (sıra 0'dan başlar)
   Fiyat, kilometre, ekspertiz ve Tramer kurgusaldır; teknik bilgiler modelin gerçek değerleridir. */
window.STOK = [
  {
    id: 'gt3rs', one: true, yeni: true, marka: 'Porsche', model: '911 GT3 RS', paket: '3.8 · 997 · Clubsport paketi', yil: 2010, km: 21000,
    yakit: 'Benzin', vites: '6 ileri manuel', kasa: 'Coupe', cekis: 'Arkadan itiş', motor: '3.8 boxer 6 silindir', guc: '450 PS',
    renk: 'Carrara beyazı · kırmızı şerit', garanti: 'Galeri garantisi 6 ay', fiyat: 14900000, konum: 'Sarıyer', kapi: 2,
    no: 'RP-1042', tarih: '18.12.2026', rozet: ['Yeni geldi', 'Ekspertizli'],
    aciklama: 'Atmosferik 3.8 motorlu, manuel şanzımanlı son nesil GT3 RS’lerden biri. Tüm bakımları yetkili serviste yapılmış; kova koltuklar, roll kafesi ve kırmızı emniyet kemerleri orijinal. Pist kullanımı yok, ekspertiz raporu temiz.',
    donanim: ['Clubsport paketi', 'Kova koltuklar', 'Ön aks kaldırma', 'Spor krono', 'Bi-xenon farlar', 'PCM navigasyon', 'Merkezi somun jantlar'],
    eksper: { 'on-tampon': 'lokal' }, tramer: 0,
    foto: ['Ön çapraz', 'Yan profil', 'Arka çapraz', 'Ön', 'Direksiyon ve kokpit', 'Kova koltuklar', 'Göstergeler', 'Jant', 'Arka kanat', 'Eşik detayı'],
    nk: [[0, 4, 62, 20, 'İçeri bak', 'Kapı açılıyor…'], [0, 7, 47, 72, 'Jant ve fren', 'Yaklaşılıyor…'], [0, 2, 92, 46, 'Arkaya geç', 'Arkaya dolaşılıyor…'], [1, 5, 60, 22, 'Koltuklar', 'Kapı açılıyor…'], [2, 8, 28, 24, 'Arka kanat', 'Yaklaşılıyor…']],
    kapak: 0, ikinci: 4
  },
  {
    id: 'phantom', marka: 'Rolls-Royce', model: 'Phantom', paket: '6.75 V12 · Sedan', yil: 2007, km: 54000,
    yakit: 'Benzin', vites: '6 ileri otomatik', kasa: 'Sedan', cekis: 'Arkadan itiş', motor: '6.75 V12', guc: '460 PS',
    renk: 'Lacivert · krem deri', garanti: 'Galeri garantisi 6 ay', fiyat: 9750000, konum: 'Sarıyer', kapi: 4,
    no: 'RP-1038', tarih: '16.12.2026', rozet: ['Ekspertizli', 'Takasa uygun'],
    aciklama: 'Krem deri döşeme ve ceviz kaplamalarıyla klasik kombinasyon. Arka kabin neredeyse hiç kullanılmamış; kuzu yünü paspaslar ve şemsiyeler yerinde. Servis kitapçığı eksiksiz.',
    donanim: ['Ceviz iç kaplama', 'Kuzu yünü paspaslar', 'Kapı içi şemsiyeler', 'Arka konfor koltukları', 'Navigasyon', 'Hava süspansiyon', 'Yumuşak kapanan kapılar'],
    eksper: { 'bagaj': 'lokal', 'sag-arka-camurluk': 'boyali' }, tramer: 14200, tramerNot: 'sağ arka çamurluk, otopark sürtmesi',
    foto: ['Ön sağ çapraz', 'Yan profil', 'Ön', 'Kokpit', 'Ön koltuklar', 'Arka kabin', 'Ceviz konsol', 'Spirit of Ecstasy', 'Jant', 'Motor (6.75 V12)'],
    nk: [[0, 9, 38, 30, 'Kaputu aç', 'Kaput açılıyor…'], [0, 3, 64, 20, 'İçeri bak', 'Kapı açılıyor…'], [0, 7, 15, 33, 'Maskot', 'Yaklaşılıyor…'], [1, 5, 30, 26, 'Arka kabin', 'Arka kapı açılıyor…']],
    kapak: 0, ikinci: 3
  },
  {
    id: 'cl63', marka: 'Mercedes-Benz', model: 'CL 63 AMG', paket: '6.2 V8 · C216', yil: 2007, km: 98000,
    yakit: 'Benzin', vites: '7 ileri AMG Speedshift', kasa: 'Coupe', cekis: 'Arkadan itiş', motor: '6.2 V8 (M156)', guc: '525 PS',
    renk: 'İridyum gümüş · siyah deri', garanti: 'Yok', fiyat: 4250000, konum: 'Sarıyer', kapi: 2,
    no: 'RP-1031', tarih: '12.12.2026', rozet: ['Ekspertizli'],
    aciklama: 'El yapımı M156 motorlu, direksiyon arkası vites kulakçıklı büyük coupe. Panoramik cam tavan ve masaj koltuklar çalışır durumda. Son bakımda yağlar, bujiler ve fren diskleri yenilendi.',
    donanim: ['Panoramik cam tavan', 'Masajlı ön koltuklar', 'Distronic', 'Gece görüş', 'Keyless-Go', 'Harman Kardon ses sistemi', 'AMG 20" jantlar'],
    eksper: { 'sol-on-camurluk': 'lokal', 'arka-tampon': 'boyali' }, tramer: 18500, tramerNot: 'arka tampon, park hasarı',
    foto: ['Ön sol çapraz', 'Yan profil', 'Arka çapraz', 'Ön', 'Arka', 'Kokpit', 'Ön koltuklar', 'Arka koltuklar', 'Jant', 'Motor (6.2 V8)'],
    nk: [[0, 9, 25, 46, 'Kaputu aç', 'Kaput açılıyor…'], [0, 5, 58, 34, 'İçeri bak', 'Kapı açılıyor…'], [0, 8, 40, 72, 'Jant', 'Yaklaşılıyor…'], [1, 7, 40, 34, 'Arka koltuklar', 'Koltuk katlanıyor…']],
    kapak: 0, ikinci: 5
  },
  {
    id: 'm3', yeni: true, marka: 'BMW', model: 'M3 Cabrio', paket: '4.0 V8 · E93 · M DCT', yil: 2009, km: 61000,
    yakit: 'Benzin', vites: '7 ileri M DCT', kasa: 'Cabrio', cekis: 'Arkadan itiş', motor: '4.0 V8 (S65)', guc: '420 PS',
    renk: 'Gece mavisi · bej deri', garanti: 'Galeri garantisi 3 ay', fiyat: 3350000, konum: 'Sarıyer', kapi: 2,
    no: 'RP-1029', tarih: '10.12.2026', rozet: ['Yeni geldi', 'Ekspertizli'],
    aciklama: 'Yüksek devirli S65 V8 ile katlanır sert tavanın keyifli birleşimi. Tavan mekanizması sorunsuz, bej deri döşeme bakımlı. Rot balans ayarı ve lastikler yeni.',
    donanim: ['Katlanır sert tavan', 'M DCT şanzıman', 'Deri bej döşeme', 'Isıtmalı koltuklar', 'Park sensörü', '19" M jantlar', 'Xenon farlar'],
    eksper: { 'kaput': 'boyali' }, tramer: 0,
    foto: ['Ön çapraz · tavan açık', 'Yan · tavan açık', 'Arka çapraz', 'Ön çapraz · tavan kapalı', 'Yan · tavan kapalı', 'Kokpit', 'Ön koltuklar', 'İç mekân', 'Jant', 'Motor (4.0 V8)'],
    nk: [[0, 9, 22, 46, 'Kaputu aç', 'Kaput açılıyor…'], [0, 6, 80, 28, 'Koltuklar', 'Yaklaşılıyor…'], [0, 3, 58, 16, 'Tavanı kapat', 'Tavan kapanıyor…'], [1, 8, 18, 72, 'Jant', 'Yaklaşılıyor…']],
    kapak: 0, ikinci: 5
  },
  {
    id: 'rs6', marka: 'Audi', model: 'RS 6 Avant', paket: '4.2 V8 biturbo · C5 · quattro', yil: 2003, km: 142000,
    yakit: 'Benzin', vites: '5 ileri tiptronic', kasa: 'Station wagon', cekis: 'quattro (4x4)', motor: '4.2 V8 biturbo', guc: '450 PS',
    renk: 'Daytona gri · siyah deri', garanti: 'Yok', fiyat: 2450000, konum: 'Sarıyer', kapi: 4,
    no: 'RP-1024', tarih: '06.12.2026', rozet: ['Ekspertizli', 'Kredi uygun'],
    aciklama: 'Cosworth katkılı biturbo V8’iyle dönemin en hızlı station wagonlarından. DRC süspansiyon yenilenmiş, triger ve şanzıman yağı değişimi faturalı. Geniş bagajıyla günlük kullanıma uygun.',
    donanim: ['DRC süspansiyon', 'Recaro koltuklar', 'Bose ses sistemi', 'Xenon farlar', 'Tavan rayları', '18" RS jantlar', 'Hız sabitleyici'],
    eksper: { 'sag-on-kapi': 'lokal', 'sol-arka-kapi': 'boyali', 'on-tampon': 'boyali' }, tramer: 26800, tramerNot: 'sol arka kapı, iki ayrı kayıt',
    foto: ['Ön çapraz', 'Ön', 'Arka çapraz', 'Yan profil', 'Kokpit', 'Ön koltuklar', 'Arka koltuklar', 'Bagaj', 'Jant', 'Motor (4.2 V8 biturbo)'],
    nk: [[0, 9, 68, 50, 'Kaputu aç', 'Kaput açılıyor…'], [0, 4, 54, 30, 'İçeri bak', 'Kapı açılıyor…'], [0, 8, 37, 74, 'Jant', 'Yaklaşılıyor…'], [2, 7, 25, 42, 'Bagajı aç', 'Bagaj açılıyor…']],
    kapak: 0, ikinci: 4
  },
  {
    id: 'rrsport', marka: 'Land Rover', model: 'Range Rover Sport', paket: '3.6 TDV8 · HSE', yil: 2007, km: 168000,
    yakit: 'Dizel', vites: '6 ileri otomatik', kasa: 'SUV', cekis: '4x4', motor: '3.6 TDV8', guc: '272 PS',
    renk: 'Stornoway gri · siyah deri', garanti: 'Yok', fiyat: 1950000, konum: 'Sarıyer', kapi: 4,
    no: 'RP-1019', tarih: '02.12.2026', rozet: ['Ekspertizli', 'Takasa uygun'],
    aciklama: 'Güçlü dizel V8 ve havalı süspansiyonuyla hem şehirde hem arazide rahat. Terrain Response sistemi ve arka diferansiyel kilidi çalışır durumda. Hava körükleri yenilenmiş.',
    donanim: ['Havalı süspansiyon', 'Terrain Response', 'Isıtmalı koltuklar', 'Harman Kardon ses sistemi', 'Navigasyon', 'Çekme demiri', 'Bi-xenon farlar'],
    eksper: { 'tavan': 'orijinal', 'sol-on-camurluk': 'boyali', 'sol-on-kapi': 'boyali', 'arka-tampon': 'degisen' }, tramer: 41300, tramerNot: 'arka tampon değişimi',
    foto: ['Ön sol çapraz', 'Yan profil', 'Arka çapraz', 'Ön', 'Kokpit', 'Ön koltuklar', 'Arka koltuklar', 'Bagaj', 'Jant', 'Motor (3.6 TDV8)'],
    nk: [[0, 9, 25, 40, 'Kaputu aç', 'Kaput açılıyor…'], [0, 4, 48, 25, 'İçeri bak', 'Kapı açılıyor…'], [0, 8, 40, 78, 'Jant', 'Yaklaşılıyor…'], [2, 7, 68, 40, 'Bagajı aç', 'Bagaj açılıyor…']],
    kapak: 0, ikinci: 4
  }
];
(() => {
  const K = { yazar: 'The Car Spy', lisans: 'CC BY 2.0' };
  const S = { gt3rs: ['2010 Porsche 911 GT3 RS', '8'], phantom: ['2007 Rolls Royce Phantom', '4'], cl63: ['2007 Mercedes Benz CL63 AMG', '10'], m3: ['2009 BMW M3 Cabriolet', '24'], rs6: ['Audi RS6 Avant', '25'], rrsport: ['2007 Range Rover TDV8 HSE', '8'] };
  window.STOK.forEach(a => { const [ad, n] = S[a.id]; a.kaynak = { ...K, ad: `“${ad}” serisi (Flickr)`, sayfa: `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(ad.replace(/ /g, '_') + '_-_Flickr_-_The_Car_Spy_(' + n + ').jpg')}` }; });
})();
