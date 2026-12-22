// Gölgeleme (shadowing): öğrenci repliği kaydeder, oyuncuyla art arda dinler. Puan yok.
// Kayıt yalnızca cihazda kalır; yeni kayıtta ve bileşen kapanınca silinir.
import {
  RecordingPresets, requestRecordingPermissionsAsync, setAudioModeAsync, useAudioPlayer, useAudioRecorder, useAudioRecorderState,
} from 'expo-audio';
import { File } from 'expo-file-system';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { HizaliKelime, kelimeHizala } from '@/anlasilirlik';
import { cihazdaTanimaVar, kaydiTani } from '@/konusma';
import { BOSLUK, Simge, titret, useRenk, Yazi } from '@/tasarim';
import { useYerel } from '@/yerel';

const sil = (uri: string | null) => {
  if (!uri) return;
  try {
    const f = new File(uri);
    if (f.exists) f.delete();
  } catch {
    // yok sayılır
  }
};

type Asama = 'bos' | 'kayit' | 'karsilastir' | 'hazir';

export default function Golgeleme({ hedef, ipucu, oyuncuBitti, onOyuncu, onOlay }: {
  /** Repliğin Türkçe metni ("Telefon ne anladı?" için) */
  hedef: string;
  /** Kartın fark etme ipucu (Türkçe); yoksa genel ipucu */
  ipucu?: string;
  /** Oynatıcı repliği bitirdikçe artan sayaç: otomatik karşılaştırmada öğrencinin sırası */
  oyuncuBitti: number;
  onOyuncu: () => void;
  onOlay: (deger: string) => void;
}) {
  const r = useRenk();
  const { a, ar } = useYerel();
  const kaydedici = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const durum = useAudioRecorderState(kaydedici);
  const oynatici = useAudioPlayer(null);
  const [asama, setAsama] = useState<Asama>('bos');
  const [izinYok, setIzinYok] = useState(false);
  const [gizli, setGizli] = useState(false);
  const [oz, setOz] = useState<string | null>(null);
  const kayitRef = useRef<string | null>(null);
  const bekliyor = useRef(false);
  const yedek = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Cihazda Türkçe tanıma yalnızca dev build'de ve destekleyen cihazda; yoksa düğme hiç görünmez
  const [tanimaVar, setTanimaVar] = useState(false);
  const [tanima, setTanima] = useState<'yok' | 'dinliyor' | 'cozemedi' | HizaliKelime[]>('yok');
  useEffect(() => {
    let canli = true;
    cihazdaTanimaVar().then((v) => { if (canli) setTanimaVar(v); });
    return () => { canli = false; };
  }, []);

  const telefonaSor = async () => {
    if (!kayitRef.current) return;
    setTanima('dinliyor');
    const duyulan = await kaydiTani(kayitRef.current);
    if (!duyulan) {
      setTanima('cozemedi');
      onOlay('tanima_cozemedi');
      return;
    }
    const hiza = kelimeHizala(hedef, duyulan);
    setTanima(hiza);
    // yalnızca sayılar (metin ve ses kaydedilmez)
    onOlay(`tanima:${hiza.filter((k) => k.durum !== 'yakalanmadi').length}/${hiza.length}`);
  };

  useEffect(() => () => {
    sil(kayitRef.current);
    if (yedek.current) clearTimeout(yedek.current);
  }, []);

  const kendiniCal = () => {
    bekliyor.current = false;
    if (yedek.current) clearTimeout(yedek.current);
    if (!kayitRef.current) return;
    oynatici.replace({ uri: kayitRef.current });
    oynatici.play();
    setAsama('hazir');
  };

  // Oyuncu repliği bitti: sıra öğrencide (yalnızca karşılaştırma bekleniyorsa)
  useEffect(() => {
    if (bekliyor.current) kendiniCal();
  }, [oyuncuBitti]); // eslint-disable-line react-hooks/exhaustive-deps

  const karsilastir = () => {
    if (!kayitRef.current) return;
    bekliyor.current = true;
    setAsama('karsilastir');
    onOyuncu();
    // Oynatıcı "bitti" göndermezse (ağ, YouTube) öğrencinin kaydı yine de çalsın
    if (yedek.current) clearTimeout(yedek.current);
    yedek.current = setTimeout(() => { if (bekliyor.current) kendiniCal(); }, 15000);
    onOlay('karsilastir');
  };

  const basla = async () => {
    const izin = await requestRecordingPermissionsAsync();
    if (!izin.granted) {
      setIzinYok(true);
      onOlay('izin_yok');
      return;
    }
    setIzinYok(false);
    sil(kayitRef.current);
    kayitRef.current = null;
    setOz(null);
    setTanima('yok');
    await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
    await kaydedici.prepareToRecordAsync();
    kaydedici.record();
    setAsama('kayit');
    titret.secim();
    onOlay('kayit');
  };

  const bitir = async () => {
    await kaydedici.stop();
    // Kayıttan sonra hoparlörden çalsın (iOS kayıt modunda sesi kulaklığa verir)
    await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
    kayitRef.current = kaydedici.uri;
    karsilastir();
  };

  const degerlendir = (deger: 'benzer' | 'pek_degil') => {
    setOz(deger);
    onOlay(`oz_${deger}`);
  };

  if (gizli) return null;
  const kaydediyor = durum.isRecording || asama === 'kayit';
  return (
    <View style={[s.kutu, { borderColor: r.cizgi }]}>
      <Yazi tur="etiket" rtl={ar}>{a('senSoyle')}</Yazi>
      <Yazi tur="kucuk" renk={r.ikincil} rtl={ar}>{a('golgelemeAlt2')}</Yazi>
      <View style={[s.ipucu, { backgroundColor: r.zemin }]}>
        <Yazi tur="kucuk" renk={r.ikincil} rtl={ar}>{a('dikkatEt')}</Yazi>
        {ipucu ? <Yazi tur="govde" tr>{ipucu}</Yazi> : <Yazi tur="govde" rtl={ar}>{a('golgeIpucuGenel')}</Yazi>}
      </View>
      <View style={s.sira}>
        {kaydediyor
          ? <Dugme simge="dur" metin={a('kaydiBitir')} onPress={bitir} vurgu />
          : <Dugme simge="mikrofon" metin={a('senSoyle')} onPress={basla} vurgu={asama === 'bos'} />}
        {asama === 'bos' ? (
          <Dugme simge="yinele" metin={a('oyuncuyuDinle')} onPress={() => { onOyuncu(); onOlay('oyuncu_dinle'); }} />
        ) : null}
        {asama === 'hazir' ? <Dugme simge="oynat" metin={a('yenidenKarsilastir')} onPress={karsilastir} vurgu /> : null}
      </View>
      {asama === 'hazir' && tanimaVar ? (
        <View style={{ gap: BOSLUK.xs }}>
          {tanima === 'yok' ? <Dugme metin={a('telefonNeAnladi')} onPress={telefonaSor} /> : null}
          {tanima === 'dinliyor' ? <Yazi tur="kucuk" renk={r.ikincil} rtl={ar}>{a('telefonDinliyor')}</Yazi> : null}
          {tanima === 'cozemedi' ? <Yazi tur="kucuk" renk={r.ikincil} rtl={ar}>{a('telefonCozemedi')}</Yazi> : null}
          {Array.isArray(tanima) ? (
            <View style={{ gap: BOSLUK.xs }}>
              <Yazi tur="etiket" rtl={ar}>{a('telefonAnladi')}</Yazi>
              <View style={s.kelimeler}>
                {tanima.map((k, i) => {
                  const anlasildi = k.durum !== 'yakalanmadi';
                  return (
                    <Pressable
                      key={i}
                      disabled={anlasildi}
                      onPress={() => { onOyuncu(); onOlay('gri_kelime'); }}
                      accessibilityRole={anlasildi ? 'text' : 'button'}
                      accessibilityLanguage="tr-TR"
                      style={[s.kelime, { backgroundColor: anlasildi ? r.dogruZemin : r.zemin, borderColor: anlasildi ? r.dogru : r.cizgi }]}
                    >
                      <Yazi tur="govde" tr renk={anlasildi ? r.metin : r.ikincil}>{k.kelime}</Yazi>
                    </Pressable>
                  );
                })}
              </View>
              <Yazi tur="kucuk" renk={r.ikincil} rtl={ar}>{a('griAciklama')}</Yazi>
            </View>
          ) : null}
        </View>
      ) : null}
      {asama === 'karsilastir' ? <Yazi tur="kucuk" renk={r.ikincil} rtl={ar}>{a('karsilastiriliyor')}</Yazi> : null}
      {asama === 'hazir' ? (
        oz ? (
          <Yazi tur="kucuk" renk={r.ikincil} rtl={ar}>{a('degerlendirmeTesekkur')}</Yazi>
        ) : (
          <View style={{ gap: BOSLUK.xs }}>
            <Yazi tur="kucuk" rtl={ar}>{a('benziyorMu')}</Yazi>
            <View style={s.sira}>
              <Dugme metin={a('benzer')} onPress={() => degerlendir('benzer')} />
              <Dugme metin={a('pekDegil')} onPress={() => degerlendir('pek_degil')} />
            </View>
          </View>
        )
      ) : null}
      {izinYok ? <Yazi tur="kucuk" renk={r.visne} rtl={ar}>{a('mikrofonIzinYok')}</Yazi> : null}
      {asama === 'bos' ? (
        <Pressable onPress={() => { setGizli(true); onOlay('atla'); }} accessibilityRole="button" hitSlop={8} style={{ alignSelf: 'flex-start' }}>
          <Yazi tur="etiket" renk={r.ikincil} rtl={ar}>{a('suAnKonusamam')}</Yazi>
        </Pressable>
      ) : null}
    </View>
  );
}

function Dugme({ simge, metin, onPress, vurgu = false }: { simge?: 'mikrofon' | 'dur' | 'yinele' | 'oynat'; metin: string; onPress: () => void; vurgu?: boolean }) {
  const r = useRenk();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      hitSlop={6}
      style={({ pressed }) => [s.dugme, { backgroundColor: vurgu ? r.visne : r.yuzey, borderColor: vurgu ? r.visne : r.cizgi }, pressed && { opacity: 0.8 }]}
    >
      {simge ? <Simge ad={simge} boyut={16} renk={vurgu ? '#fff' : r.metin} /> : null}
      <Yazi tur="etiket" renk={vurgu ? '#fff' : r.metin}>{metin}</Yazi>
    </Pressable>
  );
}

const s = StyleSheet.create({
  kutu: { borderWidth: 1, borderRadius: 16, padding: BOSLUK.m, gap: BOSLUK.s, marginTop: BOSLUK.s },
  ipucu: { borderRadius: 12, padding: BOSLUK.s, gap: 2 },
  kelimeler: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  kelime: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 4 },
  sira: { flexDirection: 'row', flexWrap: 'wrap', gap: BOSLUK.s },
  dugme: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44, paddingHorizontal: BOSLUK.m, borderRadius: 22, borderWidth: 1 },
});
