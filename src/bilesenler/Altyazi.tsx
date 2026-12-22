// Türkçe replik: kelimeye dokununca anlamı; cevaptan sonra hedef ekler sarı altı çizili.
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Kart } from '@/sahneler';
import { titret } from '@/tasarim';

const sade = (s: string) => s.toLocaleLowerCase('tr').replace(/[.,!?…;:"'“”—()]/g, '').trim();

/** Dokunulan kelimenin anlamı; sozluk verilirse (öğrencinin dilindeki yardım) ondan, yoksa kartın İngilizce sözlüğünden */
export function sozlukte(kart: Kart, kelime: string, sozluk: Record<string, string> | undefined = kart.kelimeler): string | undefined {
  const k = sade(kelime);
  if (!k || !sozluk) return;
  for (const [anahtar, anlam] of Object.entries(sozluk)) {
    const a = sade(anahtar);
    if (a === k || a.split(' ').includes(k)) return `${anahtar}: ${anlam}`;
  }
  for (const [anahtar, anlam] of Object.entries(sozluk)) {
    const a = sade(anahtar);
    if (!a.includes(' ') && a.length >= 4 && k.startsWith(a.slice(0, a.length - 1))) return `${anahtar}: ${anlam}`;
  }
}

export default function Altyazi({ kart, vurgula, renk, vurguRenk, onKelime, onKelimeUzun }: {
  kart: Kart; vurgula: boolean; renk: string; vurguRenk: string; onKelime: (w: string) => void;
  /** Uzun basış: kelimeyi öğrencinin kelime defterine ekler */
  onKelimeUzun?: (w: string) => void;
}) {
  const ekler = new Set((kart.ek?.parcalar ?? []).map(sade));
  return (
    <View style={s.satir} accessibilityLabel={kart.metin}>
      {kart.metin.split(' ').map((w, i) => {
        const ekli = vurgula && ekler.has(sade(w));
        const anlamli = !!sozlukte(kart, w);
        return (
          <Pressable
            key={i}
            onPress={() => {
              titret.secim();
              onKelime(w);
            }}
            onLongPress={onKelimeUzun ? () => { titret.basari(); onKelimeUzun(w); } : undefined}
            hitSlop={4}
            accessibilityRole="button"
            accessibilityLabel={w}
          >
            <Text maxFontSizeMultiplier={1.6} accessibilityLanguage="tr-TR"
              style={[
                s.kelime,
                { color: renk },
                anlamli && { textDecorationLine: 'underline', textDecorationStyle: 'dotted', textDecorationColor: renk },
                ekli && { color: vurguRenk, textDecorationLine: 'underline', textDecorationColor: vurguRenk, textDecorationStyle: 'solid' },
              ]}
            >
              {w}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const s = StyleSheet.create({
  satir: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 6, rowGap: 2 },
  kelime: { fontSize: 19, lineHeight: 27, fontWeight: '600' },
});
