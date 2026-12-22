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

## Gün 1–13: kendi başına kullanım
- Moderatör günlük mesaj atmaz; uygulamanın hatırlatması yeterli. Ölçülen şey 7 günlük geri dönüş.
- Öğrenci sorun bildirirse not edilir: tarih, K kodu, ne oldu.
- Gün 7'de öğrenciden **Ben → Öğretmene gönder** CSV'si istenir (ara bakış).

## Gün 14: kapanış
1. Son test: aynı 26 kelime.
2. Öğrenciden **Ben → Verimi dışa aktar** JSON dosyası istenir. İçinde olay kaydı ve **hata günlüğü** (`hatalar`) var.
3. Kısa anket (5 soru) ve "bir şeyi değiştirebilseydin ne olurdu?" sorusu.
4. Öğrenciye teşekkür. İsterse **Ben → Verimi sil**.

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

## Pilotun "başarılı" sayılması
Okuma kuralları `pilot-olcutleri.md` içinde. 5 öğrenciyle istatistik yapılmaz; ölçütler **karar verdirici sinyaldir**, kanıt değildir.
