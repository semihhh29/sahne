// "Gece kuşağı" tasarım sistemi: renk, ölçü ve temel bileşenler.
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import * as Haptics from 'expo-haptics';
import { SymbolView } from 'expo-symbols';
import { ReactNode } from 'react';
import {
  ActivityIndicator, Platform, Pressable, StyleProp, StyleSheet, Text, TextStyle, useColorScheme, View, ViewStyle,
} from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { sagdanSolaMetin } from '../yon';
import { ACIK, KOYU, Renkler, YAZI } from './renkler';

export { ACIK, KOYU, YAZI };
export type { Renkler };

export const BOSLUK = { xs: 4, s: 8, m: 12, l: 16, xl: 24, xxl: 32 } as const;
/** Sağdan sola dillerde (ar, fa, ary) satırı aynalar: simge sağa, ok sola geçer */
export const satirYonu = (rtl?: boolean) => (rtl ? ({ flexDirection: 'row-reverse' } as const) : null);
/** Yön bildiren simgeyi (geri, ileri) sağdan sola dillerde çevirir */
export const aynala = (rtl?: boolean) => (rtl ? { transform: [{ scaleX: -1 }] } : null);

export const KOSE = { kucuk: 10, orta: 16, buyuk: 24, tam: 999 } as const;

export function useRenk(): Renkler {
  return useColorScheme() === 'dark' ? KOYU : ACIK;
}

export const titret = {
  hafif: () => Platform.OS !== 'web' && Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light),
  secim: () => Platform.OS !== 'web' && Haptics.selectionAsync(),
  basari: () => Platform.OS !== 'web' && Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success),
  uyari: () => Platform.OS !== 'web' && Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning),
};

// --- Simge: iOS'ta SF Symbols, diğerlerinde Material Community Icons ---
const SIMGELER = {
  bugun: { sf: 'sun.max', md: 'white-balance-sunny' },
  diziler: { sf: 'tv', md: 'television-classic' },
  tekrar: { sf: 'arrow.triangle.2.circlepath', md: 'sync' },
  ben: { sf: 'person.crop.circle', md: 'account-circle-outline' },
  yinele: { sf: 'arrow.counterclockwise', md: 'restore' },
  yavas: { sf: 'tortoise', md: 'tortoise' },
  altyazi: { sf: 'captions.bubble', md: 'subtitles-outline' },
  kalp: { sf: 'heart', md: 'heart-outline' },
  kalpDolu: { sf: 'heart.fill', md: 'heart' },
  paylas: { sf: 'square.and.arrow.up', md: 'export-variant' },
  kapat: { sf: 'xmark', md: 'close' },
  geri: { sf: 'chevron.left', md: 'chevron-left' },
  ileri: { sf: 'chevron.right', md: 'chevron-right' },
  oynat: { sf: 'play.fill', md: 'play' },
  tamam: { sf: 'checkmark', md: 'check' },
  tamamDaire: { sf: 'checkmark.circle.fill', md: 'check-circle' },
  arti: { sf: 'plus', md: 'plus' },
  kitap: { sf: 'text.book.closed', md: 'book-open-variant' },
  mesaj: { sf: 'quote.bubble', md: 'comment-quote-outline' },
  disari: { sf: 'square.and.arrow.up.on.square', md: 'database-export-outline' },
  cop: { sf: 'trash', md: 'trash-can-outline' },
  dunya: { sf: 'globe', md: 'web' },
  bayrak: { sf: 'flag', md: 'flag-outline' },
  kilit: { sf: 'lock.shield', md: 'shield-lock-outline' },
  yildiz: { sf: 'sparkles', md: 'creation' },
  asagi: { sf: 'chevron.down', md: 'chevron-down' },
  uyari: { sf: 'exclamationmark.triangle', md: 'alert-outline' },
  youtube: { sf: 'play.rectangle', md: 'youtube' },
  dil: { sf: 'character.bubble', md: 'translate' },
  mikrofon: { sf: 'mic.fill', md: 'microphone' },
  dur: { sf: 'stop.fill', md: 'stop' },
} as const;

export type SimgeAdi = keyof typeof SIMGELER;

export function Simge({ ad, boyut = 22, renk }: { ad: SimgeAdi; boyut?: number; renk: string }) {
  const s = SIMGELER[ad];
  const yedek = <MaterialCommunityIcons name={s.md} size={boyut} color={renk} />;
  if (Platform.OS !== 'ios') return yedek;
  return <SymbolView name={s.sf} size={boyut} tintColor={renk} fallback={yedek} />;
}

// --- Yazı ---
type YaziTur = 'dev' | 'baslik' | 'altBaslik' | 'govde' | 'kucuk' | 'etiket';

/** Sistem yazı boyutu büyütülünce her türün en fazla kaç kat büyüyeceği: büyük başlıklar harf harf kırılmasın */
const EN_FAZLA_OLCEK: Record<YaziTur, number> = { dev: 1.15, baslik: 1.35, altBaslik: 1.6, govde: 2, kucuk: 2, etiket: 1.8 };

const YAZI_STIL: Record<YaziTur, TextStyle> = {
  dev: { fontFamily: YAZI.baslik, fontSize: 40, lineHeight: 42, letterSpacing: -0.8 },
  baslik: { fontFamily: YAZI.baslik, fontSize: 28, lineHeight: 32, letterSpacing: -0.4 },
  altBaslik: { fontFamily: YAZI.baslikOrta, fontSize: 19, lineHeight: 24 },
  govde: { fontSize: 16, lineHeight: 23 },
  kucuk: { fontSize: 14, lineHeight: 19 },
  etiket: { fontSize: 13, lineHeight: 17, fontWeight: '600' },
};

/** Yalnızca düz metin çocuklara uygulanır; iç içe öğeler olduğu gibi kalır */
const yonlu = (c: ReactNode): ReactNode => {
  const parcalar = Array.isArray(c) ? c : [c];
  if (!parcalar.every((x) => x === null || x === undefined || typeof x === 'boolean' || typeof x === 'string' || typeof x === 'number')) return c;
  const m = parcalar.filter((x) => typeof x === 'string' || typeof x === 'number').join('');
  return m && sagdanSolaMetin(m);
};

export function Yazi({
  tur = 'govde', renk, style, children, satir, rtl, tr, ...p
}: {
  tur?: YaziTur; renk?: string; style?: StyleProp<TextStyle>; children: ReactNode; satir?: number; rtl?: boolean;
  /** Türkçe içerik: ekran okuyucu Türkçe sesle okusun */
  tr?: boolean;
  accessibilityRole?: 'header' | 'alert';
}) {
  const r = useRenk();
  return (
    <Text
      numberOfLines={satir}
      maxFontSizeMultiplier={EN_FAZLA_OLCEK[tur]}
      accessibilityLanguage={tr ? 'tr-TR' : undefined}
      style={[YAZI_STIL[tur], { color: renk ?? r.metin }, rtl && { writingDirection: 'rtl', textAlign: 'right' }, style]}
      {...p}
    >
      {rtl ? yonlu(children) : children}
    </Text>
  );
}

/** Türkçe metin ve altında öğrencinin dilinde küçük karşılığı */
export function Ceviri({ tr, yerel, renk, ikincilRenk, rtl, tur = 'etiket' }: {
  tr: string; yerel?: string; renk?: string; ikincilRenk?: string; rtl?: boolean; tur?: YaziTur;
}) {
  const r = useRenk();
  return (
    <View>
      <Yazi tur={tur} renk={renk}>{tr}</Yazi>
      {yerel && yerel !== tr ? (
        <Yazi tur="kucuk" renk={ikincilRenk ?? r.ikincil} rtl={rtl} style={{ marginTop: 1, textAlign: rtl ? 'left' : undefined }}>
          {yerel}
        </Yazi>
      ) : null}
    </View>
  );
}

// --- Düğme ---
type DugmeTur = 'sari' | 'visne' | 'cizgi' | 'sade' | 'geceSade' | 'salon';

export function Dugme({
  etiket, alt, onPress, tur = 'visne', simge, devreDisi, yukleniyor, style, rtl, erisim,
}: {
  etiket: string; alt?: string; onPress: () => void; tur?: DugmeTur; simge?: SimgeAdi; devreDisi?: boolean;
  yukleniyor?: boolean; style?: StyleProp<ViewStyle>; rtl?: boolean; erisim?: string;
}) {
  const r = useRenk();
  const renk = {
    sari: { zemin: r.sari, yazi: r.sariUstu, cizgi: r.sari },
    visne: { zemin: r.visne, yazi: r.visneUstu, cizgi: r.visne },
    cizgi: { zemin: 'transparent', yazi: r.metin, cizgi: r.cizgi },
    sade: { zemin: 'transparent', yazi: r.visne, cizgi: 'transparent' },
    geceSade: { zemin: 'transparent', yazi: r.geceMetin, cizgi: 'rgba(255,255,255,0.18)' },
    salon: { zemin: r.salonYuzey, yazi: r.salonMetin, cizgi: r.salonYuzey },
  }[tur];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={erisim ?? (alt ? `${etiket}. ${alt}` : etiket)}
      accessibilityState={{ disabled: !!devreDisi }}
      disabled={devreDisi || yukleniyor}
      onPress={() => {
        titret.hafif();
        onPress();
      }}
      style={({ pressed }) => [
        d.dugme,
        { backgroundColor: renk.zemin, borderColor: renk.cizgi, opacity: devreDisi ? 0.4 : pressed ? 0.82 : 1 },
        pressed && { transform: [{ scale: 0.985 }] },
        style,
      ]}
    >
      {yukleniyor ? (
        <ActivityIndicator color={renk.yazi} />
      ) : (
        <View style={d.dugmeIc}>
          {simge && <Simge ad={simge} boyut={19} renk={renk.yazi} />}
          <View style={{ alignItems: 'center', flexShrink: 1 }}>
            <Text maxFontSizeMultiplier={1.5} style={[d.dugmeYazi, { color: renk.yazi }]}>{etiket}</Text>
            {alt && alt !== etiket ? (
              <Text maxFontSizeMultiplier={1.6} style={[d.dugmeAlt, { color: renk.yazi }, rtl && { writingDirection: 'rtl' }]}>{alt}</Text>
            ) : null}
          </View>
        </View>
      )}
    </Pressable>
  );
}

/** Oynatıcının altındaki yuvarlak 44pt kontrol */
export function YuvarlakDugme({ simge, etiket, secili, onPress, metin, soluk }: {
  simge?: SimgeAdi; etiket: string; secili?: boolean; onPress: () => void; metin?: string;
  /** Henüz kullanılamaz (basınca nedeni açıklanır); devre dışı değil, okunur kalır */
  soluk?: boolean;
}) {
  const r = useRenk();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={etiket}
      accessibilityState={{ selected: !!secili }}
      hitSlop={6}
      onPress={() => {
        titret.secim();
        onPress();
      }}
      style={({ pressed }) => [
        d.yuvarlak,
        { backgroundColor: secili ? r.sari : r.salonYuzey, opacity: pressed ? 0.75 : soluk ? 0.45 : 1 },
      ]}
    >
      {metin ? (
        <Text maxFontSizeMultiplier={1.2} style={{ color: secili ? r.sariUstu : r.salonMetin, fontWeight: '700', fontSize: 14 }}>{metin}</Text>
      ) : simge ? (
        <Simge ad={simge} boyut={20} renk={secili ? r.sariUstu : r.salonMetin} />
      ) : null}
    </Pressable>
  );
}

// --- Kart, çip ---
export function Kart({ children, style, onPress, erisim, koyu }: {
  children: ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void; erisim?: string; koyu?: boolean;
}) {
  const r = useRenk();
  const stil = [d.kart, { backgroundColor: koyu ? r.gece : r.yuzey, borderColor: koyu ? r.gece : r.cizgi }, style];
  if (!onPress) return <View style={stil}>{children}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={erisim}
      onPress={() => {
        titret.hafif();
        onPress();
      }}
      style={({ pressed }) => [...stil, pressed && { opacity: 0.9, transform: [{ scale: 0.99 }] }]}
    >
      {children}
    </Pressable>
  );
}

export function Cip({ metin, alt, secili, onPress, rtl }: {
  metin: string; alt?: string; secili?: boolean; onPress?: () => void; rtl?: boolean;
}) {
  const r = useRenk();
  const ic = (
    <>
      <Text maxFontSizeMultiplier={1.5} style={[d.cipYazi, { color: secili ? r.visneUstu : r.metin }]}>{metin}</Text>
      {alt ? (
        <Text maxFontSizeMultiplier={1.6} style={[d.cipAlt, { color: secili ? r.visneUstu : r.ikincil }, rtl && { writingDirection: 'rtl' }]}>{alt}</Text>
      ) : null}
    </>
  );
  const stil = [d.cip, { backgroundColor: secili ? r.visne : r.yuzey, borderColor: secili ? r.visne : r.cizgi }];
  if (!onPress) return <View style={stil}>{ic}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!secili }}
      onPress={() => {
        titret.secim();
        onPress();
      }}
      style={({ pressed }) => [...stil, pressed && { opacity: 0.8 }]}
    >
      {ic}
    </Pressable>
  );
}

// --- İlerleme ---
export function IlerlemeHalkasi({ oran, boyut = 64, kalinlik = 7, renk, zemin, children }: {
  oran: number; boyut?: number; kalinlik?: number; renk?: string; zemin?: string; children?: ReactNode;
}) {
  const r = useRenk();
  const yaricap = (boyut - kalinlik) / 2;
  const cevre = 2 * Math.PI * yaricap;
  const o = Math.max(0, Math.min(1, oran));
  return (
    <View style={{ width: boyut, height: boyut, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={boyut} height={boyut} style={StyleSheet.absoluteFill}>
        <Circle cx={boyut / 2} cy={boyut / 2} r={yaricap} stroke={zemin ?? r.cizgi} strokeWidth={kalinlik} fill="none" />
        <Circle
          cx={boyut / 2} cy={boyut / 2} r={yaricap} stroke={renk ?? r.visne} strokeWidth={kalinlik} fill="none"
          strokeDasharray={`${cevre} ${cevre}`} strokeDashoffset={cevre * (1 - o)} strokeLinecap="round"
          transform={`rotate(-90 ${boyut / 2} ${boyut / 2})`}
        />
      </Svg>
      {children}
    </View>
  );
}

/** Oturumdaki parçalı ilerleme çubuğu */
export function ParcaliCubuk({ toplam, gecen, renk, zemin, rtl }: { toplam: number; gecen: number; renk: string; zemin: string; rtl?: boolean }) {
  return (
    <View style={{ flexDirection: rtl ? 'row-reverse' : 'row', gap: 4, flex: 1 }} accessibilityLabel={`${Math.floor(gecen)}/${toplam}`}>
      {Array.from({ length: toplam }, (_, i) => (
        <View key={i} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: zemin, overflow: 'hidden', alignItems: rtl ? 'flex-end' : 'flex-start' }}>
          <View style={{ width: `${Math.max(0, Math.min(1, gecen - i)) * 100}%`, height: 4, backgroundColor: renk }} />
        </View>
      ))}
    </View>
  );
}

export function Bolumcuk({ baslik, alt, sag, rtl }: { baslik: string; alt?: string; sag?: ReactNode; rtl?: boolean }) {
  const r = useRenk();
  return (
    <View style={[d.bolumcuk, satirYonu(rtl)]}>
      <View style={{ flex: 1 }}>
        <Yazi tur="altBaslik" rtl={rtl} accessibilityRole="header">{baslik}</Yazi>
        {alt ? <Yazi tur="kucuk" rtl={rtl} renk={r.ikincil}>{alt}</Yazi> : null}
      </View>
      {sag}
    </View>
  );
}

export function BosDurum({ simge, metin, alt, eylem }: { simge: SimgeAdi; metin: string; alt?: string; eylem?: ReactNode }) {
  const r = useRenk();
  return (
    <View style={d.bos}>
      <View style={[d.bosSimge, { backgroundColor: r.yuzey, borderColor: r.cizgi }]}>
        <Simge ad={simge} boyut={28} renk={r.ikincil} />
      </View>
      <Yazi tur="govde" style={{ textAlign: 'center', fontWeight: '600' }}>{metin}</Yazi>
      {alt ? <Yazi tur="kucuk" renk={r.ikincil} style={{ textAlign: 'center' }}>{alt}</Yazi> : null}
      {eylem}
    </View>
  );
}

const d = StyleSheet.create({
  dugme: {
    minHeight: 54, borderRadius: KOSE.orta, borderWidth: 1.5, paddingHorizontal: BOSLUK.l, paddingVertical: BOSLUK.s,
    alignItems: 'center', justifyContent: 'center',
  },
  dugmeIc: { flexDirection: 'row', alignItems: 'center', gap: BOSLUK.s },
  dugmeYazi: { fontSize: 17, fontWeight: '700', textAlign: 'center' },
  dugmeAlt: { fontSize: 13, opacity: 0.85, marginTop: 1, textAlign: 'center' },
  yuvarlak: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center' },
  kart: { borderRadius: KOSE.buyuk, borderWidth: 1, padding: BOSLUK.l },
  cip: { borderRadius: KOSE.kucuk, borderWidth: 1, paddingHorizontal: BOSLUK.m, paddingVertical: 7 },
  cipYazi: { fontSize: 15, fontWeight: '600' },
  cipAlt: { fontSize: 13, marginTop: 1 },
  bolumcuk: { flexDirection: 'row', alignItems: 'flex-end', marginTop: BOSLUK.xl, marginBottom: BOSLUK.m, gap: BOSLUK.m },
  bos: { alignItems: 'center', gap: BOSLUK.m, paddingVertical: BOSLUK.xxl, paddingHorizontal: BOSLUK.xl },
  bosSimge: { width: 64, height: 64, borderRadius: 32, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
});
