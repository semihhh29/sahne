# Değişiklik günlüğü

Biçim: [Keep a Changelog](https://keepachangelog.com/tr/1.1.0/). Sürümler: [SemVer](https://semver.org/lang/tr/).

## [0.4.0] — 2026-12-22 · "Sağlam temel"

### Eklendi
- **Tek komutla kontrol:** `npm run kontrol` = tür denetimi + lint (uyarıya izin yok) + testler + içerik doğrulama.
- **İçerik doğrulayıcı** (`src/icerik-dogrula.ts`): tekrar eden kimlik, bilinmeyen konuşan, geçersiz ya da sahne dışına taşan zaman, boş ya da aynı şık, eksik onay bilgisini yakalar. Bütün 6 sahne ve 26 kart geçiyor.
- **Öğretmen onay hattı:** `npm run inceleme:disa` inceleme CSV'si üretir; `npm run inceleme:ice -- dosya.csv` onayları `src/onaylar.json` dosyasına yazar. Hatalı satır varsa hiçbir şey yazılmaz. Excel'in `;` biçimi de okunur.
- **Yerel hata günlüğü:** yakalanmamış JS hataları ve ekran hataları cihazda saklanır (en çok 50 kayıt), "Verimi dışa aktar" dosyasına girer. Ekran çökünce Türkçe ve İngilizce "Tekrar dene" ekranı gösterilir. Geliştirme sürümünde Ben → "Hata günlüğünü dene".
- Belgeler: `sahne-ekleme.md` (şablon ve kontrol listesi), `gizlilik-politikasi.md` (mağaza formu cevaplarıyla), `dagitim-rehberi.md`, `pilot-runbook.md` (duman testi dahil).
- Kişiselleştirme: seviye ön ayarları A1–B2, izlenen diziler ve sevilen türler, şeffaf öneri sıralayıcısı ve gerekçe etiketleri, seviye önerisi (hiçbir zaman sessizce uygulanmaz), öğrencinin kendi seçtiği hatırlatma saati.

### Değişti
- Aydınlatma metni 6 dilde güncellendi: diziler, türler, hatırlatma saati, hata günlüğü ve öğretmen raporundaki yeni sütunlar.
- Test yükleyicisi JSON içe aktarmayı destekliyor.
- Sürüm 0.4.0 (iOS build 2, Android versionCode 2).

### Bilinen sınırlar
- Native (Swift/Kotlin) çökmeleri hata günlüğüne düşmez.
- `PILOT_TASLAK` hâlâ açık: onaylanmamış kartlar da "taslak" etiketiyle sorulur.
- Android derlemesi ve duman testi, Android SDK lisansının kabulünü bekliyor.
- Telaffuz kontrolü yalnızca gerçek iPhone'da denenebilir (simülatörde cihaz içi konuşma tanıma yok).

## [0.3.0] — 2026-12-22 · "Pilot prototip"
- İlk git tabanı: 3 dizi, 6 sahne, 26 kart (taslak), FSRS tekrarı, 6 dil, öğretmen raporu, cihaz içi telaffuz kontrolü.
