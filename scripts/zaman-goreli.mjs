// Tek seferlik dönüşüm: sahne zamanlarını `kaynak` içine, kart zamanlarını sahne başına göre göreli ms'ye taşır.
// Çalıştır: node scripts/zaman-goreli.mjs src/sahneler.ts  (yedek: ../arsiv/v3-oncesi/sahneler.ts)
import fs from 'node:fs';
const p = process.argv[2];
const satirlar = fs.readFileSync(p, 'utf8').split('\n');
const cikti = [];
let videoId = null, sahneBas = null, sayac = { sahne: 0, kart: 0 };
for (let i = 0; i < satirlar.length; i++) {
  const s = satirlar[i];
  let m;
  if ((m = s.match(/^    videoId: '([^']+)',$/))) { videoId = m[1]; continue; }
  if ((m = s.match(/^    bas: ([\d.]+),$/)) && satirlar[i + 1].match(/^    son: [\d.]+,$/)) {
    const son = Number(satirlar[i + 1].match(/[\d.]+/)[0]);
    sahneBas = Number(m[1]);
    if (!videoId) throw new Error(`videoId yok, satır ${i + 1}`);
    cikti.push(`    kaynak: { tur: 'youtube', videoId: '${videoId}', bas: ${sahneBas}, son: ${son} },`);
    videoId = null; i++; sayac.sahne++; continue;
  }
  if ((m = s.match(/^        bas: ([\d.]+),$/)) && satirlar[i + 1].match(/^        son: [\d.]+,$/)) {
    const son = Number(satirlar[i + 1].match(/[\d.]+/)[0]);
    if (sahneBas === null) throw new Error(`sahne başı yok, satır ${i + 1}`);
    const basMs = Math.round((Number(m[1]) - sahneBas) * 1000), sonMs = Math.round((son - sahneBas) * 1000);
    if (basMs < -1000 || sonMs <= basMs) throw new Error(`tuhaf aralık, satır ${i + 1}`);
    cikti.push(`        basMs: ${basMs},`, `        sonMs: ${sonMs},`);
    i++; sayac.kart++; continue;
  }
  cikti.push(s);
}
fs.writeFileSync(p, cikti.join('\n'));
console.log(sayac);
