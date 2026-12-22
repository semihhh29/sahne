// FSRS (ts-fsrs, MIT) sarmalayıcısı: varsayılan ağırlıklar, hatırlama hedefi 0,9, kişiselleştirme yok.
// Kayıtta tarihler milisaniye olarak tutulur (AsyncStorage JSON'u Date taşımaz).
import { createEmptyCard, fsrs, generatorParameters, Rating, State } from 'ts-fsrs';
import type { Card, Grade } from 'ts-fsrs';
import type { Not } from './not';

export const ALGO_SURUMU = 'fsrs6-varsayilan-r0.9-adim10dk-altyaziAgain-metinGorulduEloYok';

export type Hafiza = {
  due: number;
  stability: number;
  difficulty: number;
  scheduled_days: number;
  learning_steps: number;
  reps: number;
  lapses: number;
  /** 0 yeni, 1 öğreniliyor, 2 tekrar, 3 yeniden öğreniliyor */
  state: number;
  last_review?: number;
};

// Tek öğrenme adımı (10 dk): yanlış ya da "Emin değilim" 10 dk sonra yine gelir (arayüz metni buna dayanır);
// ilk doğru cevap kartı tekrara geçirir (varsayılan ağırlıklarla ≈ 2 gün sonra).
const zamanlayici = fsrs(generatorParameters({
  request_retention: 0.9, enable_fuzz: false, learning_steps: ['10m'], relearning_steps: ['10m'],
}));
const GUN = 24 * 60 * 60 * 1000;

const NOTLAR: Record<Not, Grade> = { again: Rating.Again, hard: Rating.Hard, good: Rating.Good };

function kartaCevir(h: Hafiza): Card {
  return {
    ...h,
    due: new Date(h.due),
    last_review: h.last_review === undefined ? undefined : new Date(h.last_review),
    state: h.state as State,
  } as Card;
}

function kayda(c: Card): Hafiza {
  return {
    due: new Date(c.due).getTime(),
    stability: c.stability,
    difficulty: c.difficulty,
    scheduled_days: c.scheduled_days,
    learning_steps: c.learning_steps,
    reps: c.reps,
    lapses: c.lapses,
    state: c.state,
    last_review: c.last_review ? new Date(c.last_review).getTime() : undefined,
  };
}

/** Hemen sorulabilir yeni kayıt */
export const yeniHafiza = (simdi: number): Hafiza => kayda(createEmptyCard(new Date(simdi)));

export function tekrarla(onceki: Hafiza | undefined, not: Not, simdi: number): Hafiza {
  const kart = onceki ? kartaCevir(onceki) : createEmptyCard(new Date(simdi));
  return kayda(zamanlayici.next(kart, new Date(simdi), NOTLAR[not]).card);
}

/** Şu an hatırlama olasılığı tahmini (0–1); yeni kartta undefined */
export function hatirlama(h: Hafiza | undefined, simdi: number): number | undefined {
  if (!h || h.state === State.New || h.last_review === undefined) return undefined;
  // ts-fsrs 6.0'da bu yöntem eskimiş sayılıyor ama duruyor; sürüm package.json'da sabit.
  return zamanlayici.retrievability(kartaCevir(h), new Date(simdi));
}

/** Leitner kutusundan FSRS kaydına (geri alınabilir göç: kutular ayrıca saklanır) */
const ARALIK = [0, 1, 3, 7, 21];
export function leitnerdenGoc(k: { kutu: number; sonra: number }): Hafiza {
  if (k.kutu <= 0) return yeniHafiza(k.sonra);
  const kararlilik = ARALIK[Math.min(k.kutu, 4)];
  return {
    due: k.sonra,
    stability: kararlilik,
    difficulty: 5,
    scheduled_days: kararlilik,
    learning_steps: 0,
    reps: k.kutu,
    lapses: 0,
    state: State.Review,
    last_review: k.sonra - kararlilik * GUN,
  };
}

/** Ben ekranı için kaba dağılım: yeni/yanlış, öğreniliyor (< 21 gün), oturdu (≥ 21 gün) */
export function asama(h: Hafiza): 'yeni' | 'ogreniliyor' | 'oturdu' {
  if (h.state !== State.Review) return 'yeni';
  return h.stability >= 21 ? 'oturdu' : 'ogreniliyor';
}
