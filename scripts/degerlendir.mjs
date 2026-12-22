// Dışa aktarılan Sahne günlüğünden tahmin kalitesi: log loss ve 5 dilimli kalibrasyon.
// Karşılaştırma tabanı: herkes için aynı ortalama doğru oranı (taban oran).
// Kullanım: node scripts/degerlendir.mjs veri1.json [veri2.json ...]
// Not: 5 kişilik pilotta sonuçlar yalnızca betimseldir.
import { readFileSync } from 'node:fs';

const dosyalar = process.argv.slice(2);
if (!dosyalar.length) {
  console.error('Kullanım: node scripts/degerlendir.mjs <dışa-aktarım.json> [...]');
  process.exit(1);
}

const olaylar = dosyalar.flatMap((f) => JSON.parse(readFileSync(f, 'utf8')).olaylar ?? []);
const cevaplar = olaylar.filter((o) => o.tip === 'cevap' || o.tip === 'emin_degilim' || o.tip === 'ek_cevap');
const sonuc = (o) => (o.dogru === true ? 1 : 0);

const kirp = (p) => Math.min(1 - 1e-6, Math.max(1e-6, p));
const logLoss = (l, tahmin) => l.reduce((t, o) => t - (sonuc(o) ? Math.log(kirp(tahmin(o))) : Math.log(1 - kirp(tahmin(o)))), 0) / l.length;

function kalibrasyon(l, tahmin) {
  const dilim = Array.from({ length: 5 }, () => ({ n: 0, p: 0, y: 0 }));
  for (const o of l) {
    const p = tahmin(o);
    const d = dilim[Math.min(4, Math.floor(p * 5))];
    d.n++; d.p += p; d.y += sonuc(o);
  }
  return dilim.map((d, i) => `${(i * 0.2).toFixed(1)}–${((i + 1) * 0.2).toFixed(1)}: n=${d.n}` + (d.n ? `, tahmin ${(d.p / d.n).toFixed(2)}, gerçek ${(d.y / d.n).toFixed(2)}` : ''));
}

function rapor(ad, l, alan) {
  const tahminli = l.filter((o) => typeof o[alan] === 'number');
  if (!tahminli.length) return console.log(`\n${ad}: tahminli cevap yok.`);
  const taban = tahminli.reduce((t, o) => t + sonuc(o), 0) / tahminli.length;
  console.log(`\n${ad} (${tahminli.length} cevap, ${new Set(tahminli.map((o) => o.ogrenciId)).size} öğrenci)`);
  console.log(`  log loss: model ${logLoss(tahminli, (o) => o[alan]).toFixed(3)} · taban oran ${logLoss(tahminli, () => taban).toFixed(3)} (taban ${taban.toFixed(2)})`);
  for (const s of kalibrasyon(tahminli, (o) => o[alan])) console.log(`  ${s}`);
}

console.log(`Toplam ${olaylar.length} olay, ${cevaplar.length} cevap, ${new Set(cevaplar.map((o) => o.ogrenciId)).size} öğrenci.`);
console.log(`Algoritma sürümleri: ${[...new Set(cevaplar.map((o) => o.algoSurumu).filter(Boolean))].join(', ') || '—'}`);
rapor('FSRS hatırlama tahmini (yalnızca daha önce görülmüş kartlar)', cevaplar, 'fsrsTahmin');
rapor('Elo ek tahmini (yalnızca ek kanıtı)', cevaplar, 'eloTahmin');

// Madde başına doğru oranı: çok kolay ya da çok zor kartlar
const madde = new Map();
for (const o of cevaplar) {
  const k = `${o.tip === 'ek_cevap' ? 'ek:' : ''}${o.kartId}`;
  const m = madde.get(k) ?? { n: 0, d: 0 };
  m.n++; m.d += sonuc(o);
  madde.set(k, m);
}
console.log('\nMadde başına doğru (en az 3 cevap):');
for (const [k, m] of [...madde].filter(([, m]) => m.n >= 3).sort((a, b) => a[1].d / a[1].n - b[1].d / b[1].n)) {
  console.log(`  ${k}: ${m.d}/${m.n}`);
}
