# Sahne — Kurum paketi (taslak)

> **TASLAK — gönderilmedi.** Bu belge bir TÖMER merkezine götürülmek için hazırlandı; hiçbir kuruma iletilmedi. 26 kartın hiçbiri öğretmence doğrulanmadı. Hukuki maddeler bir hukukçu tarafından **incelenmedi**.

## (a) Doğru konumlama

- **Öğrenciye:** "Diziyle Türkçe."
- **Kuruma:** "B1 dinleme pratiği, CEFR'e eşlenmiş, TÖMER derslerini tamamlar." (Eşleme: `cefr-esleme.md`, o da taslak.)
- **Denmeyecek:** "TÖMER sınavına hazırlar." Nedenleri:
  1. Sınavın biçimi, süresi ve soru türleriyle hiçbir karşılaştırma yapılmadı; kanıtsız bir iddia olur.
  2. Kartlar öğretmence doğrulanmadı; sınav başarısına etkisi ölçülmedi.
  3. Kurumun adını sınav hazırlığıyla birlikte kullanmak, kurumun onayı varmış gibi okunur ve yanıltıcı tanıtım sayılabilir.
  4. Uygulama yalnızca dinlemeyi çalıştırır; okuma, yazma ve konuşma yok.

## (b) Ücretsiz pilot önerisi (tek sayfa)

| Başlık | Öneri |
|---|---|
| Kapsam | 1 sınıf, ~10 öğrenci (A2 sonu – B1), 4 hafta |
| Öğrencinin yükü | Haftada 3 kez ~10 dk, ders dışında, kendi telefonunda |
| Öğretmenin yükü | Ön ve son testi uygulamak, haftada 1 CSV özetine bakmak, sonda 15 dk görüşme |
| Ölçüm | Pilot başında ve sonunda aynı biçimde 10 soruluk dinleme testi (testi öğretmen seçer ya da onaylar) |
| Veri | Hesap yok, sunucu yok; ilerleme yalnızca öğrencinin telefonunda. Öğretmene yalnızca adsız CSV özeti, öğrencinin kendisi paylaşırsa |
| Etik | Kurumun etik kurulu ya da yetkili birimi onay vermeden pilot başlamaz; öğrenciler bilgilendirilmiş onam verir (`katilimci-bilgilendirme.md`) |
| Ücret | Pilot ücretsiz. Video erişimi hiçbir zaman ücretli olmaz |
| Pilot öncesi şart | Bir öğretmenin 26 kartı kontrol etmesi (~30–40 dk) |

Not: "Öğretmene gönder" (CSV) uygulamada var; ayrıntılar en alttaki bölümde.

## (c) Bağlayıcı olmayan niyet mektubu (taslak)

> **[Kurum adı]** — **[Tarih]**
>
> Konu: Sahne uygulaması ücretsiz pilot çalışmasına katılma niyeti
>
> 1. **[Kurum adı]**, Sahne uygulamasının ücretsiz pilot çalışmasına katılmaya **niyetli** olduğunu bildirir.
> 2. Pilot, **[sınıf/şube kodu]** sınıfında, yaklaşık **[öğrenci sayısı]** öğrenciyle, **[dönem / başlangıç–bitiş tarihi]** arasında yapılması düşünülmektedir.
> 3. Kurumun bu pilot için **hiçbir ödeme yükümlülüğü yoktur.**
> 4. Bu mektup **bağlayıcı değildir**; taraflardan biri herhangi bir zamanda gerekçe göstermeden vazgeçebilir.
> 5. Uygulama hesap ve sunucu kullanmaz; öğrenci verisi öğrencinin cihazında kalır. Taraflar 6698 sayılı KVKK'ya uygun davranır; öğretmene yalnızca adsız özet iletilir.
> 6. Pilot, kurumun etik kurulu ya da yetkili biriminin **onayı alındıktan sonra** başlar.
> 7. Kurum, pilot sonrasında olası bir kurumsal kullanım ve fiyat konusunu **görüşmeye açıktır**; bu bir taahhüt değildir.
> 8. Temas kişisi: **[Ad Soyad]**, **[Unvan]**, **[e-posta / telefon]**
>
> İmza: ____________ Ad Soyad: **[Ad Soyad]** Kurum: **[Kurum adı]** Kaşe/Mühür: ____________
>
> Geliştirici adına: **[Ad Soyad]** İmza: ____________

## (d) Örnek öğretmen raporu (CSV)

Sütunlar uygulamanın ürettiği dosyayla aynıdır: `sinif_kodu`, `ogrenci_id` (adsız kod), `hafta_basi` (haftanın pazartesisi), `sahne_bitti`, `anlam_dogru`/`anlam_toplam` (anlam kartları), `ek_dinle_dogru`/`ek_dinle_toplam` ("Ek dinle" kartları), `sinav_tipi_dogru`/`sinav_tipi_toplam`, `kelime_eklenen`, `golgeleme_sayisi` (oyuncuyla karşılaştırılan kayıt; puan yok), `soru_suresi_dk`, `ekler` (ek başına doğru/toplam), `seviye` (öğrencinin seçtiği A1–B2), `tur_secimi` (sevdiği türler).

**Aşağıdaki satırlar UYDURMADIR; gerçek bir öğrenciye ait değildir, yalnızca biçimi gösterir.**

```csv
sinif_kodu,ogrenci_id,hafta_basi,sahne_bitti,anlam_dogru,anlam_toplam,ek_dinle_dogru,ek_dinle_toplam,sinav_tipi_dogru,sinav_tipi_toplam,kelime_eklenen,golgeleme_sayisi,soru_suresi_dk,ekler,seviye,tur_secimi
B1-ORNEK,o01,2027-01-04,2,6,9,1,2,1,1,3,4,24,-mIş 2/3; Hâl ekleri 1/1,B1,aile; gerilim
B1-ORNEK,o02,2027-01-04,1,3,4,0,1,0,0,0,0,11,
```

## (e) Fiyat

Rakam önerilmez. Merkeze yalnızca şu sorular sorulur:
1. Benzer ek kaynaklar (dijital platform, ders kitabı eki) için şu an ne ödüyorsunuz, kim karar veriyor?
2. Satın alma öğrenci başına mı, sınıf başına mı, yıllık lisans mı yapılıyor?
3. Bütçe hangi dönemde ayrılıyor; pilot sonucu hangi tarihe kadar elinizde olmalı?
4. Ücretli bir sürümde neye değer verirsiniz: öğretmen raporu, daha çok sahne, kendi sınıfınıza özel sahne seti?
5. Fatura, sözleşme ya da tedarikçi kaydı için ne gerekiyor?

Hatırlatma: ücret ancak öğretmen araçları ve raporlama için konuşulur; **video erişimi asla ücretli olmaz.**

## (f) Riskler

| Risk | Durum | Ne yapılmalı |
|---|---|---|
| YouTube API Hizmet Şartları: ücretli bir ürünün içinde gömülü videoya erişimin sınırlanması kısıtlı olabilir | **Doğrulanmadı.** Hukuk görüşü alınmadı | Kurumsal ücret konuşulmadan önce bir hukukçuya sorulmalı |
| İçerik lisansı yok: diziler yapımcılara ait; yalnızca resmî kanal gömmesi kullanılıyor | Hiçbir yapımcıyla anlaşma yok | Kesit indirilmez, kopyalanmaz; lisans olmadan kendi dosyası oynatılmaz |
| Kartlar öğretmence onaylanmadı (26 / 26) | Metin, konuşan, seviye ve çeviriler kontrol edilmedi | Pilot öncesi `icerik-dogrulama.md` tamamlanmalı |
| Gömme kapanabilir: kanal videoyu kaldırabilir ya da gömmeyi kapatabilir | Kontrol bizde değil | Pilot boyunca haftalık kontrol; kapanan sahne yerine yedek sahne |
| CEFR eşlemesi kitapla karşılaştırılmadı | `cefr-esleme.md` taslak | Öğretmen Yedi İklim / İstanbul ile karşılaştırmalı |

## Ödev bağlantısı ve öğretmen raporu (uygulamada var)

- **Ödev bağlantısı:** öğretmen bir sahneyi `sahne://sahne/<sahne-id>` biçiminde paylaşır (ör. `sahne://sahne/yargi-sensin`). Uygulama yüklü telefonda bağlantı doğrudan o sahneyi açar. Sahne kimlikleri `belgeler/cefr-esleme.md` tablosunda.
- **Sınıf kodu:** öğrenci Ben ekranında isteğe bağlı bir kod yazar (ör. `TOMER-B1-A`). Ad, e-posta istenmez.
- **"Öğretmene gönder":** son 4 haftanın özeti CSV olarak öğrencinin seçtiği uygulamayla (e-posta, WhatsApp) gider. Sütunlar: `sinif_kodu, ogrenci_id, hafta_basi, sahne_bitti, anlam_dogru, anlam_toplam, ek_dinle_dogru, ek_dinle_toplam, sinav_tipi_dogru, sinav_tipi_toplam, kelime_eklenen, golgeleme_sayisi, soru_suresi_dk, ekler, seviye, tur_secimi`. Sunucu yok; öğretmen CSV'leri bir tabloda birleştirir.
