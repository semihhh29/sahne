// Aydınlatma metni: hukuken geçerli Türkçe metin ve öğrencinin dilinde (taslak) çevirisi.
import { useLocalSearchParams } from 'expo-router';
import { ScrollView } from 'react-native';
import { Dil } from '@/diller';
import { AYDINLATMA } from '@/metinler';
import { BOSLUK, useRenk, Yazi } from '@/tasarim';
import { aydinlatmaMetni, useYerel } from '@/yerel';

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
    </ScrollView>
  );
}
