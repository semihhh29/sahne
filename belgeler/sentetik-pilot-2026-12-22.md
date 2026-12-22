# Sentetik pilot (5 yapay katılımcı) — 22 Aralık 2026

**Bu gerçek bir kullanıcı testi değildir.**
- Beş katılımcının hepsi Claude'du. Videoları izlemediler, ekranı görmediler; yalnızca kodu ve metinleri okudular.
- Bulgular gerçek pilotta neye bakılacağını gösteren bir ön taramadır. Araştırma verisi olarak kullanılamaz ve "katılımcı" diye raporlanamaz.
- Çeviri yorumları da bir anadili konuşanın kontrolünün yerini tutmaz.

## Katılımcılar

| Kod | Ana dil | Seviye | Profil | Anket (0–100) |
|---|---|---|---|---|
| K1 | İngilizce | A2 | Ganalı mühendislik öğrencisi, sabırsız | 65 |
| K2 | Arapça | A2 | Gaziantep, ebeveyn, teknolojiyle orta düzeyde rahat | 60 |
| K3 | Darija | B1 | Faslı lisans öğrencisi, rekabetçi | 65 |
| K4 | Farsça (Dari) | B1 | Afgan yüksek lisans adayı, kuralcı, gizliliğe dikkatli | 60 |
| K5 | Rusça (Kazakça biliyor) | A2 | Turizm çalışanı, akşamları 10 dakikası var, şüpheci | 50 |

Anket puanı, testteki 5 soruluk kısa anketten hesaplandı. Resmî SUS değildir; yalnızca kaba bir işarettir.

## Görev başarısı (x/5)

| Görev | Başarılı | Not |
|---|---|---|
| 1 Kurulum | 5/5 | |
| 2 Sahneye başla | 4/5 | Düğme "İzledim, sahnelere geç" diyor; iki kişi "yalan mı söyleyeceğim?" diye durakladı |
| 3 İlk kart | 5/5 | Kurulumdaki deneme kartı, bölümün ilk kartıyla aynı; cevap önceden biliniyor |
| 4 Yardım bul, bitir | 3/5 | Bölüm 20 kart, 10–15 dakika sürüyor; 4 dakikalık sınır tutmuyor. Yardımlar yalnızca İngilizce |
| 5 Tekrar | 2/5 | Cümle tekrarında "Biliyorum / Yine göster" düğmesi yok; görevin ölçütü eski. Boş tekrar ekranı yanlış bilgi veriyor |
| 6 Dil değiştir | 4/5 | |
| 7 İlerleme | 5/5 | |
| 8 Veri silme yerini göster | 5/5 | |

## Ortak bulgular (en az 2 katılımcıda)

1. **"Ek dinle" kartı dinlemeyi ölçmüyor (5/5).**
   - Aynı cümlenin tam metni, anlam kartında altyazıyla birkaç kart önce gösterilmiş oluyor.
   - Kartın başlığında ekin adı yazıyor (örneğin "-mIş (duyulan bilgi)").
   - Cümlenin geri kalanı da cevabı veriyor: "vermiş" yanında, "bindim" -e ister.
   - Herkes 4/4 doğru yaptı.
2. **Sorular fazla kolay (5/5).**
   - Yanlış şıklar zayıf (örneğin "Kadıköy").
   - Doğru şık çoğu zaman en uzun şık (ks-nihan-2).
   - Şıklardaki kelime ya da hitap farkı ipucu veriyor: ks-sofra-5'te "رحلة" ile "إجازة", ks-akbil-2'de "тебе".
   - Doğru oranı %80–95.
3. **İki konuşanlı replikler (4/5).** ks-akbil-1 ve ks-akbil-2'de iki kişi konuşuyor ama soru "Nihan ne dedi?" diye soruyor.
4. **Yardım katmanı yalnızca İngilizce (4/5).** Kelime anlamları (`kart.kelimeler`) ve ek açıklamaları İngilizce; A2 düzeyinde Arapça ya da Rusça konuşan biri kullanamıyor.
5. **Konuşanın cinsiyeti dikkate alınmıyor (4/5).**
   - Arapça ve Darija'da soru kadın konuşanlar için de eril soruluyor: "ماذا قال", "شنو گال".
   - Rusça ve Arapça şıklarda Nihan ve Ceylin için eril fiiller var. Bu yüzden K5 ks-nihan-2'de dişil yanlış şıkkı seçti.
   - Arayüz de eril yazılmış: "Emin değilim" ve "İzledim".
6. **Seviye seçimi içeriği değiştirmiyor (3/5).** `siradakiBolum` seviyeye bakmıyor; B1 öğrencisine A2 bölümü geliyor.
7. **İçerik bir haftaya yetmiyor (5/5).** 6 sahne ve 26 kart 3–5 günde bitiyor; herkes 5–7. günlerde bırakacağını tahmin etti.
8. **Oturum uzun (3/5).** Bir bölüm 20 kart. "Akşam 10 dakika" planına uymuyor; yarıda bırakılan sahne baştan soruluyor.
9. **Altyazı kilidi açıklanmıyor (2/5).** Videoyu beklemeden sorulara geçen öğrenci için altyazı ve kelime yardımı o sahne boyunca kilitli kalıyor.
10. **Tekil/çoğul (4 dil).** "1 scenes", "1 مشاهد" gibi ifadeler çıkıyor.

## Gizlilik (K4, kontrol edildi)

- **Kontrol edildi, gerçek:** Aydınlatma metni "Bu sürümde hiçbir veri sunucuya veya yurt dışına gönderilmez" diyor. Oysa YouTube oynatıcısı Google'a bağlanıyor; IP adresi ve izlenen video gidiyor. Metin bunu söylemeli. KVKK açısından düzeltilmesi gerekiyor. **Karar sizde.**
- Veri sorumlusunun adı ve iletişim bilgisi yok.
- Dışa aktarmada verinin, öğrencinin seçtiği uygulamaya gideceği yazmıyor.

## Bu raporla birlikte düzeltilenler (kesin hatalar, elle doğrulandı)

- Farsça aydınlatma başlığı "onaylı" (مصوبه) diyordu → "taslak" (پیش‌نویس).
- Farsça çeviri notu tekrarlanan bozuk metindi → düzeltildi.
- Farsça "bölüm tamam" metni "podcast hazır" diyordu → düzeltildi.
- "maden" kelimesinin anlamı ar, fa ve ru'da "benim" diye çevrilmişti → "maden ocağı". İngilizce kaynak "mine" belirsizdi → "mine (coal mine)".
- "Takipte" ar, fa ve ru'da yanlıştı ("aşağıda", "takip et", "ileri") → düzeltildi.
- Arapça "biten sahne" metni "çekimi biten sahneler" diyordu → düzeltildi.

## Açık çeviri listesi (anadili kontrolüne)

**Arapça:**
- "dizi" için "سلسلة" yerine "مسلسل".
- "تحديث" yazılım güncellemesi gibi okunuyor; "مراجعة" olmalı.
- bolumTamam metninde cinsiyet uyumu hatası.
- izledin: "شاهدتُ" yerine "شاهدتَ".
- Örnek dizi adı "العشق الممنوع" olmalı.
- Kartlarda kadın konuşanlar için dişil fiiller.

**Farsça:**
- "صادرات" (ticari ihracat) yerine "خروجی گرفتن".
- Dizi için tek kelime kullanılmalı: "سریال".
- تو/شما hitabı tutarlı olmalı.
- ks-sofra-3'te şıklar arası yazım farkı.
- ks-nihan-4: "مبادا خوابت ببرد".
- Dari okuru için uyarlamalar: "کرایه", "بس", "موبایل".

**Rusça:**
- Kadın konuşanlar için dişil fiiller: ks-nihan-1, -2, -3; yargi-1, yargi-3.
- ты/вы tutarlılığı: ks-mis-3, yargi-2, ks-akbil-2 ve arayüzde "вы".
- "серия" yerine "сериал".
- "обновление" yerine "повторение".
- hataKonusan: "Кто говорит".
- basla: "Начать".

**Darija:**
- "باب" (kapı) yerine "بّا".
- Altyazı için "الترجمة" yerine "الكتابة بالتركية".
- Erkek/dişil zamir uyumu: "ديك البلاصة".
- "إيّاك" yerine "عنداك".
- "پارتاجي" yerine "شارك".
- "المعطيات".

**İngilizce:**
- neDediSoru: karakter adı Türkçe kalıyor ("Kemal'in babası").
- yas18: "18 or older".
- "Settled" yerine "Learned".
- cevapDogru metni belirsiz.

## Karar gerektirenler (öneri sırasıyla)

1. **Aydınlatma metni:** YouTube'un Google'a veri gönderdiği eklenmeli. Gerçek pilottan önce şart.
2. **"Ek dinle":** Anlam kartlarından önce sorulmalı ya da başka bir sahneden gelmeli; başlıktaki ek adı cevaptan sonraya alınmalı; ipucu veren kartlar elenmeli.
3. **Kart kalitesi:**
   - Şık uzunlukları eşitlenmeli.
   - Saçma çeldiriciler değişmeli.
   - İki konuşanlı replikler bölünmeli.
   - Karakterlere cinsiyet alanı eklenmeli (sorudaki ve şıklardaki fiil uyumu için).
4. **Oturum:**
   - Bölüm 2 sahnelik parçalara bölünmeli ya da her sahneden sonra "Bugünlük bu kadar" seçeneği olmalı.
   - "İzledim" düğmesinin metni değişmeli.
   - Seviye, sıradaki bölümü etkilemeli.
5. **Yardımlar öğrencinin dilinde:** Kelime anlamları ve ek açıklamaları DeepL ile çevrilip el ile kontrol edilmeli.
6. **Test planı:** 4. görevin süresi ve 5. görevin ölçütü güncellenmeli.
7. **İçerik:** En az 15–20 sahne olmadan bir haftalık pilot bırakma ölçer, öğrenmeyi değil.

## Uygulanan düzeltmeler (2. tur, 2026-12-22)

Kısa konsey (dilbilimci, şüpheci, mobil UX; yalnızca ilk görüşler) önerileri tarttı. İçerik sürümü `2026-12-22c`.

**Yapıldı**
- Aydınlatma metni (tr, en, ar, fa, ru, ary) ve kısa veri satırı: YouTube oynatıcısının Google'a IP adresi ve izlenen videoyu ilettiği; dışa aktarmanın öğrencinin seçtiği uygulamaya gittiği; veri sorumlusu için yer tutucu (uydurulmadı).
- "Ek dinle" artık izlemeden hemen sonra, altyazı görülmeden soruluyor (2'ye 1 konsey kararı). Başlıktaki ek adı cevaptan sonra görünüyor. Paralel kelime ipucu maskelendi (ks-mis-1: "ver…"). İpucu veren maddeler değişti ya da kaldırıldı: ks-nihan-1 (otobüse → bindim), tbd-1 ("çalayım mı" bütün), ks-nihan-4 ve ks-sofra-2 (Ek dinle kaldırıldı).
- Şüphecinin uyarısı üzerine: aynı replik az önce Ek dinle olarak sorulduysa, anlam cevabı ek becerisine (Elo) sayılmıyor ve kayda `ekSonrasi` yazılıyor.
- Karakterlere cinsiyet ve öğrencinin dilinde ad eklendi. Soru kadın konuşanda ayrı anahtar (ar قالت, ary گالت, ru сказала). İki konuşanlı repliklerde soru "Ne konuşuldu?".
- Kart şıkları: uzunluklar eşitlendi (ks-nihan-2, ks-akbil-1, tbd-4), "Kadıköy" çeldiricisi değişti, ar/ru/fa/ary listedeki bütün kart düzeltmeleri ve dişil biçimler elle yapıldı.
- Ek açıklamaları: ks-nihan-2 (fark etme -mIş), ks-nihan-4 (kalıp), ks-sofra-2 düzeltildi.
- Yardımlar (kelime anlamları ve ek açıklamaları) DeepL ile ar, fa, ru'ya çevrildi (`scripts/cevir-yardim.mjs`; Türkçe kelimeler korunuyor). Darija için Arapça yardım gösteriliyor.
- Oturum: "Sahnelere geç" düğmesi; ikinci sahneden itibaren "Bugünlük bu kadar" (kayda `erken_cikis`); izleme sayfasında ve kartta altyazı kilidi açıklaması; boş tekrar ekranında bir sonraki tekrarın gerçek zamanı.
- Çoğul biçimleri (en, ru, ar, ary) elle yazılmış CLDR kurallarıyla (Hermes'te `Intl.PluralRules` yok; simülatörde görüldü).
- Arayüz çeviri listesindeki ar, fa (hitap "تو" ile birleştirildi), ru (hitap "вы"), ary ve en maddeleri.
- Deneme kartı artık ilk bölümün ilk kartı değil (tbd-3).
- Test planı: 4. görev (ilk sahne, 5 dk) ve 5. görev (sıradaki tekrar mesajı) güncellendi.

**Yapılmadı (gerekçeli)**
- Seviyeye göre bölüm sırası: şüpheci "5 kişide kişiler arası karşılaştırmayı bozar" dedi, UX "düşük öncelik" dedi → ertelendi.
- Farsçada Dari kelimeleri: İran Farsçası ile Dari için ayrı bir dil seçeneği gerekir; tek metinde karıştırılmadı.
- Darija'ya özel yardım metni: elle yazılacak kaynak yok; Arapça yedek pilotta bir Darija konuşanla sınanacak (dilbilimci önerisi).
- Kart düzeyinde otomatik kayıt ve video konumunu saklama, bidi (ar/fa arayüzünde Türkçe parçalar), %200 yazı ölçeği testi, Ek dinle sonrası üretim adımı: konseyin ek önerileri, ayrı iş.

**Kullanıcının yapması gerekenler**
- Aydınlatma metni etik kurula gönderildiyse değişiklik başvurusu gerekip gerekmediğini kurula sor; veri sorumlusu adını ve e-postasını ekle.
- Bütün yeni çeviriler (DeepL ve elle) anadili konuşan tarafından kontrol edilmeli; ar/ary/ru dişil biçimleri öncelikli.

## 3. konsey (2026-12-22): eleştiri ve uygulananlar

Üyeler: dilbilimci, şüpheci, erişilebilirlik, ürün. Ortalama sıra: şüpheci 1,5 · dilbilimci 1,5 · erişilebilirlik 3,25 · ürün 3,75.

**Uygulandı**
- Yayın derlemesinde kart çıkmıyordu (`dogrulandi: true` kart sayısı 0): `PILOT_TASLAK = true` (src/durum.tsx). Yayından önce false yapılmalı.
- "Verimi sil" bekleyen yazmaları beklemiyordu: tüm yazmalar tek sıradan geçiyor (src/kayit.ts `sirala`).
- Bozuk kayıt uygulamayı açılmaz yapıyordu: `guvenliParse` ve `yukle().catch`.
- Yarıda kalan sahne baştan soruluyordu (çift kayıt): hafızada olan kartlar bölüm akışında atlanıyor.
- Ek dinle hedef dışı eki soruyordu: `ekDinleKarti` sahnenin hedef ekine uyan kartı seçiyor (test: 6/6 sahne).
- Altyazı cevaptan önce açıldıysa not 'again' (önceden 'hard'). ALGO_SURUMU güncellendi.
- Ekran dışı sayfalar ekran okuyucudan gizli; cevap yalnızca görünen sayfaya yazılıyor; sonuç duyuruluyor; Türkçe metinler `accessibilityLanguage="tr-TR"`.

**Bekleyen (onay ya da kurucu gerekir)**
- Tekrarda şık karıştırma ve çeldirici değişimi; biçim/anlam için iki ayrı Elo; ek adlarını 6 sabit bileşene indirme.
- Ön/son test: yarısı görülmemiş sahnelerden, paralel formlar (kullanici-testi.md).
- İçeriği 15–20 sahneye çıkarma; TÖMER sınavına bağlı konumlama; B2B (kurum) gelir denemesi.
- Sağdan sola karışık metin yalıtımı, yazı ölçeği sınırları, altyazı satırının tek öğe olması.

**Sonradan uygulandı (kullanıcı onayıyla paket kuruldu: expo-notifications, expo-file-system, expo-sharing)**
- Veri dışa aktarma artık JSON dosyası olarak paylaşılıyor (simülatörde doğrulandı, ~10 KB); olmazsa metin olarak.
- Tekrar hatırlatması: tek yerel bildirim, sıradaki tekrar zamanında; vakti geçmişse 20 saat sonra; 21:00–09:00 arası sabaha kayar. İzin ilk sahne bitince sorulur (`bildirim_izin` olayı). Expo Go'da cihazda henüz denenmedi.

## 7. tur (konsey: "yerden yere vur") — uygulananlar

- Bitmiş bölüm yeniden açılınca kartlar yine soruluyor; ilk izinde bildirim kuruluyor; veri silinince bildirim de siliniyor; kayıt hatası Ben'de görünüyor.
- Kelime defteri: altyazıda uzun basınca kelime eklenir, Ben'de liste, Tekrar'da FSRS.
- Bugün: "Bu bölümde anladığın cümleler: X/Y" (ham sayı). Bütün içerik bitince dürüst kart.
- Gölgeleme ("Sen söyle"): expo-audio, puan yok, kayıt cihazda kalır ve silinir.
- B1 sahnelerine sınav tipi soru (Türkçe soru + 4 şık, taslak): yargi-sensin, tbd-iyilestirir.
- İsteğe bağlı sınıf kodu + "Öğretmene gönder" (4 haftalık CSV); aydınlatma metnine paragraf (6 dil).
- `scripts/baglanti-kontrol.mjs` (oEmbed); Kart'a `onaylayan`, `onayTarihi`, `cefr`; içerik iş akışı `icerik-dogrulama.md`'de.
