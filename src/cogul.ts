// Çoğul biçimi seçimi (saf: JSON ya da React yok, node --test ile sınanır).

export const COGUL = /^(zero|one|two|few|many|other):/;

/**
 * Çoğul biçimi seçer. Metin "one:{n} scene|other:{n} scenes" biçimindeyse sayıya göre (CLDR kuralları,
 * tam sayılar için elle yazılmış; Hermes'te Intl.PluralRules yok) bir parça seçilir; kategori yazılmamışsa "other".
 * Darija için Arapça kuralları kullanılır.
 */
export function cogul(metin: string, n: number, dil: string): string {
  if (!COGUL.test(metin)) return metin;
  const parcalar = Object.fromEntries(metin.split('|').map((p) => {
    const i = p.indexOf(':');
    return [p.slice(0, i), p.slice(i + 1)];
  }));
  const kategori = kategoriBul(n, dil);
  return parcalar[kategori] ?? parcalar.other ?? metin;
}

/** CLDR çoğul kategorisi (yalnızca tam sayılar): en, fa, ru, ar; Darija Arapça kuralıyla */
export function kategoriBul(n: number, dil: string): 'zero' | 'one' | 'two' | 'few' | 'many' | 'other' {
  const m = Math.abs(Math.trunc(n));
  const s10 = m % 10;
  const s100 = m % 100;
  if (dil === 'ru') {
    if (s10 === 1 && s100 !== 11) return 'one';
    if (s10 >= 2 && s10 <= 4 && (s100 < 12 || s100 > 14)) return 'few';
    return 'many';
  }
  if (dil === 'ar' || dil === 'ary') {
    if (m === 0) return 'zero';
    if (m === 1) return 'one';
    if (m === 2) return 'two';
    if (s100 >= 3 && s100 <= 10) return 'few';
    if (s100 >= 11 && s100 <= 99) return 'many';
    return 'other';
  }
  // en ve fa (fa: 0 ve 1 "one")
  if (m === 1 || (dil === 'fa' && m === 0)) return 'one';
  return 'other';
}
