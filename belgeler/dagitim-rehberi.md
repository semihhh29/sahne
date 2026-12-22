# Sahne — Dağıtım rehberi (kurucunun adımları)

Sürüm 0.4.0. Bu adımların çoğu hesap, ödeme ya da yasal onay ister; bu yüzden kurucu yapar. Kod tarafı hazırdır: `app.sahne` paket kimliği, `eas.json` profilleri (development / pilot / production).

## Hangi kanal, ne zaman

| Kanal | Maliyet | Kime ulaşır | Ne zaman |
|---|---|---|---|
| **Android APK (yan yükleme)** | 0 | Android telefonu olan pilot öğrenciler | Pilot için **ilk kanal** (hesap gerekmez) |
| Google Play iç test | 25 $ bir kez | En çok 100 test kullanıcısı | Pilot APK sorunsuzsa |
| TestFlight | 99 $/yıl | En çok 10.000 iPhone test kullanıcısı | iPhone'lu öğrenci sayısı bunu haklı çıkarınca |
| Mağazada yayın | Yukarıdakiler + hukuk incelemesi | Herkes | Lisans ve öğretmen onayı tamamlanınca |

## 1. Pilot APK (ücretsiz)

Ön koşullar (bir kez): Android SDK ve JDK 17 bu Mac'te kurulu olmalı (0.4'te kullanıcı klasörüne kuruldu).

```bash
npm run kontrol
```
```bash
npx expo prebuild --platform android
```
```bash
cd android && ./gradlew assembleRelease
```
- Çıktı: `android/app/build/outputs/apk/release/app-release.apk`
- Şimdilik **hata ayıklama anahtarıyla imzalı**. Pilot için yeterli ama mağazaya yüklenemez. Mağaza için kalıcı yükleme anahtarı oluşturulur (`eas credentials` ya da `keytool`). Bu anahtar kaybolursa uygulama güncellenemez; **yedeği iki ayrı yerde tutulmalı**.
- Öğrenciye gönderim: dosya WhatsApp / Drive ile. Öğrenci "Bilinmeyen kaynaklardan yükle" iznini kendisi verir. Bu bir güvenlik ayarıdır; ne yaptığını açıkla, yükleme bitince kapatmasını öner.
- Bir sonraki APK'da `app.json → android.versionCode` bir artırılır. Yoksa telefon güncellemeyi reddeder.

## 2. Google Play iç test (25 $)
1. Play Console geliştirici hesabı (kimlik doğrulaması ister; kurucu yapar).
2. Uygulama oluştur: paket adı `app.sahne`.
3. `eas build --platform android --profile production` → AAB dosyası. Yerel yol da var: `./gradlew bundleRelease` + kalıcı anahtar.
4. Data safety formu: `belgeler/gizlilik-politikasi.md` içindeki hazır cevaplar.
5. Gizlilik politikası URL'si gerekli. Politika metni herhangi bir statik sayfada yayınlanır (GitHub Pages ücretsiz); **veri sorumlusu adı ve e-postası eklenmeden yayınlanmaz**.
6. İç test kanalına yükle, test kullanıcılarının e-postalarını ekle.

## 3. TestFlight (99 $/yıl)
1. Apple Developer Program üyeliği (kurucu).
2. App Store Connect'te uygulama: bundle ID `app.sahne`.
3. `eas build --platform ios --profile production`, ardından `eas submit --platform ios` (Expo hesabı gerekir, ücretsiz katman yeterli).
4. App Privacy: "Data Not Collected" (hukukçuyla teyit).
5. 0.5 işi: iOS privacy manifest ve izin metinlerinin 6 dilde yazılması.

## Yayından önce mutlaka
- [ ] `PILOT_TASLAK` false (`src/durum.tsx`). O zaman yalnızca öğretmenin onayladığı kartlar sorulur (`npm run inceleme:ice`).
- [ ] Veri sorumlusu adı ve e-postası aydınlatma metnine ve gizlilik politikasına eklendi.
- [ ] Hukukçu, aydınlatma metnini ve gizlilik politikasını gördü.
- [ ] Yayıncı lisansı ya da resmi YouTube gömme koşullarının yeterli olduğuna dair yazılı görüş.
- [ ] Sürüm numarası artırıldı (`app.json` version, ios.buildNumber, android.versionCode); `CHANGELOG.md` güncel.
- [ ] `npm run kontrol` geçti; iOS ve Android'de duman testi yapıldı (`belgeler/pilot-runbook.md` → Duman testi).
