// Hatırlatma saatini öğrenci kendisi seçer ("ne zaman rahatsa"). Hazır "yatmadan önce" seçenekleri yok.
// Yerel yapı: saat ±1, dakika ±15 (yeni yerel modül yok: Expo Go ve mevcut dev build'de çalışır).
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { BOSLUK, Dugme, KOSE, titret, useRenk, Yazi } from '@/tasarim';
import { useYerel } from '@/yerel';

export const saatMetni = (h: { saat: number; dakika: number }) =>
  `${String(h.saat).padStart(2, '0')}:${String(h.dakika).padStart(2, '0')}`;

export default function SaatSecici({ baslangic, onKaydet, onIstemiyorum, baslikGoster = true }: {
  baslangic?: { saat: number; dakika: number } | null;
  onKaydet: (h: { saat: number; dakika: number }) => void;
  onIstemiyorum: () => void;
  baslikGoster?: boolean;
}) {
  const r = useRenk();
  const { a, ar } = useYerel();
  const [h, setH] = useState(() => baslangic ?? { saat: 20, dakika: 0 });
  const saatEkle = (n: number) => { titret.secim(); setH((x) => ({ ...x, saat: (x.saat + n + 24) % 24 })); };
  const dakikaEkle = (n: number) => { titret.secim(); setH((x) => ({ ...x, dakika: (x.dakika + n + 60) % 60 })); };

  return (
    <View style={{ gap: BOSLUK.m }}>
      {baslikGoster ? (
        <>
          <Yazi tur="altBaslik" rtl={ar}>{a('hatirlatmaBaslik')}</Yazi>
          <Yazi tur="kucuk" renk={r.ikincil} rtl={ar}>{a('hatirlatmaAlt')}</Yazi>
        </>
      ) : null}
      <View style={s.satir} accessibilityLabel={`${a('hatirlatmaSec')}: ${saatMetni(h)}`}>
        <View style={s.sutun}>
          <Ayar etiket="+" onPress={() => saatEkle(1)} erisim="+1 h" />
          <Yazi tur="dev" style={s.rakam}>{String(h.saat).padStart(2, '0')}</Yazi>
          <Ayar etiket="−" onPress={() => saatEkle(-1)} erisim="−1 h" />
        </View>
        <Yazi tur="dev" style={s.rakam}>:</Yazi>
        <View style={s.sutun}>
          <Ayar etiket="+" onPress={() => dakikaEkle(15)} erisim="+15 min" />
          <Yazi tur="dev" style={s.rakam}>{String(h.dakika).padStart(2, '0')}</Yazi>
          <Ayar etiket="−" onPress={() => dakikaEkle(-15)} erisim="−15 min" />
        </View>
      </View>
      <Dugme tur="visne" etiket={`${a('hatirlatmaKaydet')} · ${saatMetni(h)}`} onPress={() => onKaydet(h)} />
      <Pressable onPress={onIstemiyorum} accessibilityRole="button" style={s.istemiyorum}>
        <Yazi tur="etiket" renk={r.ikincil}>{a('hatirlatmaIstemiyorum')}</Yazi>
      </Pressable>
    </View>
  );
}

function Ayar({ etiket, onPress, erisim }: { etiket: string; onPress: () => void; erisim: string }) {
  const r = useRenk();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={erisim} hitSlop={6}
      style={({ pressed }) => [s.ayar, { borderColor: r.cizgi, backgroundColor: r.yuzey }, pressed && { opacity: 0.7 }]}>
      <Yazi tur="altBaslik">{etiket}</Yazi>
    </Pressable>
  );
}

const s = StyleSheet.create({
  satir: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: BOSLUK.m },
  sutun: { alignItems: 'center', gap: BOSLUK.xs },
  rakam: { fontVariant: ['tabular-nums'], fontSize: 48, lineHeight: 56 },
  ayar: { width: 56, height: 44, borderRadius: KOSE.kucuk, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  istemiyorum: { alignSelf: 'center', minHeight: 44, justifyContent: 'center', paddingHorizontal: BOSLUK.m },
});
