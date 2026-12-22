# Konsey kararı: denetçi ve "kendi dizini ekle"

22 Aralık 2026. Üç Claude üyesi ve Codex; anonim karşılıklı sıralama yapıldı. Hukuki görüş değildir.

**Karar:** Denetçi şimdi, yayın öncesi otomatik kapı olarak kurulur. "Kendi dizini ekle" önce yalnız kurucunun gördüğü, yayımlanmayan küçük bir deneme olarak yapılır; herkese açılması ölçüm, talep ve hak sorusuna bağlıdır.

| Yanıt | Üye | Ortalama sıra |
|---|---|---|
| C | Mimar (Claude) | 1,00 |
| B | Veri kalitesi (Codex) | 2,25 |
| A | Şüpheci (Claude) | 3,00 |
| D | Ürün ve dil öğretimi (Claude) | 3,75 |

## Uzlaşılanlar
- Sıfır hata vaat edilemez. 300 kartta hiç hata görülmese bile gerçek oran yaklaşık %1 olabilir. Hedef: şüpheli kart yayımlanmaz.
- Denetçi telefonda değil, içerik hazırlanırken çalışır. Telefonda "hata bildir" ve uzaktan kapatılabilen kart listesi olur.
- "Kendi dizini ekle" herkese açık olarak şimdi çıkmaz. Birinci turda dört üye de tümden erteledi; ikinci turda dördü de bunu fazla bulup kapalı bir deneme önerdi.

## Yapı
1. **Yayın kapısı:** kurallar + metin denetimi + sesten ikinci döküm + soru denetimi. Uyuşmayan kart elenir. İnsan onayı (`dogrulandi`) ile makine denetimi ayrı alanlarda tutulur; metin değişince ikisi de düşer.
2. **Geri bildirim:** "hata bildir" bugün yalnız telefonda kalıyor; küçük bir uç noktaya gitmeli. Kapalı kart listesi açılışta okunur.
3. **Kendi dizini ekle denemesi:** bağlantı + 30–90 sn kesit → döküm → denetçi → 3 soru. Yalnız geliştirme ortamında, resmî kanaldan 2–3 kesitle.

## Hedefler (kanıtlanmadı)
Yayına geçen hatalı kart < %1; hata yakalama > %95; sağlam kartı eleme < %10–20.

## Açık kalanlar
- Gemini'nin Türkçe dizi sesini ne kadar doğru duyduğu ölçülmedi. Yetersiz çıkarsa yedek yol yok: izinli ses gerekir.
- YouTube bağlantısının Gemini ile ticari kullanımı: Google forumunda soruldu, resmî yanıt yok. Aynı belirsizlik denetçiyi ve mevcut 26 kartı da etkiler.
- Gömülü videoyu izletmek için ücret alınamaz (YouTube Developer Policies III.F.3.a).
- Gemini'nin YouTube özelliği "preview"; koşulları değişebilir. Ücretsiz katmanda girdi ve çıktılar ürün geliştirmede kullanılır, insan okuyabilir; öğrenci verisi gönderilmez. AEA, İsviçre ve BK kullanıcılarına ücretli katman gerekir. 18 yaş altına yönelik uygulamada kullanılamaz.

Kaynaklar: <https://ai.google.dev/gemini-api/docs/video-understanding>, <https://ai.google.dev/gemini-api/terms>, <https://developers.google.com/youtube/terms/developer-policies>, <https://discuss.ai.google.dev/t/terms-for-passing-public-youtube-urls-to-gemini-api-in-a-commercial-app-which-document-governs-this/189597>
