# Değişiklik günlüğü

Biçim: [Keep a Changelog](https://keepachangelog.com/tr/1.1.0/). Sürümler: [SemVer](https://semver.org/lang/tr/).

## Yayınlanmadı
- **Yanlış duyulan altı kart düzeltildi** (kurucu dinledi; metin, şık, sözlük ve beş dil): "sınavı", "ama olmaz öyle şey", "karıştırdığın", "mızıkasıyla bir şey", "iki müzik", "bu şarkıyı". İlk dördü yeniden soruluyor; `tbd-3` ve `tbd-4` modeller anlaşamadığı için hâlâ gizli. Yeni çevirileri anadili konuşan biri görmedi.
- **Denetçi:** insanın dinleyip doğruladığı cümle `--dinlendi` ile kaydedilir ve makinenin itirazından üstün tutulur.

## 0.5.1 (2026-12-22): cümle kurma
- **Cümleyi kur:** her sahnenin sonunda (sınav sorusundan önce) öğrenci anlamı kendi dilinde görür, Türkçesini parçalardan kurar; bir parça fazladır, bir yeniden deneme vardır, sonra asıl replik çalar. A1'de sorulmaz. Tekrar programına, Elo'ya ve "anlaşılan cümle" sayısına girmez; `kur_cevap` olayıyla ayrı tutulur. Altı Türkçe cümleyi ve fazla parçaları kurucu öğretmen onayladı (2026-12-22); kartların çevirileri ve ses zamanları ayrıca onay bekliyor, "taslak" etiketi bu yüzden duruyor. Arayüz metinleri DeepL (ar, ru; yanlış olanlar elle düzeltildi) ve elle (fa, ary); anadili konuşan biri görmedi.
- **Android'de Farsça ve Arapça ek açıklamaları:** Türkçe ekle başlayan açıklama (42'de 23) soldan sağa diziliyordu; artık sağdan sola, ekler de tiresi doğru tarafta okunuyor.
- **A2'de "Ek dinle" ölçümü düzeltildi:** bu seviyede soru, cümlenin yazısı görüldükten sonra geliyor; cevap artık dinleme kanıtı sayılmıyor (Elo ve ek sayıları dışında).

## 0.5.0 (2026-12-22): ölçüm ve pilot hazırlığı
Konsey ölçütü: "Bu madde öğrencinin geri dönüp dönmediğini ve öğrenip öğrenmediğini anlamamıza yardım ediyor mu?"

- **Replik denetçisi** (`npm run denetle`, `belgeler/denetci.md`): otomatik altyazının yanlış duyduğu cümleler özel ad kuralı, metin denetimi ve sesten ikinci dökümle aranır. Şüpheli kart insan onayı olmadan sorulmaz (`tbd-1` bu yüzden gizli). Öğretmen onayı artık metne bağlı: metin değişince düşer.
- **Yargı kartı düzeltildi:** "Mehmet Kerim'i" → "müvekkilimi" (beş dilde).
- **Tek "anlaşılan cümle" tanımı** (`src/olcum.ts`): sonuç ekranı, Ben sekmesi ve haftalık özet aynı sayıyı verir. Sınav tipi soru ve "Ek dinle" ayrı sayılır. (0.4'te sonuç ekranı "8'de 1", Ben sekmesi "0" diyebiliyordu.)
- **Bırakma noktası:** her oturumun kimliği var; arka plana alma, çıkış ve bitiş ayrı olaylarla, çıkış başına tek kayıtla tutulur (`belgeler/pilot-runbook.md`).
- **YouTube kurallarına uyum:** oynatıcının üstündeki örtü, zorla altyazı kapatma ve cümle sonunda ses kısma kaldırıldı; en az 200 piksel yükseklik; sayfa adresi paket kimliğinden (`https://app.sahne`); aydınlatma ekranında YouTube Şartları ve Google Gizlilik bağlantıları. Video dururken YouTube'un başlığı ve önerileri görünebilir.
- **"Lisans görüşmesi sürüyor" yazısı kaldırıldı:** yürüyen bir görüşme yok.
- **Önerici önce seviyeye bakar:** A1/A2 öğrencisine, sevdiği tür B1 olsa bile önce A2 sahnesi gelir; tür seviye içinde sıralar.
- **Video denetimi `npm run kontrol` içinde:** kaldırılmış ya da gömmesi kapalı video kontrolü düşürür; internet yoksa uyarır.
- **Pilot imza anahtarı:** APK artık herkesin bildiği şablon anahtarla değil, git dışında tutulan pilot anahtarıyla imzalanır (`npm run apk`). Parmak izi `belgeler/pilot-anahtar-parmakizi.txt`.
- **Sağdan sola diller:** kurulum başlığı, geri oku, ilerleme çubuğu, onay kutuları, afiş ızgarası ve Ben satırları aynalanır.
- **iOS izin metinleri 5 dilde** (tr, en, ar, fa, ru; DeepL). Darija için iOS'ta ayrı dil yok, telefon dili Arapçaysa Arapça görünür.
- **Sahne sonu mini anket:** "kolay / tam bana göre / zor", dışa aktarımda.
- **Pilot rehberi:** 10 gün, Gün 2 ve Gün 10 görüşme soruları, dışa aktarımı okuma notları.
- **Cihaz testinde bulunup düzeltilenler:** Türkçe telefonda YouTube altyazıyı kendisi açıp cevabı gösteriyor, uygulama da cevabı "altyazısız" kaydediyordu (oynatıcı dili artık öğrencinin dili); Android'de sonuç ekranı kaymıyor, hatırlatma ve "Kapat" düğmesine ulaşılamıyordu; Android'de sekme başlıkları saatle üst üste biniyordu; soruda "What did The father's friend say?" yazımı. Sonuçlar `belgeler/pilot-runbook.md` içinde.

## [0.4.0] — 2026-12-22 · "Sağlam temel"

### Eklendi
- **Tek komutla kontrol:** `npm run kontrol` = tür denetimi + lint (uyarıya izin yok) + testler + içerik doğrulama.
- **İçerik doğrulayıcı** (`src/icerik-dogrula.ts`): tekrar eden kimlik, bilinmeyen konuşan, geçersiz ya da sahne dışına taşan zaman, boş ya da aynı şık, eksik onay bilgisini yakalar. Bütün 6 sahne ve 26 kart geçiyor.
- **Öğretmen onay hattı:** `npm run inceleme:disa` inceleme CSV'si üretir; `npm run inceleme:ice -- dosya.csv` onayları `src/onaylar.json` dosyasına yazar. Hatalı satır varsa hiçbir şey yazılmaz. Excel'in `;` biçimi de okunur.
- **Yerel hata günlüğü:** yakalanmamış JS hataları ve ekran hataları cihazda saklanır (en çok 50 kayıt), "Verimi dışa aktar" dosyasına girer. Ekran çökünce Türkçe ve İngilizce "Tekrar dene" ekranı gösterilir. Geliştirme sürümünde Ben → "Hata günlüğünü dene".
- Belgeler: `sahne-ekleme.md` (şablon ve kontrol listesi), `gizlilik-politikasi.md` (mağaza formu cevaplarıyla), `dagitim-rehberi.md`, `pilot-runbook.md` (duman testi dahil).
- Kişiselleştirme: seviye ön ayarları A1–B2, izlenen diziler ve sevilen türler, şeffaf öneri sıralayıcısı ve gerekçe etiketleri, seviye önerisi (hiçbir zaman sessizce uygulanmaz), öğrencinin kendi seçtiği hatırlatma saati.

### Doğrulandı
- iOS simülatörü (0.4.0, build 2): kurulum, kişisel öneri, aydınlatma metni, zorla üretilen hata → hata ekranı ve cihazdaki kayıt.
- Android 16 emülatörü, release APK (arm64, 0.4.0, versionCode 2): kurulum, öneri gerekçeleri, YouTube oynatma, 8 soruluk akış, sonuç ekranı, "Verimi dışa aktar" paylaşımı, Arapça kurulum.
- Yedek paketten temiz klon: `npm ci` + `npm run kontrol` geçti.

### Değişti
- Aydınlatma metni 6 dilde güncellendi: diziler, türler, hatırlatma saati, hata günlüğü ve öğretmen raporundaki yeni sütunlar.
- Test yükleyicisi JSON içe aktarmayı destekliyor.
- Sürüm 0.4.0 (iOS build 2, Android versionCode 2).

### Bilinen sınırlar
- Native (Swift/Kotlin) çökmeleri hata günlüğüne düşmez.
- `PILOT_TASLAK` hâlâ açık: onaylanmamış kartlar da "taslak" etiketiyle sorulur.
- Pilot APK hata ayıklama anahtarıyla imzalı: yan yükleme için yeterli, mağazaya yüklenemez.
- Arapça/Farsça/Darija'da metin sağa hizalı ve düzen bozulmuyor, ama ilerleme çubuğu, geri oku, onay kutusu ve afiş ızgarası aynalanmıyor (0.5, erişilebilirlik geçişiyle).
- Bildirim izni ve hatırlatma saati kaydı Android emülatöründe denenmedi (sistem izin penceresi).
- Telaffuz kontrolü yalnızca gerçek iPhone'da denenebilir (simülatörde cihaz içi konuşma tanıma yok).

## [0.3.0] — 2026-12-22 · "Pilot prototip"
- İlk git tabanı: 3 dizi, 6 sahne, 26 kart (taslak), FSRS tekrarı, 6 dil, öğretmen raporu, cihaz içi telaffuz kontrolü.
