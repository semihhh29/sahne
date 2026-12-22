# Sahne — İçerik doğrulama kontrol listesi

26 kartın **hiçbiri henüz bir insan tarafından kontrol edilmedi.** Cümle metinleri ve zamanlar YouTube'un otomatik altyazısından, konuşanlar sahne bağlamından çıkarıldı. Şık çevirileri DeepL'den geldi; Darija (ary) elle yazıldı. Yayında yalnızca `dogrulandi: true` olan kartlar sorulur; bu liste o işaretin dayanağıdır.

Kaynak: `uygulama/src/sahneler.ts` (bu liste o dosyadan okundu, 2026-12-22). Dosya değişirse liste yeniden çıkarılmalı.

## Kim, ne kontrol eder?

| Rol | Kaç kişi | Kontrol ettiği sütunlar |
|---|---|---|
| TÖMER öğretmeni | Kart başına 1 öğretmen (26 kartı tek öğretmen yapabilir) | Metin doğru, Konuşan doğru, Seviye uygun |
| Anadili konuşan gönüllü | Her dil için 1 gönüllü: en, ar, ary, fa, ru (toplam 5) | Çeviri doğru (yalnızca kendi dili) |

Kontrol eden kişinin adı yalnızca kurucunun kendi kaydında tutulur; bu belgeye baş harf yazılması yeterli.

## Sütunlar ne demek?

- **Metin doğru:** Videodaki cümle tam olarak bu mu? Videoyu kartın zamanında dinle. Eksik, fazla ya da yanlış kelime varsa doğrusunu "Not"a yaz. (Kart zamanları ±0,5 sn kayabilir; zaman yanlışsa onu da not et.)
- **Konuşan doğru:** Cümleyi listede yazan karakter mi söylüyor? İki kişi konuşuyorsa (— ile ayrılmış kartlar) ikisini de kontrol et.
- **Seviye uygun:** Cümle, sahnenin seviyesindeki (A2 ya da B1) bir öğrenci için uygun mu? Hedef dil bilgisi yapısı cümlede gerçekten var mı?
- **Çeviri doğru:** Gönüllü, kendi dilindeki 3 şıkkı okur. (1) Doğru şık Türkçe cümleyle aynı anlamda mı? (2) Yanlış iki şık açıkça yanlış ama makul mü? (3) Dil doğal mı? Üçü de evetse kutuyu işaretle.

İşaretleme: ☑ evet · ✗ hayır (Not'a sebep yaz) · ? emin değilim.

## Nasıl kontrol edilir?

**Öğretmen için:**
1. Kurucu telefonda geliştirme modunda uygulamayı açar (taslak kartlar "taslak · kontrol edilmedi" etiketiyle görünür).
2. Her sahnede "Sahneyi izle" ile videoyu oynat, her kartın cümlesini dinle.
3. Bu tabloya işaretle. Bir sahne ≈5 dk; 26 kart toplam ≈30–40 dk.

**Gönüllü için:**
1. Uygulamada **Ben → Ana dilin** ile kendi dilini seç.
2. Kartları sırayla aç; şıkları oku. Şıklar ayrıca `uygulama/src/ceviriler.json` dosyasında kart kimliğine göre duruyor (ilk şık doğrudur).
3. Bu tabloda yalnızca kendi dilinin kutusunu işaretle.

**Kurucu için (sonra):**
- Bir kartın **tüm kutuları** ☑ olunca (metin, konuşan, seviye ve 5 dilin hepsi) `sahneler.ts` içinde o kartın `dogrulandi` değeri `true` yapılabilir.
- ✗ olan kart düzeltilmeden yayına girmez. Çeviri ✗ ise yalnızca o dil düzeltilir.

## Özellikle bakılacak yerler

- `ks-sofra-3`: "harçlık" kelimesinin açıklamasında "(?)" var; anlam kontrol edilmeli.
- `ks-akbil-1`, `ks-akbil-2`: iki kişinin konuştuğu kartlar; ikinci konuşan Kemal mi, başka biri mi?
- `tbd-iyilestirir` sahnesi (Taşacak Bu Deniz): otomatik altyazı zayıftı. "kemençesiyle" (altyazıda "buzakesiyle"), "bir de müzik" (altyazıda "iki müzik") ve "bunu çalarmış" (altyazıda "müsait çalmış") mutlaka dinlenerek düzeltilmeli. Konuşan kadının dizideki adı yazılmadı ("Genç kadın").
- Darija (ary) şıkları elle yazıldı; bu dil ayrıca dikkatli okunmalı.

## Kartlar (25)

### Baba oğluyla övünüyor — `ks-mis` (Kara Sevda, Bölüm 1, A2, hedef: -mIş)

| # | Kart | Konuşan | Cümle | Doğru şık (EN) | Metin doğru | Konuşan doğru | Seviye uygun | Çeviri doğru (en / ar / ary / fa / ru) | Not |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `ks-mis-1` | Kemal'in babası | Aslan oğlum doksan puan almış, bir sınav daha vermiş. | My brave boy got 90 points; he passed another exam (I heard). | ☐ | ☐ | ☐ | ☐ en ☐ ar ☐ ary ☐ fa ☐ ru | |
| 2 | `ks-mis-2` | Kemal'in babası | Bu gidişle bitirecek okulu. | At this rate he will finish school. | ☐ | ☐ | ☐ | ☐ en ☐ ar ☐ ary ☐ fa ☐ ru | |
| 3 | `ks-mis-3` | Babanın arkadaşı | Mühendis babası oluyorsun. | You are becoming the father of an engineer. | ☐ | ☐ | ☐ | ☐ en ☐ ar ☐ ary ☐ fa ☐ ru | |
| 4 | `ks-mis-4` | Kemal'in babası | Bana bak, annene telefon et, akşama şöyle güzel bir sofra hazırlasın. | Listen, call your mother and have her make a nice dinner tonight. | ☐ | ☐ | ☐ | ☐ en ☐ ar ☐ ary ☐ fa ☐ ru | |

### Metrobüste akbil — `ks-akbil` (Kara Sevda, Bölüm 1, A2, hedef: Hâl ekleri)

| # | Kart | Konuşan | Cümle | Doğru şık (EN) | Metin doğru | Konuşan doğru | Seviye uygun | Çeviri doğru (en / ar / ary / fa / ru) | Not |
|---|---|---|---|---|---|---|---|---|---|
| 5 | `ks-akbil-1` | Nihan | Buyurun, bir tane fazla akbili olan var mı? — Pardon ama, parayla değil mi? | "Excuse me, does anyone have a spare transit card?" — "Sorry, can't I pay with cash?" | ☐ | ☐ | ☐ | ☐ en ☐ ar ☐ ary ☐ fa ☐ ru | |
| 6 | `ks-akbil-2` | Nihan | Buyurun lütfen. — Yok canım, olmaz öyle şey. Sonuçta siz ödediniz, lütfen alın. | "Here, please." — "Oh no, I can't. After all, you paid. Please take it." | ☐ | ☐ | ☐ | ☐ en ☐ ar ☐ ary ☐ fa ☐ ru | |
| 7 | `ks-akbil-3` | Kemal | Şurası boşaldı galiba, isterseniz oraya. | I think that seat is free now; you can sit there if you like. | ☐ | ☐ | ☐ | ☐ en ☐ ar ☐ ary ☐ fa ☐ ru | |

### Nihan otobüsle eve geliyor — `ks-nihan` (Kara Sevda, Bölüm 1, A2, hedef: -(y)Ip)

| # | Kart | Konuşan | Cümle | Doğru şık (EN) | Metin doğru | Konuşan doğru | Seviye uygun | Çeviri doğru (en / ar / ary / fa / ru) | Not |
|---|---|---|---|---|---|---|---|---|---|
| 8 | `ks-nihan-1` | Nihan | Çünkü bugün otobüse bindim. | Because today I took the bus. | ☐ | ☐ | ☐ | ☐ en ☐ ar ☐ ary ☐ fa ☐ ru | |
| 9 | `ks-nihan-2` | Nihan | Karma sergi için çalıştım, sıkıldım. Hep aynı yüzler… Değişik bir şey olsun dedim. İyiymiş. | I worked for a group exhibition and got bored. Always the same faces… I wanted something different. It turned out nice. | ☐ | ☐ | ☐ | ☐ en ☐ ar ☐ ary ☐ fa ☐ ru | |
| 10 | `ks-nihan-3` | Nihan | Ben bir duş alıp uzanacağım. | I'll take a shower and then lie down. | ☐ | ☐ | ☐ | ☐ en ☐ ar ☐ ary ☐ fa ☐ ru | |
| 11 | `ks-nihan-4` | Nihan'ın yakını | Uyuyup kalma sakın! Akşama yemek var. | Don't you fall asleep! There's a dinner tonight. | ☐ | ☐ | ☐ | ☐ en ☐ ar ☐ ary ☐ fa ☐ ru | |

### Kemal ailesiyle sofrada — `ks-sofra` (Kara Sevda, Bölüm 1, A2, hedef: -(y)AcAk)

| # | Kart | Konuşan | Cümle | Doğru şık (EN) | Metin doğru | Konuşan doğru | Seviye uygun | Çeviri doğru (en / ar / ary / fa / ru) | Not |
|---|---|---|---|---|---|---|---|---|---|
| 12 | `ks-sofra-1` | Kemal'in annesi | Sen tutturdun, gidip madende çalışacağım diye. | You keep insisting, "I'll go and work in the mine." | ☐ | ☐ | ☐ | ☐ en ☐ ar ☐ ary ☐ fa ☐ ru | |
| 13 | `ks-sofra-2` | Kemal | Benim çalışmam lazım. | I need to work. | ☐ | ☐ | ☐ | ☐ en ☐ ar ☐ ary ☐ fa ☐ ru | |
| 14 | `ks-sofra-3` | Kemal | O eller bizi kurtaracak. Kirayı, faturayı o eller ödeyecek. Zeynep'in harçlığını o eller verecek. | These hands will save us. These hands will pay the rent and the bills, and give Zeynep her pocket money. | ☐ | ☐ | ☐ | ☐ en ☐ ar ☐ ary ☐ fa ☐ ru | |
| 15 | `ks-sofra-4` | Kemal'in annesi | İnşallah sen de öyle bir işe girersin. | Hopefully you will get a job like that too. | ☐ | ☐ | ☐ | ☐ en ☐ ar ☐ ary ☐ fa ☐ ru | |
| 16 | `ks-sofra-5` | Kemal'in annesi | Tarık abin sana tatil yaptıracak. | Your brother Tarık will take you on holiday. | ☐ | ☐ | ☐ | ☐ en ☐ ar ☐ ary ☐ fa ☐ ru | |

### Tek İhtiyacım Olan Sensin — `yargi-sensin` (Yargı, Bölüm 1, B1, hedef: -(y)ken, -mAlI)

| # | Kart | Konuşan | Cümle | Doğru şık (EN) | Metin doğru | Konuşan doğru | Seviye uygun | Çeviri doğru (en / ar / ary / fa / ru) | Not |
|---|---|---|---|---|---|---|---|---|---|
| 17 | `yargi-1` | Ceylin | Ortalığı karıştırdığımız için şu an bir Mehmet Kerim'i kaybettim. | Because we stirred things up, I have now lost Mehmet Kerim. | ☐ | ☐ | ☐ | ☐ en ☐ ar ☐ ary ☐ fa ☐ ru | |
| 18 | `yargi-2` | Ceylin | Hâlâ bir savcı gibi gerçeğin peşine düşüyorsun. | You still chase the truth like a prosecutor. | ☐ | ☐ | ☐ | ☐ en ☐ ar ☐ ary ☐ fa ☐ ru | |
| 19 | `yargi-3` | Ilgaz | Ayrıca ben burada yemek yerken sen gizlice arkamdan iş çeviriyormuşsun. | Also, while I was eating here, you were secretly scheming behind my back (I found out). | ☐ | ☐ | ☐ | ☐ en ☐ ar ☐ ary ☐ fa ☐ ru | |
| 20 | `yargi-4` | Ilgaz | Gerçi ben anlamalıydım. | Then again, I should have understood. | ☐ | ☐ | ☐ | ☐ en ☐ ar ☐ ary ☐ fa ☐ ru | |
| 21 | `yargi-5` | Ilgaz | Şu anda sana köpürmem, kızmam gerekiyor ama kızamıyorum. | Right now I should be furious with you, but I can't be angry. | ☐ | ☐ | ☐ | ☐ en ☐ ar ☐ ary ☐ fa ☐ ru | |
| 22 | `yargi-6` | Ilgaz | Hatta aksine gururlanıyorum. Niye bundan mutlu oluyorum, anlamıyorum. | In fact, the opposite: I feel proud. I don't understand why this makes me happy. | ☐ | ☐ | ☐ | ☐ en ☐ ar ☐ ary ☐ fa ☐ ru | |

### İnsanı iki şey iyileştirir — `tbd-iyilestirir` (Taşacak Bu Deniz, Bölüm 1, B1, hedef: -(A)rDI, -(A)rmIş)

| # | Kart | Konuşan | Metin | Doğru şık (en) | Metin | Zaman | Konuşan | Çeviri | Not |
|---|---|---|---|---|---|---|---|---|---|
| 23 | `tbd-1` | Genç kadın | Sana babamın kemençesiyle bir ses çalayım mı? | Shall I play you a tune on my father's kemençe? | ☐ | ☐ | ☐ | ☐ en ☐ ar ☐ ary ☐ fa ☐ ru | |
| 24 | `tbd-2` | Genç kadın | Babam derdi ki insanı iki şey iyileştirir. | My father used to say that two things heal a person. | ☐ | ☐ | ☐ | ☐ en ☐ ar ☐ ary ☐ fa ☐ ru | |
| 25 | `tbd-3` | Genç kadın | Bir dua, bir de müzik. | A prayer, and music. | ☐ | ☐ | ☐ | ☐ en ☐ ar ☐ ary ☐ fa ☐ ru | |
| 26 | `tbd-4` | Genç kadın | Ben küçükken babam bunu çalarmış bana. Ağlıyorsam ağlamayı kesermişim, biliyor musun? | When I was little, my father used to play this for me. If I was crying, I would stop, you know? | ☐ | ☐ | ☐ | ☐ en ☐ ar ☐ ary ☐ fa ☐ ru | |

## Yeni sahne ekleme iş akışı

1. **Klip bul.** Resmi YouTube kanalından, 60–120 sn, tek sahne.
2. **Ölçütler:** ses net, müzik konuşmayı bastırmıyor; hedef yapı sahnede en az 3 kez geçiyor; tema sınav konularından (günlük yaşam, aile, ulaşım, iş, sağlık); argo ve şiddet yok.
3. **Bağlantı kontrolü:** `node scripts/baglanti-kontrol.mjs` (oEmbed; gömme kapalıysa sahne eklenmez).
4. **Zamanlama:** her replik için `basMs`/`sonMs` (sahnenin başına göre).
5. **4–5 kart yaz:** anlam kartı + gerekirse ek kartı; B1 sahnesine 1 sınav tipi soru (`tys`).
6. **Çeviri:** `node scripts/cevir.mjs` (DeepL; anahtar `.env` içinde).
7. **Öğretmen onayı (~20 dk/sahne):** bu belgedeki tabloya işaretle, sonra kartta `dogrulandi: true`, `onaylayan`, `onayTarihi`, `cefr` alanlarını doldur.
8. `ICERIK_SURUMU`'nu artır.

Bütün kartlar onaylanınca `src/durum.tsx` içindeki `PILOT_TASLAK` `false` yapılır; o andan sonra onaysız kartlar öğrenciye gösterilmez.

## Özet (doldurulunca)

| | Sayı |
|---|---|
| Toplam kart | 25 |
| Metin ☑ | /25 |
| Konuşan ☑ | /25 |
| Seviye ☑ | /25 |
| Çeviri ☑ — en | /25 |
| Çeviri ☑ — ar | /25 |
| Çeviri ☑ — ary | /25 |
| Çeviri ☑ — fa | /25 |
| Çeviri ☑ — ru | /25 |
| Tümü ☑ (`dogrulandi: true` yapılabilir) | /25 |

| Rol | Baş harf | Tarih |
|---|---|---|
| TÖMER öğretmeni | | |
| Gönüllü — en | | |
| Gönüllü — ar | | |
| Gönüllü — ary | | |
| Gönüllü — fa | | |
| Gönüllü — ru | | |
