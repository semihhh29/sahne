# Sahne — CEFR eşleme (taslak)

> **TASLAK — Yedi İklim/İstanbul ders kitabıyla bir öğretmen karşılaştırmadı.**
> Seviye ve hedef yapılar `src/sahneler.ts` içindeki `seviye` ve `hedef` alanlarından okundu (2026-12-22). 26 kartın hiçbiri öğretmence doğrulanmadı (bkz. `icerik-dogrulama.md`). Bu belge bir öneridir, müfredat eşlemesi değildir.

## 1. Mevcut 6 sahne

Önerilen A2→B1 sırası: hâl ekleri → -DI / -(y)AcAk → geniş zaman → -(y)Ip / -(y)ken → -mIş → -mAlI / gereklilik → -DIğI / -(y)AcAğI.

| Sıra | Sahne (`id`) | Dizi | Hedef yapı (`hedef`) | CEFR (`seviye`) | Süre | Not |
|---|---|---|---|---|---|---|
| 1 | Metrobüste akbil (`ks-akbil`) | Kara Sevda | Hâl ekleri | A2 | ~61 sn | |
| 2 | Kemal ailesiyle sofrada (`ks-sofra`) | Kara Sevda | -(y)AcAk | A2 | ~66 sn | Kartlarda -mAsI lazım da var |
| 3 | Nihan otobüsle eve geliyor (`ks-nihan`) | Kara Sevda | -(y)Ip | A2 | ~32 sn | Kartlarda -DI ve -mIş (fark etme) de var |
| 4 | Baba oğluyla övünüyor (`ks-mis`) | Kara Sevda | -mIş | A2 | ~26 sn | |
| 5 | Tek İhtiyacım Olan Sensin (`yargi-sensin`) | Yargı | -(y)ken, -mAlI | B1 | ~43 sn | Kartlarda -DIğI için de var |
| 6 | İnsanı iki şey iyileştirir (`tbd-iyilestirir`) | Taşacak Bu Deniz | -(A)rDI, -(A)rmIş | B1 | ~30 sn | |

Sıralama kararları (öğretmen onayı bekliyor):
- `tbd-iyilestirir` geniş zaman basamağında değil, **-mIş'ten sonra** konmalı: -(A)rmIş, -mIş'i bilmeyi gerektirir.
- `yargi-sensin` hem -(y)ken hem -mAlI içeriyor; -mAlI basamağına kondu, çünkü -(y)ken kartı da -mIş kullanıyor.
- **Boşluklar:** tek başına -DI, temel geniş zaman, -DIğI / -(y)AcAğI için sahne yok.
- **Ölçüt uyumsuzluğu:** 4 sahne 60 sn'nin altında; aşağıdaki 60–120 sn ölçütüne uymuyor. Kesilecek mi, uzatılacak mı öğretmenle karar verilmeli.

## 2. 14 yeni sahne için hedef yapı + tema listesi

Bunlar **aranacak sahne türleridir**, bulunmuş sahneler değil. Temaya uyan resmî sahne bulunamazsa satır değişir. Sonuçta 20 sahne: 10 A2, 10 B1.

| # | Basamak | Hedef yapı | Tema | CEFR | Aranan durum |
|---|---|---|---|---|---|
| 7 | 2 | -DI | Resmî kurum | A2 | Biri dün bir dairede başına geleni anlatıyor |
| 8 | 2 | -DI | Ulaşım | A2 | Kaçırılan otobüs / kaybolan eşya anlatılıyor |
| 9 | 1 | Hâl ekleri | Sağlık | A2 | Hastanede ya da eczanede yer, yön soruluyor |
| 10 | 1 | Hâl ekleri | Kira / alışveriş | A2 | Pazarda, markette fiyat ve miktar |
| 11 | 2 | -(y)AcAk | İş | A2 | Ertesi günün iş planı konuşuluyor |
| 12 | 3 | Geniş zaman | Aile | A2 | Ailede kim ne yapar, alışkanlıklar |
| 13 | 3 | Geniş zaman | İş | A2 | İş görüşmesi: "Ne iş yaparsınız?" |
| 14 | 4 | -(y)Ip | Ulaşım | A2 | Yol tarifi: "düz gidip sağa dönün" |
| 15 | 4 | -(y)ken | Sağlık | B1 | Doktora şikâyet: "yürürken ağrıyor" |
| 16 | 5 | -mIş | Aile | B1 | Aile içinde duyulan haber aktarılıyor |
| 17 | 6 | -mAlI / -mAsI gerekiyor | Resmî kurum | B1 | Gereken belgeler sayılıyor |
| 18 | 6 | -mAlI / gereklilik | Kira / alışveriş | B1 | Ev sahibi kuralları, depozito |
| 19 | 7 | -DIğI | Kira / alışveriş | B1 | Aldığı ürünü geri vermek isteyen biri |
| 20 | 7 | -(y)AcAğI | İş | B1 | "Başlayacağınız tarih", işe başlama koşulları |

Tema dağılımı: resmî kurum 2, sağlık 2, ulaşım 2, iş 3, kira/alışveriş 3, aile 2.

## 3. Sahne seçme ölçütleri

Bir sahne **hepsini** karşılamalı; biri eksikse not düşülüp öğretmene sorulur.

1. **Net ses:** müzik ya da gürültü konuşmanın üstüne binmiyor; kulaklıksız telefon hoparlöründe anlaşılıyor.
2. **Az üst üste konuşma:** aynı anda iki kişinin konuştuğu bölüm yok ya da çok kısa.
3. **Hedef yapı ≥3 kez:** hedef yapı sahnede en az 3 ayrı cümlede geçiyor (kartlarda ölçülebilmesi için).
4. **60–120 sn:** sahne aralığı (`kaynak.bas`–`kaynak.son`) bu süre içinde.
5. **Argo / şiddet az:** küfür, ağır argo, şiddet ya da cinsellik yok ya da sahnenin merkezinde değil; sınıfta gösterilebilir.
6. **Gömülebilir resmî kanal:** video yapımcının ya da kanalın **resmî** YouTube hesabında ve gömmeye açık. Yeniden yüklemeler, kesitler, hayran kanalları kullanılmaz. Gömme izni zamanla kapanabilir; her dönem başında yeniden kontrol edilir.

Ek öneri: aynı diziden ardışık 3'ten fazla sahne olmasın; konuşanlar hem kadın hem erkek olsun.
