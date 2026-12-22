# Kendi dizini ekle (kapalı deneme)

22 Aralık 2026. Konsey kararı: `konsey-denetci-ve-kendi-dizini-ekle.md`. Yalnızca geliştirme sürümünde görünür; yayın sürümünde düğme ve ekran kapalıdır.

## Nasıl denenir
1. Bilgisayarda `npm run kendi-dizi -- --ag` çalıştır (telefon aynı Wi-Fi'da olmalı; tarayıcı ya da simülatör için `--ag` gerekmez).
2. Uygulamada **Dizilerim → Kendi dizini ekle (deneme)**.
3. Resmî kanaldan bir YouTube bağlantısı yapıştır, 30–90 saniyelik kesiti yaz, **Soruları hazırla**'ya bas.

## Nasıl çalışır
1. YouTube'a videonun gömülebilir olup olmadığı sorulur.
2. İki farklı Gemini modeli kesiti ayrı ayrı dinler. Yalnızca ikisinin de birebir aynı duyduğu cümleler kalır.
3. Bir model bu cümlelerden soru yazar; başka bir model doğru şıkkı bilmeden çözer. Yanlış çözdüğü soru atılır.
4. En az 3 soru kalmazsa hiç soru gösterilmez.

## Sınırlar
- Soruları bir insan kontrol etmez. İki model aynı hatayı yaparsa yanlış cümle geçebilir.
- Sonuçlar ilerlemeye ve tekrara yazılmaz.
- Kesit başına 4 Gemini isteği gider; ücretsiz günlük hak model başınadır ve replik denetçisiyle ortaktır.
- Kanalın resmî olup olmadığını uygulama bilemez; kanal adını gösterir, kontrol kullanıcıdadır.
- Herkese açmak için bir sunucu, talep ve hak (YouTube, Gemini koşulları) sorularının yanıtı gerekir.
- Dökümler yalnızca bilgisayarda, git dışındaki `node_modules/.cache/kendi-dizi/` klasöründe durur.

## İkinci deneme
Kara Sevda 1. Bölüm, 6:47–7:19: 16 saniyede 3 soru çıktı, 17 cümlenin 8'inde iki model anlaştı. Bir soruda erkek karakter için "she" yazılmıştı; soru yazan modele cinsiyet uydurmama kuralı eklendi. Tekrarında model cümleyi yine seçti, bu kez doğru zamirle; kural tek başına yetmiyor.

## İlk deneme
Kara Sevda 1. Bölüm, 11:36–12:42: 3 soru çıktı, tarayıcıda baştan sona çözüldü. Tek kesit; doğruluk oranı ölçülmedi. Telefonda denenmedi.
