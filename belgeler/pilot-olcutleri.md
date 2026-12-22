# Pilot ölçütleri: kişiselleştirme işe yarıyor mu?

Bu ölçütler pilottan **önce** yazıldı. Sonuç ne çıkarsa çıksın aynı ölçütlerle okunur; sonradan ölçüt değiştirilmez.

## Ne değişti (sınanan şey)
- **Seviye (A1–B2):** içeriği değil, desteği değiştirir. Etkilediği şeyler:
  - ses hızı
  - altyazının ne zaman açıldığı
  - önden gösterilen kelime sayısı
  - soru dili
  - kart sayısı ve sırası

  Sahneler şimdilik A2–B1 düzeyinde. A1 ve B2 öğrencisine bu açıkça söylenir.
- **Sıralama:** sıradaki bölüm kurala dayalı bir puanla seçilir. Puana giren şeyler:
  - yarım kalan bölüm
  - vakti gelen tekrar
  - seviye uyumu
  - sevilen tür
  - izlenen ya da takip edilen dizi

  Her önerinin yanında gerekçesi gösterilir.
- **Hatırlatma:** saati öğrenci kendisi seçer, isterse hiç seçmez.

## Ölçütler

| Ölçüt | Tanım | Kaynak (olay kaydı) | Eşik (başarılı sayılır) |
|---|---|---|---|
| Tamamlama | İlk açılan bölümün bütün sahnelerini bitiren öğrenci oranı | `sahne_bitti`, `erken_cikis` | ≥ %60 |
| 7 gün dönüş | Kayıttan sonraki 2.–7. günlerden birinde en az bir sahne bitiren oran | `kayit`, `sahne_bitti` | ≥ %40 |
| Kelime kazanımı | 26 hedef kelimede ön test ile son test arasındaki fark | sınıf içi kâğıt test | ortalama ≥ +5 kelime |
| Yerleştirme uyumu | Kurulumdaki önerilen seviye ile ilk 3 sahnedeki anlam doğru oranının uyumu | `kayit` (öneri), `cevap` | Önerisi B1 olanların oranı, A2 olanlardan yüksek |
| Seviye önerisi | "Seviyeni değiştir" önerisi gösterilenlerden kabul edenler | `seviye_oneri`, `profil_degisti` | Yalnızca raporlanır (eşik yok) |
| Yakında türleri | Sevilen türlerde içeriği olmayanların payı | `kayit` (tur) | Yalnızca raporlanır: bir sonraki lisans önceliği |

## Okuma kuralları
- **Pilot küçük** (5–15 öğrenci). Sonuçlar yön gösterir, kanıt değildir; yüzdeler sayılarla birlikte yazılır ("8 kişiden 5'i").
- **Karşılaştırma grubu yok.** "Kişiselleştirme X'i artırdı" denmez; yalnızca "eşik tuttu ya da tutmadı" denir.
- **Darboğaz içerik.** Öğretmenin onayladığı sahne 30'u geçmeden tür ve seviye uyumu sınırlı kalır. Bu sonuç zayıf çıkarsa önce içerik artırılır.
- **Gizlilik.** Öğrenciye puan, Elo ya da yüzde gösterilmez. Rapordaki `seviye` ve `tur_secimi` dışında kişisel tercih toplanmaz.
