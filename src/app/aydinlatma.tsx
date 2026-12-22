// Aydınlatma metni: hukuken geçerli Türkçe metin ve öğrencinin dilinde (taslak) çevirisi.
import { useLocalSearchParams } from 'expo-router';
import { Linking, Pressable, ScrollView } from 'react-native';
import { Dil } from '@/diller';
import { AYDINLATMA } from '@/metinler';
import { BOSLUK, useRenk, Yazi } from '@/tasarim';
import { aydinlatmaMetni, useYerel } from '@/yerel';

// YouTube, videoları gösteren her uygulamadan bu iki bağlantıyı ister
const BAGLANTILAR = [
  ['youtubeSartlari', 'https://www.youtube.com/t/terms'],
  ['googleGizlilik', 'https://policies.google.com/privacy'],
] as const;

export default function Aydinlatma() {
  const r = useRenk();
  const { dil: parametre } = useLocalSearchParams<{ dil?: Dil }>();
  const { a, dil, rtl } = useYerel(parametre);
  const ceviri = aydinlatmaMetni(dil);
  return (
    <ScrollView style={{ backgroundColor: r.zemin }} contentContainerStyle={{ padding: BOSLUK.xl, gap: BOSLUK.l, paddingBottom: 64 }}>
      <Yazi tur="govde">{AYDINLATMA}</Yazi>
      {ceviri ? (
        <>
          <Yazi tur="kucuk" renk={r.ikincil} rtl={rtl}>{a('ceviriNot')}</Yazi>
          <Yazi tur="govde" rtl={rtl} renk={r.ikincil}>{ceviri}</Yazi>
        </>
      ) : null}
      {BAGLANTILAR.map(([anahtar, adres]) => (
        <Pressable key={anahtar} onPress={() => Linking.openURL(adres)} accessibilityRole="link" style={{ minHeight: 44, justifyContent: 'center' }}>
          <Yazi tur="etiket" rtl={rtl} style={{ textDecorationLine: 'underline' }}>{a(anahtar)}</Yazi>
        </Pressable>
      ))}
    </ScrollView>
  );
}
