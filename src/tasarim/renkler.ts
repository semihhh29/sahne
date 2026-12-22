// "Gece kuşağı" renkleri: akşam dizi kuşağı. Gece mavisi, sis, altyazı sarısı, vişne.
// Yanlış cevap için kırmızı yok; yalnızca doğru şık yeşil gösterilir.

export type Renkler = {
  zemin: string;
  yuzey: string;
  metin: string;
  ikincil: string;
  cizgi: string;
  /** Bölüm kartı gibi vurgulu koyu yüzey */
  gece: string;
  geceMetin: string;
  geceIkincil: string;
  sari: string;
  sariUstu: string;
  visne: string;
  visneUstu: string;
  dogru: string;
  dogruZemin: string;
  /** Oynatma ekranı (her temada koyu) */
  salon: string;
  salonYuzey: string;
  salonMetin: string;
  salonIkincil: string;
};

export const ACIK: Renkler = {
  zemin: '#EEF0F3',
  yuzey: '#FFFFFF',
  metin: '#14213D',
  ikincil: '#5A6478',
  cizgi: '#DDE1E8',
  gece: '#14213D',
  geceMetin: '#EEF0F3',
  geceIkincil: '#AEB8CC',
  sari: '#F3C969',
  sariUstu: '#14213D',
  visne: '#8E2A47',
  visneUstu: '#FFFFFF',
  dogru: '#2E7D5B',
  dogruZemin: '#E5F2EB',
  salon: '#0E1626',
  salonYuzey: '#1C2840',
  salonMetin: '#EEF0F3',
  salonIkincil: '#9AA6BD',
};

export const KOYU: Renkler = {
  zemin: '#0E1626',
  yuzey: '#17223A',
  metin: '#EEF0F3',
  ikincil: '#9AA6BD',
  cizgi: '#26324D',
  gece: '#1F2E50',
  geceMetin: '#EEF0F3',
  geceIkincil: '#AEB8CC',
  sari: '#F3C969',
  sariUstu: '#14213D',
  visne: '#E07A9B',
  visneUstu: '#14213D',
  dogru: '#5FB98C',
  dogruZemin: '#173A2C',
  salon: '#080D18',
  salonYuzey: '#17223A',
  salonMetin: '#EEF0F3',
  salonIkincil: '#9AA6BD',
};

export const YAZI = {
  /** Yalnızca Türkçe başlıklarda */
  baslik: 'BricolageGrotesque_800ExtraBold',
  baslikOrta: 'BricolageGrotesque_700Bold',
};
