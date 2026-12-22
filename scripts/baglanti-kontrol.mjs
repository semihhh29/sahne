#!/usr/bin/env node
// Her sahne videosunun hâlâ yayında ve gömülebilir olduğunu YouTube oEmbed ile kontrol eder.
// Yalnızca herkese açık oEmbed uç noktası kullanılır (video/ses indirilmez, anahtar gerekmez).
// Kullanım: node scripts/baglanti-kontrol.mjs
import { readFileSync } from 'node:fs';

const kaynak = readFileSync(new URL('../src/sahneler.ts', import.meta.url), 'utf8');
const sahneler = [...kaynak.matchAll(/id: '([^']+)',\s*\n\s*dizi:[\s\S]*?videoId: '([^']+)'/g)].map((m) => ({ id: m[1], videoId: m[2] }));
if (!sahneler.length) {
  console.error('Sahne bulunamadı: src/sahneler.ts biçimi değişmiş olabilir.');
  process.exit(2);
}

let sorun = 0;
let agHatasi = 0;
for (const { id, videoId } of sahneler) {
  const url = `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${videoId}`)}`;
  try {
    const y = await fetch(url, { headers: { 'User-Agent': 'sahne-baglanti-kontrol' } });
    if (y.ok) {
      const j = await y.json();
      console.log(`TAMAM   ${id}  ${videoId}  "${j.title}" (${j.author_name})`);
    } else {
      sorun++;
      // 401: gömme kapalı; 404: video kaldırılmış ya da gizli
      const neden = y.status === 401 ? 'gömme kapalı' : y.status === 404 ? 'kaldırılmış ya da gizli' : `HTTP ${y.status}`;
      console.log(`SORUN   ${id}  ${videoId}  ${neden}`);
    }
  } catch (e) {
    agHatasi++;
    console.log(`AĞ YOK  ${id}  ${videoId}  ${e.message}`);
  }
}
// İnternet yoksa kontrol düşmez (çevrimdışı geliştirme), ama uyarır; kaldırılmış ya da gömmesi kapalı video kontrolü düşürür
if (agHatasi === sahneler.length) {
  console.log(`\nUYARI: internete ulaşılamadı, ${sahneler.length} videonun hiçbiri denetlenemedi.`);
  process.exit(0);
}
console.log(`\n${sahneler.length} sahne, ${sorun} sorun${agHatasi ? `, ${agHatasi} denetlenemedi` : ''}.`);
process.exit(sorun || agHatasi ? 1 : 0);
