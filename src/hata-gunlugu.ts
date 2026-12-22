// Yerel hata günlüğü: üçüncü taraf ve hesap yok. JS hataları cihazda saklanır, "Verimi dışa aktar" dosyasına girer.
// Sınır: yalnızca JavaScript hatalarını yakalar; native (Swift/Kotlin) çökmeleri burada görünmez.
import AsyncStorage from '@react-native-async-storage/async-storage';

export const HATA_ANAHTARI = 'sahne.hatalar';
const EN_COK = 50;

export type HataKaydi = {
  zaman: number;
  mesaj: string;
  yigin?: string;
  /** 'genel' (yakalanmamış), 'ekran' (ErrorBoundary), 'olumcul' (uygulamayı kapatan) */
  kaynak: 'genel' | 'ekran' | 'olumcul';
  surum?: string;
};

/** Saf: yeni kaydı ekler, en yeni EN_COK kaydı tutar; yığın kısaltılır (kişisel veri içermez) */
export function hataEkle(liste: HataKaydi[], k: HataKaydi): HataKaydi[] {
  const temiz: HataKaydi = { ...k, mesaj: k.mesaj.slice(0, 500), yigin: k.yigin?.split('\n').slice(0, 8).join('\n').slice(0, 1500) };
  return [...liste, temiz].slice(-EN_COK);
}

let sira: Promise<unknown> = Promise.resolve();

export function hataKaydet(hata: unknown, kaynak: HataKaydi['kaynak'], surum?: string) {
  const e = hata instanceof Error ? hata : new Error(String(hata));
  sira = sira.then(async () => {
    try {
      const eski = JSON.parse((await AsyncStorage.getItem(HATA_ANAHTARI)) ?? '[]') as HataKaydi[];
      await AsyncStorage.setItem(HATA_ANAHTARI, JSON.stringify(hataEkle(eski, { zaman: Date.now(), mesaj: e.message, yigin: e.stack, kaynak, surum })));
    } catch {
      // Günlük yazılamazsa uygulama etkilenmez
    }
  });
  return sira;
}

export async function hatalariOku(): Promise<HataKaydi[]> {
  try {
    return JSON.parse((await AsyncStorage.getItem(HATA_ANAHTARI)) ?? '[]') as HataKaydi[];
  } catch {
    return [];
  }
}

export const hatalariSil = () => AsyncStorage.removeItem(HATA_ANAHTARI);

/** Yakalanmamış JS hatalarını günlüğe yazar, sonra React Native'in kendi işleyicisine bırakır */
export function genelHataYakalayiciKur(surum?: string) {
  const g = globalThis as unknown as { ErrorUtils?: { getGlobalHandler: () => (e: unknown, olumcul?: boolean) => void; setGlobalHandler: (f: (e: unknown, olumcul?: boolean) => void) => void } };
  if (!g.ErrorUtils) return;
  const onceki = g.ErrorUtils.getGlobalHandler();
  g.ErrorUtils.setGlobalHandler((e, olumcul) => {
    hataKaydet(e, olumcul ? 'olumcul' : 'genel', surum);
    onceki(e, olumcul);
  });
}
