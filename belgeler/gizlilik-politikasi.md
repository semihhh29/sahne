# Sahne — Gizlilik Politikası (taslak, hukukçu incelemesi bekliyor)

Son güncelleme: 2026-12-22 · Uygulama sürümü: 0.4.0

Bu sayfa mağaza kayıtlarında istenen herkese açık gizlilik politikası için hazırlandı. Uygulama içindeki KVKK aydınlatma metniyle (`src/metinler.ts`) aynı içeriği taşır; çelişki olursa uygulama içindeki Türkçe metin geçerlidir. **Yayından önce bir hukukçu incelemeli ve veri sorumlusunun adı ile iletişim adresi eklenmelidir.**

## Kısaca
- Hesap yok. Ad, e-posta, telefon istenmez. Rastgele, anonim bir kimlik verilir.
- Sahne'nin sunucusu yok. Bütün öğrenme verisi **yalnızca cihazda** tutulur.
- Reklam, analitik ya da üçüncü taraf izleme SDK'sı yok.

## Cihazda işlenen veriler
- Ana dil, seviye, izlenen ve takip edilen diziler, sevilen türler, hatırlatma saati
- İzlenen sahneler, cevaplar ve cevap süreleri, Tekrar / Yavaş / Altyazı kullanımı
- Uygulama hataları: teknik açıklama, kişisel veri içermez (en fazla 50 kayıt)

## Cihazdan çıkan veriler (yalnızca öğrenci seçerse)
- **Verimi dışa aktar:** bütün veriler JSON dosyası olarak öğrencinin seçtiği uygulamaya.
- **Öğretmene gönder:** son 4 haftanın özeti (sınıf kodu, rastgele kimlik, sahne ve doğru sayıları, seviye, sevilen türler) CSV olarak.

## Üçüncü taraf: YouTube
Sahneler resmi YouTube oynatıcısıyla gösterilir. Sahne açıldığında YouTube (Google) cihazın IP adresini ve izlenen videoyu kendi politikasına göre işler; bu aktarım yurt dışına olabilir. Sahne bu verilere erişmez. Google Gizlilik Politikası: https://policies.google.com/privacy

## Mikrofon ve konuşma tanıma
- Gölgeleme kaydı yalnızca cihazda tutulur, ekrandan çıkınca silinir.
- "Telaffuzum anlaşılıyor mu?" kaydı telefonun **cihaz içi** konuşma tanımasıyla yazıya çevirir (`requiresOnDeviceRecognition`). Cihaz bunu internetsiz yapamıyorsa özellik gösterilmez. Ses ve metin gönderilmez, saklanmaz.

## Bildirimler
Yalnızca yerel bildirim; öğrencinin seçtiği saatte, tekrar vakti gelince. Sunucu bildirimi yok.

## Saklama ve silme
Veriler uygulama silinene ya da **Ben → Verimi sil** seçilene kadar cihazda kalır. Silme geri alınamaz.

## Çocuklar
Kurulumda 18 yaş onayı istenir. Uygulama 18 yaş altına yönelik değildir.

## Haklar (KVKK md. 11)
Bilgi isteme, düzeltme, silme ve diğer haklar için: **[veri sorumlusu adı ve e-posta — eklenecek]**

---

## Mağaza formları için hazır cevaplar

### Google Play — Data safety
| Soru | Cevap |
|---|---|
| Uygulama kullanıcı verisi topluyor ya da paylaşıyor mu? | Hayır (veri cihazdan çıkmıyor; dışa aktarma kullanıcının başlattığı paylaşımdır) |
| Aktarım şifreli mi? | Uygulamanın kendi aktarımı yok |
| Kullanıcı verisinin silinmesini isteyebilir mi? | Evet, uygulama içinden (Ben → Verimi sil) |

### Apple — App Privacy ("nutrition label")
- **Data Not Collected** (Sahne geliştiricisi hiçbir veriyi cihaz dışında toplamaz).
- Not: YouTube gömülü oynatıcısının veri işlemesi Google'ın sorumluluğundadır; Apple yönergesine göre üçüncü taraf SDK'larının topladığı veriler beyan edilmelidir. Gömülü web oynatıcı bir SDK değildir; hukukçuyla teyit edilmeli.

### iOS Privacy Manifest (PrivacyInfo.xcprivacy)
0.5'te eklenecek: `app.json → ios.privacyManifests` ile `NSPrivacyAccessedAPICategoryUserDefaults` (AsyncStorage) ve `NSPrivacyAccessedAPICategoryFileTimestamp` (dosya paylaşımı) gerekçeleri. Apple geliştirici hesabı açılmadan önce yapılması gerekmiyor.
