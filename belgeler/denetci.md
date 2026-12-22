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

## Ölçüm, 22 Aralık 2026 (ses denetimi kapalı)

| Cümle | İşaretlenen |
|---|---|
| Anlamı bozan hata | 6/6 |
| Kulağa doğru gelen hata | 1/5 |
| Dokunulmamış cümle | 1/15 (`tbd-1`: "bir ses / bir şey çalayım mı?") |

Örneklem küçüktür ve kural "Mehmet Kerim" bilinerek yazıldı. Ses denetimi henüz ölçülmedi.
