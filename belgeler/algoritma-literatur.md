# Sahne'nin öğrenme algoritması: literatür, GitHub taraması ve konsey kararı

Tarih: 22 Aralık 2026. Durum: uygulandı (kayıt şeması v4). Öğretmen ve anadili kontrolü bekliyor.

## Kısa karar

- **Tekrar zamanlaması:** FSRS (ts-fsrs 6, MIT). Varsayılan ağırlıklar, hatırlama hedefi 0,9 ve tek bir öğrenme adımı (10 dakika). Kişiye özel ayar yok.
- **Zamanlayıcıya giden not:**
  - Yanlış ya da "Emin değilim" → Again.
  - Altyazı, yavaşlatma ya da tekrar oynatma ile doğru → Hard.
  - Yardımsız doğru → Good.
  - Easy kullanılmaz.
- **Ek becerisi:** Her ek için Elo puanı tutulur, şans düzeltmesiyle: P = 1/3 + 2/3·σ(θ − d). Puan yalnızca içeride kaydedilir, ekranda gösterilmez. Yalnızca geçerli kanıtla güncellenir: minimal çift kartları (`kanit: 'ek'`) ve "Ek dinle" kartları.
- **Öğretim yöntemleri:**
  - Önce anlam, sonra biçim.
  - Sahnenin ilk izlenişinde altyazı kapalı.
  - Tekrarda ekler karıştırılır.
  - Ek sorusundan sonra ekin ne işe yaradığı açıkça yazılır (üstdilsel geri bildirim).
- **Dürüst ilerleme:** Yalnızca ham sayılar gösterilir ("-mIş: 5 denemede 4 doğru"). Yüzde, "ustalık" ya da "uyarlanabilir/yapay zekâ" iddiası yok.

## Literatür (özet)

| Alan | Bulgu | Sahne'de |
|---|---|---|
| Bellek | Geri çağırma pratiği ve aralıklı tekrar kalıcılığı artırır (Karpicke ve Roediger 2008; Cepeda ve ark. 2006). Bjork'un "istenen zorluklar" ilkesi. | Her kart bir geri çağırma sorusu; FSRS aralıkları |
| Zamanlayıcı | Leitner → SM-2 → HLR (Settles ve Meeder 2016) → FSRS (açık srs-benchmark'ta SM-2'den daha iyi) | FSRS, varsayılan ayarlarla |
| Öğrenen modeli | Elo az veriyle sağlam çalışır (Pelánek 2016). BKT, PFA ve DKT çok veri ister. | Elo, yalnızca içeride |
| Uyarlamalı test | IRT/CAT için kalibre edilmiş bir soru bankası gerekir. | Ertelendi |
| İçerik seçimi | Çok kollu haydut ile içerik seçimi (ZPDES; Clement ve ark. 2015) | Ertelendi |
| Girdi | i+1 (Krashen). TV için %95 kapsam ≈ 3.000 kelime ailesi, %98 kapsam ≈ 7.000 (Webb ve Rodgers 2009). Dar izleme (Rodgers ve Webb 2011). | Dizi takibi; kapsama dayalı öneri ertelendi |
| Altyazı | Aynı dilde altyazı dinlediğini anlamaya ve kelime öğrenmeye yardım eder (Montero Perez ve ark. 2013 meta-analizi); ilk izleyişte altyazısız dinleme dinleme becerisini zorlar. | İlk izleyişte kapalı, sonra açılır |
| Biçime odaklanma | İşleme odaklı öğretim: ek tek ipucu olacak şekilde kurulan seçenekler (VanPatten 2004). Açık düzeltici geri bildirim örtük olandan etkili (Li 2010; Lyster ve Saito 2010). | Minimal çiftler, "Ek dinle", ek açıklaması |
| Karıştırma | Karışık uygulama ayırt etmeyi güçlendirir (Rohrer ve Taylor 2007). | `ogrenme/karistir.ts` |
| MALL | Derlemeler uyarlanabilirlik ve oyunlaştırmayı olumlu buluyor. Öğrenen modelini açık algoritmalarla anlatan güncel bir derleme bulunamadı. | Araştırma fırsatı |

## GitHub taraması

| Proje | Ne işe yarar | Lisans | Karar |
|---|---|---|---|
| open-spaced-repetition/ts-fsrs | FSRS, saf TypeScript | MIT | **Kullanılıyor** |
| duolingo/halflife-regression | HLR | MIT | Ertelendi (eğitim verisi gerekir) |
| CAHLR/pyBKT | BKT | MIT | Ertelendi |
| yeatmanlab/jsCAT | IRT ile uyarlamalı test | ISC | Ertelendi (kalibre soru bankası gerekir) |
| hermitdave/FrequencyWords | OpenSubtitles Türkçe sıklık listesi | Kod MIT, veri CC BY-SA 4.0 | Ertelendi (kök bulucu ve lisans kontrolü gerekir) |
| rspeer/wordfreq | Sıklık verisi | Veri CC BY-SA 4.0 | Ertelendi |
| ahmetaa/zemberek-nlp, Zeyrek | Türkçe biçimbilim çözümleyici | Apache 2.0 / MIT | Ertelendi (yalnızca çevrimdışı betikte kullanılacak) |

## Konsey (4 üye, isimsiz değerlendirme)

| Yanıt | Üye | Ortalama sıra |
|---|---|---|
| D | Uygulamalı dilbilimci (SLA/MALL) | 1,75 |
| B | Şüpheci | 2,50 |
| A | Öğrenme bilimi modelcisi | 2,75 |
| C | Mobil mühendis | 3,00 |

**Uzlaşılanlar:**
- 26 kart ve 5 kullanıcıyla hangi zamanlayıcının seçildiği küçük fark yaratır; asıl zayıflık kartların topladığı kanıt.
- Dürüst kayıt tutmak ve ölçmek, yeni algoritma eklemekten önce gelir.

**Ayrışma:** Şüpheci FSRS'yi bile erken buldu. Karar: FSRS varsayılan ayarlarla ve geri alınabilir biçimde eklendi. Leitner kutuları bir sürüm boyunca `ilerleme.kutular` içinde dokunulmadan saklanıyor.

**Düzeltilen hata:** Anlam kartlarından ek becerisine puan yazılmıyor. Bu kartlarda cevap bağlamdan bulunabilir ve şansla doğru bilme olasılığı 1/3'tür.

## Geçiş eşiği (ne zaman ne açılır)

| Ne | Ne zaman açılır |
|---|---|
| FSRS ağırlıklarını kişiye göre ayarlama, HLR, BKT | Yaklaşık 30 aktif kullanıcı ve 1.000'den fazla tekrar olayı; değerlendirme betiğinde varsayılan FSRS'nin kalibrasyonu açıkça bozuk çıkarsa |
| IRT ile uyarlamalı test | Her maddeye en az ≈ 50 farklı öğrencinin cevabı |
| ZPDES ya da haydut ile içerik seçimi | En az 30 sahne ve yukarıdaki kullanıcı eşiği |
| Kapsama dayalı sahne önerisi | Zeyrek ile çevrimdışı kök bulma ve sıklık verisinin lisans kontrolü |

## Kodda nerede

- `src/ogrenme/not.ts`: davranış sinyallerinden FSRS notuna.
- `src/ogrenme/fsrs.ts`: ts-fsrs sarmalayıcısı ve Leitner'dan göç.
- `src/ogrenme/elo.ts`: ek başına Elo.
- `src/ogrenme/karistir.ts`: tekrarda karıştırma.
- `src/kayit.ts`:
  - kayıt şeması v4 ve göç;
  - parçalı olay günlüğü (her parçada 200 olay, en çok ≈ 20.000 olay);
  - ek sayıları.
- `scripts/degerlendir.mjs`: dışa aktarılan günlükten log loss ve kalibrasyon hesabı.

## Sınırlar

- 5 kişilik pilotun sonuçları yalnızca betimseldir; istatistiksel sonuç çıkarılmaz.
- FSRS ve Elo öngörüleri bu turda doğrulanmadı; ilk veri pilottan gelecek.
- "Ek dinle" kartları ve minimal çift şıkları taslaktır (`dogrulandi: false`); TÖMER öğretmeninin kontrolü gerekiyor.
