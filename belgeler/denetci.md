# Replik denetçisi

Otomatik altyazı "müvekkilimi" sözünü "Mehmet Kerim'i" diye yazmıştı. Denetçi, bu tür hatalar karta dönüşmeden önce çalışır. Şüpheli kart, bir insan onaylamadıkça öğrenciye sorulmaz.

| Kanıt | Neyi yakalar | Komut |
|---|---|---|
| Özel ad kuralı | Dizinin kadrosunda olmayan ad | her zaman çalışır |
| Metin denetimi (Codex) | Anlamı bozulan cümle | `npm run denetle -- --metin` |
| Ses denetimi (Gemini) | Kulağa doğru gelen yanlış ("aldı/almış") | `npm run denetle -- --ses` |

- Durum tablosu: `npm run denetle`. Yakalama oranı: `npm run denetle -- --sinav` (ses için `--ses` de eklenir).
- Gemini anahtarı: `bash scripts/gemini-anahtari.sh`. Anahtar yalnızca `.env` içinde durur.
- Kart "geçti" sayılmak için iki denetimden de itirazsız çıkmalıdır. Metin, konuşan ya da zaman değişirse denetim ve insan onayı düşer.
- Yeni bölümde adı geçen ama konuşmayan kişiler `src/denetim.ts` içindeki `GECEN_ADLAR` listesine eklenir.
- Dışarıya yalnızca dizi cümleleri ve video bağlantısı gider; öğrenci verisi gitmez.

## Bugünkü durum

22 Aralık 2026: 26 kartın 20'si geçti, 6'sı şüpheli ve gizli (`ks-mis-1`, `ks-akbil-2`, `yargi-1`, `tbd-1`, `tbd-3`, `tbd-4`).

## Ses oylaması

Tek model aynı sahneyi iki dinleyişte farklı duyabiliyor. Bu yüzden karar en az iki farklı modelin ortak sonucuyla verilir (`SES_OYU`): ikisi kartla aynı duyarsa ses denetimi geçer, ikisi farklı duyarsa kart şüpheli olur, biri öyle biri böyleyse üçüncü modele sorulur. Karar çıkmadıysa kart "eksik" kalır.

"Eksik" kart pilotta hâlâ sorulur (taslak etiketiyle); yalnızca "şüpheli" kart gizlenir. Yayında ise insan onayı gerekir (`PILOT_TASLAK = false`).

## Ölçüm, 22 Aralık 2026 (Gemini 3.6 Flash + Gemini Helium, Codex)

| Cümle | Yalnız metin | Metin + ses |
|---|---|---|
| Anlamı bozan hata | 6/6 | 6/6 |
| Kulağa doğru gelen hata | 0–1/5 | 5/5 |
| Dokunulmamış cümle (az olması iyidir) | 1/15 | 5/15 |

- Sınavda ses, iki model birebir aynı duymadıkça "işaretli" sayılır; yani kararsız kartlar da bu sayılara girer.
- Örneklem küçüktür. Bozulan cümlelerin bir kısmı zaten şüpheliydi; her yakalama bozulan sözden gelmeyebilir.
- "Dokunulmamış" cümleleri bir insan onaylamadı; işaretlenenlerin bir kısmı gerçek hata olabilir.
- İki model birlikte de yanılabilir. Şüpheli "yanlış" değil, "dinlenmeli" demektir.
- Gemini 3.5 Flash-Lite denendi, çok hata yaptı; kullanılmıyor.
- Ücretsiz katmanda model başına günde 20 istek görüldü; sahne ve model başına bir istek gider. Dökümler git dışındaki `.denetim-onbellek/` klasöründe durur.
- Zaman damgaları saniyelik; denetim birkaç saniyelik kaymayı yakalamaz.
