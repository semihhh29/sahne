// Sağdan sola metin (ar, fa, ary): saf, node testinde çalışır.
// Android paragraf yönünü ilk harften seçer (writingDirection yalnızca iOS'ta geçerli): "-mAlI = …" diye başlayan
// Farsça açıklama soldan sağa diziliyordu. Görünmez işaretlerle yön metnin içinde verilir.
const SAGDAN = '\u200F';
const LTR_BAS = '\u2066', LTR_SON = '\u2069';

/** Paragrafı sağdan sola başlatır; "-(y)DI" gibi ekleri kendi içinde soldan sağa tutar (tire doğru tarafta kalır) */
export const sagdanSolaMetin = (m: string) =>
  m.split('\n').map((p) => SAGDAN + p.replace(/-[(\p{Script=Latin}][\p{Script=Latin}()]*/gu, (e) => LTR_BAS + e + LTR_SON)).join('\n');
