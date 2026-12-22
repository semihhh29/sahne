# Sahne — Pilot runbook (5 öğrenci, 2 hafta)

Amaç: `belgeler/pilot-olcutleri.md` içindeki ölçütleri gerçek öğrencilerle ölçmek. Bu bir kullanılabilirlik pilotudur; etik kurul onayı gelmeden **araştırma verisi toplanmaz**.

## Roller
- **Kurucu (moderatör):** işe alım, kurulum, ilk oturum, veri toplama.
- **Gönüllü öğretmen:** başlamadan önce kartları inceler (`npm run inceleme:disa`), ön ve son testi okur.

## T−7 gün: hazırlık
- [ ] Öğretmen inceleme CSV'sini doldurdu, onaylar işlendi (`npm run inceleme:ice -- dosya.csv`). `DUZELT` satırları düzeltildi.
- [ ] `npm run kontrol` geçti.
- [ ] Pilot APK üretildi (`belgeler/dagitim-rehberi.md` §1) ve **duman testi** (aşağıda) geçti.
- [ ] 5 öğrenci bulundu: A2–B1, Android telefonu olan, mümkünse farklı ana diller (en, ar, ary, fa, ru). iPhone'lu öğrenci moderatörün test cihazıyla katılır.
- [ ] Bilgilendirme metni (`katilimci-bilgilendirme.md`) öğrencinin dilinde hazır.
- [ ] Ön test: 26 hedef kelime, kâğıt ya da form; öğrenci kodu K1–K5.

## Gün 0: ilk oturum (30 dk, yüz yüze ya da görüntülü)
1. Bilgilendirme ve sözlü onay. Ad yazılmaz, yalnızca K1–K5 kullanılır.
2. Ön test (5 dk).
3. APK kurulumu. "Bilinmeyen kaynak" iznini öğrenci verir, sonra kapatabilir.
4. Kurulum ekranları öğrenciye bırakılır. Moderatör karışmaz, takıldığı yeri not eder (`kullanici-testi.md` gözlem formu).
5. Bir sahne birlikte izlenir. Hatırlatma saatini öğrenci kendisi seçer.
6. Öğretmen kodu (sınıf kodu) verilir: örneğin `PILOT1`.

## Gün 1–9: kendi başına kullanım (pilot 10 gün; konsey kararı, v0.5)
- Moderatör günlük mesaj atmaz; uygulamanın hatırlatması yeterli. Ölçülen şey 7 günlük geri dönüş.
- Öğrenci sorun bildirirse not edilir: tarih, K kodu, ne oldu.

## Gün 2: kısa görüşme (10 dk, telefon ya da görüntülü)
Amaç: ilk izlenimi hafıza silinmeden yakalamak. Moderatör yönlendirmez, sorar ve susar.
1. "Dünden beri uygulamayı açtın mı? Açtıysan ne zaman, nerede?" (Açmadıysa: "Seni ne durdurdu?")
2. "Son izlediğin sahneyi anlat. Ne oluyordu?" (Anlamayı sınar; doğru/yanlış söylenmez.)
3. "Bir yerde takıldın mı, ya da kapatmak istedin mi? Neresiydi?"
4. "Sahne sonunda 'kolay / tam bana göre / zor' sorusuna ne dedin, neden?"
5. "Hatırlatma geldi mi? Saat sana uydu mu?"
Not formu: K kodu, tarih, her soruya bir satır, öğrencinin kendi cümlesi tırnak içinde.

## Gün 10: kapanış görüşmesi (20 dk)
1. Son test: aynı 26 kelime.
2. Öğrenciden **Ben → Verimi dışa aktar** JSON dosyası istenir. İçinde olay kaydı, sahne sonu anketi (`tip: "anket"`), bırakma noktaları (aşağıdaki oturum kuralına göre) ve **hata günlüğü** (`hatalar`) var.
3. Görüşme soruları:
   - "Bu 10 günde uygulamayı en çok ne zaman açtın? Neden o zaman?"
   - "Hiç yarıda bıraktığın bir sahne oldu mu? Ne oldu o an?" (Dışa aktarımdaki son oturum durumuyla karşılaştır.)
   - "Ben sekmesindeki 'anladığın cümle' sayısı sana doğru geldi mi?"
   - "Bir arkadaşına önerir miydin? Ona ne derdin?"
   - "Bir şeyi değiştirebilseydin ne olurdu?"
4. Öğrenciye teşekkür. İsterse **Ben → Verimi sil**.

## Dışa aktarımı okumak (v0.5)
- **Anlaşılan cümle:** sonuç ekranı ve Ben sekmesi aynı tanımı kullanır (`src/olcum.ts`): anlam kartına doğru cevap, kart başına bir kez. Sınav tipi soru ve "Ek dinle" ayrı sayılır.
- **Oturum** için aynı öğrencinin olaylarını `oturumId` ile grupla. Günlük sırasıyla yalnız aşağıdaki durum olaylarının sonuncusunu say. Anket ve sahne bitişi durumu değiştirmez. Kimliksiz eski kayıtları ayrı incele.
  - `sahne_ac` veya `oturum_dondu` açık ya da sonucu bilinmeyen oturumdur. `oturum_bitti` sonuç sayfasına ulaşıldığını gösterir.
  - `erken_cikis` bölümden düğmeyle çıkıştır (`deger` sahne sırası/toplam sahne). `oturum_birakti` diğer çıkışlardır. İkisi de birer bırakmadır.
  - `oturum_arkada` son durumsa analiz kesiminde olası bırakma say ve ayrı raporla. Öğrenci dönebilir. Sistem uygulamayı yazma bitmeden kapatırsa kayıt eksik kalabilir.
- **Bırakma noktası** için `oturum_arkada` ve `oturum_birakti` olaylarında `deger` sayfa türünü ve sırasını gösterir (ör. `kart:5/12`). `kartId` kartı veya sınav sorusunu belirtir.
- **Anket:** `anket` olayında `deger` = `kolay` | `uygun` | `zor`, `sahneId` = bölüm.
- **Tekrar dinleme:** `tekrar` ve `yavas` olayları kart başına kaç kez tekrar ve yavaş dinlendiğini verir.

## Veri toplama ve saklama
- Dosyalar şifreli bir klasörde, yalnızca K kodlarıyla tutulur.
- Ad ve telefon numarası **aynı klasöre konmaz**.
- Pilot bitince 90 gün içinde silinir (etik kurul aksi yönde bir karar vermedikçe).

## Hata günlüğünü okumak
JSON'daki `hatalar` dizisinde her kayıt `{zaman, mesaj, yigin, kaynak, surum}` alanlarını taşır.
- `kaynak`: `ekran` (ekran çöktü, öğrenci "Tekrar dene" gördü), `genel` (yakalanmamış hata), `olumcul` (uygulama kapandı).
- **Sınır:** yalnızca JavaScript hataları kayıt edilir. Native çökmeler (Swift/Kotlin, ör. video oynatıcı) burada görünmez. Öğrenci "uygulama kapandı" derse ve günlük boşsa sebep büyük olasılıkla native bir çökmedir: telefon modeli ve Android sürümü not edilir.

## Duman testi (her APK ve iOS derlemesinden önce)
| # | Adım | Beklenen |
|---|---|---|
| 1 | Uygulamayı sıfır veriyle aç | Kurulum ekranı, dil seçimi |
| 2 | Kurulumu bitir (A2, bir dizi, bir tür) | Bugün ekranı, "Senin için" satırı, gerekçe etiketi |
| 3 | Önerilen sahneyi aç ve izle | YouTube oynatıcı oynuyor, ses var |
| 4 | Kartları cevapla | Doğru/yanlış geri bildirimi, sonuç ekranı |
| 5 | Hatırlatma saati seç | İzin istenir; Ben sekmesinde saat görünür |
| 6 | Ben → Verimi dışa aktar | Paylaşım ekranı açılır, JSON'da `hatalar` alanı var |
| 7 | Arapça ya da Farsça arayüz | Sağdan sola düzen bozulmuyor |
| 8 | (Geliştirme sürümü) Ben → Hata günlüğünü dene | "Bir şeyler ters gitti" ekranı; dışa aktarımda `kaynak: "ekran"` kaydı |

### Son sonuç: 0.5.0, 2026-12-22
iPhone 18 Pro simülatörü (telefon dili Türkçe) ve Android 16 emülatörü, release derlemeleri.

| Adım | iPhone | Android |
|---|---|---|
| 1, 2 kurulum | geçti | geçti (başlık saatle üst üste biniyordu, düzeltildi) |
| 3 video | geçti (altyazı cevabı gösteriyordu, düzeltildi) | geçti (aynı düzeltme) |
| 4 kartlar, sonuç | geçti | geçti (sonuç ekranı kaymıyordu, düzeltildi) |
| 5 hatırlatma | geçti | geçti |
| 6 dışa aktarma | geçti, JSON'da `hatalar` var | paylaşım açıldı, JSON içeriği okunmadı |
| 7 Arapça | geçti | geçti |
| 8 hata günlüğü | bu turda denenmedi (geliştirme sürümü ister) | denenmedi |

Denenmeyenler: gerçek telefon, sesin duyulması (video oynadı, ses dinlenmedi), Farsça ve Rusça ekranlar, bildirimin saatinde gelmesi.
Test yaparken telefonun dili **Türkçe** olsun: altyazı hatası yalnızca o zaman görünüyordu.

### 0.5.1, 2026-12-23 (kısmi tur: yeni "Bunu Türkçe söyle" adımı)
Android 16 emülatörü, imzalı pilot APK, Farsça arayüz, B1, Yargı sahnesi.
- Geçti: 0.5.0'ın üstüne kurulum, ilk kurulum ekranları, kartlar, yanlış ve ikinci denemede doğru cümle kurma, asıl repliğin çalması, sınav sorusu, sonuç ekranı.
- iPhone 18 Pro simülatörü (Arapça, A2): cümle ilk denemede doğru kuruldu, geçti. 0.5.1 iPhone sürümü derlenmedi, yeni kod 0.5.0 uygulamasına yerleştirilerek denendi.
- Bulunan ve düzeltilen: Android'de Türkçe ekle başlayan Farsça/Arapça ek açıklaması soldan sağa diziliyordu. APK yeniden derlendi; emülatörde Farsça ve Arapça birer açıklama doğru yönde göründü. iPhone'da yeniden bakılmadı.
- Yeniden kurulumda (0.5.1 üstüne 0.5.1) profil ve tekrar kartları korundu.
- Bu turda denenmedi: 5, 6 ve 8. adımlar, 0.5.0'dan geçişte eski verinin korunması (emülatörde veri yoktu), gerçek telefon.

## Pilotun "başarılı" sayılması
Okuma kuralları `pilot-olcutleri.md` içinde. 5 öğrenciyle istatistik yapılmaz; ölçütler **karar verdirici sinyaldir**, kanıt değildir.
