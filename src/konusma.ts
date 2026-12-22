// Cihazda konuşma tanıma ("Telefon ne anladı?"). Yalnızca dev build'de vardır; Expo Go'da modül yoktur → özellik gizlenir.
// Ses asla buluta gitmez: requiresOnDeviceRecognition zorunlu; cihaz desteklemiyorsa hiç başlatılmaz.
import { requireOptionalNativeModule } from 'expo';
import type { ExpoSpeechRecognitionModuleType } from 'expo-speech-recognition/build/ExpoSpeechRecognitionModule.types';

const M = requireOptionalNativeModule<ExpoSpeechRecognitionModuleType>('ExpoSpeechRecognition');
const DIL = 'tr-TR';

/** Türkçe cihazda (internetsiz) tanınabiliyor mu */
export async function cihazdaTanimaVar(): Promise<boolean> {
  if (!M) return false;
  try {
    if (!M.isRecognitionAvailable() || !M.supportsOnDeviceRecognition()) return false;
    const { locales, installedLocales } = await M.getSupportedLocales({});
    const tr = (l: string) => l.toLowerCase().replace('_', '-').startsWith('tr');
    // iOS çoğu zaman installedLocales döndürmez; yine de Türkçe destek listesinde olmalı
    return installedLocales.some(tr) || locales.some(tr);
  } catch {
    return false;
  }
}

/** Kayıt dosyasını cihazda yazıya çevirir; başarısızsa null (öğrenciye "yanlış" denmez) */
export async function kaydiTani(uri: string): Promise<string | null> {
  if (!M) return null;
  const izin = await M.requestPermissionsAsync();
  if (!izin.granted) return null;
  return new Promise((coz) => {
    let son = '';
    let bitti = false;
    const kapat = (sonuc: string | null) => {
      if (bitti) return;
      bitti = true;
      subs.forEach((s) => s.remove());
      clearTimeout(zaman);
      coz(sonuc);
    };
    const subs = [
      M.addListener('result', (e) => {
        son = e.results[0]?.transcript ?? son;
        if (e.isFinal) kapat(son);
      }),
      M.addListener('error', () => kapat(null)),
      M.addListener('end', () => kapat(son || null)),
    ];
    const zaman = setTimeout(() => { M.abort(); kapat(son || null); }, 20000);
    try {
      M.start({
        lang: DIL,
        requiresOnDeviceRecognition: true,
        interimResults: false,
        addsPunctuation: false,
        audioSource: { uri },
      });
    } catch {
      kapat(null);
    }
  });
}
