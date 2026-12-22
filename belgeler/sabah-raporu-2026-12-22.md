# Sabah raporu: 4. tur (22 Aralık 2026)

## Simülatörde denendi ve çalışıyor
- **Giriş ekranı**: karşılama → dil seçimi → 3 yöntem ekranı → gerçek deneme kartı → seviye → plan → rıza → Bugün. Veri sıfırlanıp Farsçayla baştan sona yürütüldü.
- **Tam dil kapsamı**: Darija, Farsça ve Rusçada sekme adları dahil tüm arayüz o dilde görünüyor. "Uygulamanın dili: Türkçe" seçilince menüler Türkçe, altlarında öğrencinin dilinde karşılık çıkıyor.
- **Bugün ekranı**: kart sade halde açılıyor; dokununca bağlam ve 10 kelimeyle genişliyor. Ekran okuyucu "genişletildi" bilgisini alıyor.
- **Hata bildir**: kartta düğme var, 4 seçenek sunuyor ve teşekkür mesajı gösteriyor. Bildirim cihazda tutuluyor.
- **Silme uyarısı**: öğrencinin dilinde ve tam Türkçe metinle çıkıyor.
- **Koyu tema ve en büyük yazı boyutu**: Bugün (açık ve kapalı kart) ile Ben ekranında taşma yok.
- **Kod kontrolleri**: `tsc` hatasız, `expo lint` temiz, `npm test` 25/25 geçti. Bu testlerden biri her dilde her anahtarın çevrildiğini, biri de ekranlarda sabit Türkçe metin kalmadığını denetliyor.

## Bu gece düzeltilen çeviri hataları (DeepL kaynaklı)
- "Tekrar" sekmesi: fa "نقد و بررسی" → "مرور", ru "Обзор" → "Повторение".
- "Dizilerim" sekmesi: ar, fa ve ru "serim" anlamına geliyordu; "dizilerim" olarak düzeltildi.
- Leitner kutuları: ru "Урегулировано" ve fa "حل‌شده" ("çözüldü" anlamında) → "Закреплено" ve "جاافتاده".
- "Türkçe hayatım": "Türkiye'deki hayatım" olarak çevrilmişti; düzeltildi.
- fa: "نادرک" ve "تب Me" ifadeleri düzeltildi.
- Düzeltmeler `scripts/el-ceviri.json` dosyasında; DeepL yeniden çalıştırılsa da korunuyor.
- Son düzeltmeler testten geçti ama simülatörde yeniden yüklenip görülmedi.

## Doğrulanmadı
- **Oturum sonu sayfası** ("Tekrar gelecek cümleler", "Sırada"): kodda var, ekranda görülmedi. Görmek için 4 sahnenin tüm kartlarının bitirilmesi gerekiyor.
- **Hareket azaltma**: kodda `useReducedMotion` var, cihazda açıp denenmedi.
- **Ekran okuyucu**: VoiceOver ile tam tur yapılmadı; yalnızca etiketler kontrol edildi.
- **Sağdan sola düzen**: Arapça ve Farsçada metin sağa hizalı, ama satır ve sütun sırası aynalanmıyor (ikonlar solda kalıyor).
- **25 kartın zaman sapma ölçümü**: araç hazır, ölçümü bir insanın dinleyerek yapması gerekiyor.

## Bilinçli bırakılanlar
- **Haftalık hedef** hâlâ sahne sayıyor, plandaki gibi oturum saymıyor.
- **Kart durumu**: `durum` alanı eklenmedi, mevcut `dogrulandi` alanı kullanılıyor.
- **npm audit**: 19 açık var (7 orta, 12 yüksek). `npm audit fix --force` yıkıcı olduğu için çalıştırılmadı.
- **Expo Go dişlisi**: tarih ve "Geç" düğmesinin üstünü örtüyor. Gerçek derlemede bu düğme olmuyor.
- **Arapça ve Darija tekil/çoğul**: "1 مشاهد" gibi tekil sayıyla çoğul kullanımı duruyor.

## Senin yapman gerekenler
1. **Çevirileri anadili konuşanlara okut** (ar, ary, fa, ru). Rıza metinleri de buna dahil. Hiçbiri anadili konuşan biri tarafından okunmadı.
2. **İçerik doğrulama**: TÖMER öğretmeniyle 25 kartı `belgeler/icerik-dogrulama.md` listesine göre kontrol et.
3. **Kullanıcı testi**: 5 öğrenciyle `belgeler/kullanici-testi.md` dosyasındaki testi yürüt. Katılımcı metni `belgeler/katilimci-bilgilendirme.md` dosyasında.
4. **Etik kurul başvurusu**: onay gelene kadar araştırma seçeneği "pilot" olarak kalıyor.
5. **Lisans e-postaları**: senin "başla" demeni bekliyor.

## Bu turda yapılmadı
- CocoaPods ve yerel derleme
- Yeni diziler
- Sunucu
