# Yeni sahne ekleme (şablon ve kontrol listesi)

Hedef: bir sahneyi şablondan eklemek ve doğrulamak 30 dakikadan kısa sürsün.

## 1. Sahneyi seç
- Kaynak dizinin **resmi** YouTube kanalında, gömülmeye izin veren bir video.
- 30–90 saniye; 3–5 net replik; bağlamı tek cümleyle anlatılabiliyor.
- Hedef ek ya da yapı (ör. `-mIş`, `-(y)ken`) sahnede en az bir kez açıkça duyuluyor.

## 2. Şablonu doldur (`src/sahneler.ts`, `HAM_SAHNELER` listesinin sonuna)

```ts
{
  id: 'dizi-kisa-ad',              // tekil, küçük harf, tire
  dizi: 'Dizi Adı', bolum: 'dizi-bolum-id',
  baslik: 'Sahnenin adı', seviye: 'A2',   // A2 | B1
  hedef: '-mIş', merak: 'Bir cümlelik merak', yapabilirim: 'Bu sahneden sonra … yapabilirsin.',
  baglam: 'İzlemeden önce 2–3 cümle bağlam.',
  kaynak: { tur: 'youtube', videoId: 'XXXXXXXXXXX', bas: 74, son: 131 }, // saniye
  kartlar: [
    {
      id: 'dizi-kisa-ad-1', basMs: 0, sonMs: 3200,   // sahne başına göre milisaniye
      konusan: 'karakter-id',                         // KARAKTERLER içinde olmalı
      dogrulandi: false,                              // onay onaylar.json'dan gelir, elle true yapma
      metin: 'Replik.',
      secenekler: ['Doğru anlam (İngilizce)', 'Yanlış 1', 'Yanlış 2'], // ilk şık doğru
    },
  ],
},
```

Her sahnede bir karta `kur` ekle ("Cümleyi kur": öğrenci anlamdan Türkçeyi parçalarla kurar). Kısa, sahnenin hedefine uyan ve şüpheli olmayan bir replik seç:
```ts
kur: { parcalar: ['Benim', 'çalışmam', 'lazım'], celdirici: 'çalışmak', kabul: [['çalışmam', 'lazım', 'Benim']] },
```
Kelime içi bölünme `-` ile yazılır (`anla-`, `-malı-`, `-ydım`). Çeldirici cümleye konunca başka bir doğru cümle vermemeli. Türkçede doğru olan başka sıraları `kabul`e yaz.

Yeni karakter varsa `KARAKTERLER` listesine ekle. Şık çevirileri: `npm run cevir`.

## 3. Doğrula
```bash
npm run kontrol
```
Doğrulayıcı (`src/icerik-dogrula.ts`) şunları yakalar: tekrar eden kimlik, bilinmeyen konuşan, geçersiz zaman aralığı, sahne dışına taşan kart, boş ya da aynı şık, eksik onay bilgisi, B1 dışındaki sınav sorusu.

## 4. Zamanları dinleyerek düzelt
Geliştirme sürümünde **Ben → Zamanlama aracı (geliştirici)**. Dışa aktarılan değerleri `basMs`/`sonMs` alanlarına işle.

## 5. Öğretmen incelemesi
```bash
npm run inceleme:disa
```
`belgeler/inceleme/inceleme-YYYY-AA-GG.csv` dosyasını öğretmene gönder. Öğretmen her satırda:
- **karar**: `ONAY` ya da `DUZELT`
- **onaylayan**: adı ya da kurum kısaltması
- **tarih**: `YYYY-AA-GG`
- **not**: düzeltme gerekiyorsa ne olduğu

Dönen dosyayı işle:
```bash
npm run inceleme:ice -- belgeler/inceleme/donen.csv
```
Onaylı kartların "taslak" etiketi kalkar. Hatalı tarih ya da bilinmeyen kimlik varsa hiçbir onay yazılmaz.

## 6. İçerik sürümünü artır
`ICERIK_SURUMU` değerini güncelle (olay kayıtları içerik sürümüyle ayrılır), sonra commit.
