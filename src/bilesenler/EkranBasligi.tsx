// Sekme ekranlarının büyük başlığı. Arayüz Türkçeyken altında ana dildeki karşılığı (yerel) durur.
import { ReactNode } from 'react';
import { Platform, View } from 'react-native';
import { BOSLUK, useRenk, Yazi } from '@/tasarim';

export default function EkranBasligi({ baslik, yerel, rtl, ar, ust, sag }: {
  baslik: string; yerel?: string; rtl?: boolean; ar?: boolean; ust?: string; sag?: ReactNode;
}) {
  const r = useRenk();
  return (
    // Webde sekme çubuğu üstte durur; başlık onun altına insin
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', marginBottom: BOSLUK.l, gap: BOSLUK.m, marginTop: Platform.OS === 'web' ? 56 : 0 }}>
      <View style={{ flex: 1 }}>
        {ust ? <Yazi tur="etiket" renk={r.ikincil} rtl={ar} style={{ marginBottom: 2 }}>{ust}</Yazi> : null}
        <Yazi tur="baslik" rtl={ar} accessibilityRole="header">{baslik}</Yazi>
        {yerel && yerel !== baslik ? <Yazi tur="kucuk" renk={r.ikincil} rtl={rtl} style={rtl ? { textAlign: 'left' } : undefined}>{yerel}</Yazi> : null}
      </View>
      {sag}
    </View>
  );
}
