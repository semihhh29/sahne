// Öğretmen incelemesi: kartları CSV'ye dışa aktarır, doldurulmuş CSV'deki onayları src/onaylar.json'a işler.
// Kullanım:
//   npm run inceleme:disa                → belgeler/inceleme/inceleme-YYYY-AA-GG.csv (Excel/Numbers/Google E-Tablolar açar)
//   npm run inceleme:ice -- <dosya.csv>  → karar sütunu ONAY olan satırlar onaylar.json'a yazılır; DUZELT olanlar listelenir
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { SAHNELER, KARAKTERLER } from '../src/sahneler.ts';
import { icerikHatalari } from '../src/icerik-dogrula.ts';
import { birlestir } from '../src/cumle-kur.ts';
import { kartOzeti } from '../src/denetim.ts';

const ONAY_DOSYASI = new URL('../src/onaylar.json', import.meta.url);
const SUTUNLAR = ['kimlik', 'tur', 'dizi', 'sahne', 'seviye', 'izle', 'konusan', 'turkce_metin', 'dogru_anlam', 'yanlis_sik_1', 'yanlis_sik_2', 'ek_dinle', 'cumle_kur', 'karar', 'onaylayan', 'tarih', 'not', 'surum'];

const hucre = (v) => { const m = String(v ?? ''); return /[",;\n]/.test(m) ? `"${m.replace(/"/g, '""')}"` : m; };

function csvOku(metin) {
  // Ayırıcı başlık satırından anlaşılır: Türkçe Excel ';' ile kaydeder, diğerleri ','
  const ilk = metin.split(/\r?\n/, 1)[0];
  const ayirici = (ilk.match(/;/g) ?? []).length > (ilk.match(/,/g) ?? []).length ? ';' : ',';
  const satirlar = []; let satir = []; let h = ''; let tirnak = false;
  for (let i = 0; i < metin.length; i++) {
    const c = metin[i];
    if (tirnak) {
      if (c === '"' && metin[i + 1] === '"') { h += '"'; i++; } else if (c === '"') tirnak = false; else h += c;
    } else if (c === '"') tirnak = true;
    else if (c === ayirici) { satir.push(h); h = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && metin[i + 1] === '\n') i++; satir.push(h); satirlar.push(satir); satir = []; h = ''; }
    else h += c;
  }
  if (h || satir.length) { satir.push(h); satirlar.push(satir); }
  return satirlar.filter((s) => s.some((x) => x.trim()));
}

function disa() {
  const onaylar = JSON.parse(readFileSync(ONAY_DOSYASI, 'utf8'));
  const ad = (id) => KARAKTERLER.find((k) => k.id === id)?.ad ?? id;
  const satirlar = [SUTUNLAR.join(',')];
  for (const s of SAHNELER) {
    const vid = s.kaynak.tur === 'youtube' ? s.kaynak.videoId : null;
    const link = (sn) => (vid ? `https://www.youtube.com/watch?v=${vid}&t=${Math.floor(sn)}s` : '');
    for (const k of s.kartlar) {
      // Metni değişmiş kartın eski onayı tabloya taşınmaz
      const o = onaylar[k.id]?.ozet === kartOzeti(s, k) ? onaylar[k.id] : undefined;
      satirlar.push([k.id, 'kart', s.dizi, s.baslik, s.seviye, link(s.kaynak.bas + k.basMs / 1000), ad(k.konusan), k.metin, k.secenekler[0], k.secenekler[1], k.secenekler[2],
        k.ekDinle ? `${k.ekDinle.kelime} (şıklar: ${k.ekDinle.secenekler.join(' / ')})` : '',
        k.kur ? `${[k.kur.parcalar, ...(k.kur.kabul ?? [])].map(birlestir).join(' = ')} (fazla parça: ${k.kur.celdirici})` : '', o ? 'ONAY' : '', o?.onaylayan ?? '', o?.tarih ?? '', o?.not ?? '', kartOzeti(s, k)].map(hucre).join(','));
    }
    for (const q of s.tys ?? []) {
      const o = onaylar[q.id];
      satirlar.push([q.id, 'sinav_sorusu', s.dizi, s.baslik, s.seviye, link(s.kaynak.bas), '', q.soru, q.secenekler[0], q.secenekler[1], q.secenekler[2] + ' / ' + q.secenekler[3], '', '',
        o ? 'ONAY' : '', o?.onaylayan ?? '', o?.tarih ?? '', o?.not ?? '', ''].map(hucre).join(','));
    }
  }
  mkdirSync(new URL('../belgeler/inceleme/', import.meta.url), { recursive: true });
  const yol = new URL(`../belgeler/inceleme/inceleme-${new Date().toISOString().slice(0, 10)}.csv`, import.meta.url);
  // BOM: Excel Türkçe karakterleri doğru açsın
  writeFileSync(yol, '\uFEFF' + satirlar.join('\n') + '\n');
  console.log(`${satirlar.length - 1} satır yazıldı: ${yol.pathname}`);
}

function ice(dosya) {
  if (!dosya) { console.error('Kullanım: npm run inceleme:ice -- <dosya.csv>'); process.exit(1); }
  const [baslik, ...satirlar] = csvOku(readFileSync(dosya, 'utf8').replace(/^\uFEFF/, ''));
  const s = Object.fromEntries(baslik.map((b, i) => [b.trim(), i]));
  for (const g of ['kimlik', 'karar', 'onaylayan', 'tarih']) if (s[g] === undefined) { console.error(`CSV'de "${g}" sütunu yok`); process.exit(1); }
  const onaylar = JSON.parse(readFileSync(ONAY_DOSYASI, 'utf8'));
  const duzelt = []; let yeni = 0;
  const kartlar = new Map(SAHNELER.flatMap((x) => x.kartlar.map((k) => [k.id, { k, sahne: x }])));
  for (const r of satirlar) {
    const id = r[s.kimlik]?.trim(); const karar = (r[s.karar] ?? '').trim().toUpperCase();
    if (!id) continue;
    if (karar === 'ONAY') {
      const { k, sahne } = kartlar.get(id) ?? {};
      // Metin, zaman ya da video tablodan sonra değiştiyse eski içeriğe verilen onay sayılmaz
      if (k && r[s.surum]?.trim() !== kartOzeti(sahne, k)) { duzelt.push(`${id}: içerik tablodan sonra değişti, yeniden onay gerekli`); continue; }
      onaylar[id] = { onaylayan: (r[s.onaylayan] ?? '').trim(), tarih: (r[s.tarih] ?? '').trim(), ...(r[s.not]?.trim() ? { not: r[s.not].trim() } : {}), ...(k ? { ozet: kartOzeti(sahne, k) } : {}) };
      yeni++;
    } else if (karar === 'DUZELT' || karar === 'DÜZELT') { delete onaylar[id]; duzelt.push(`${id}: ${r[s.not] ?? ''}`); }
  }
  const hatalar = icerikHatalari(SAHNELER, KARAKTERLER, onaylar).filter((h) => h.startsWith('onaylar.json'));
  if (hatalar.length) { console.error('Onaylar yazılmadı:\n' + hatalar.join('\n')); process.exit(1); }
  writeFileSync(ONAY_DOSYASI, JSON.stringify(onaylar, null, 2) + '\n');
  console.log(`${yeni} onay işlendi (toplam ${Object.keys(onaylar).length}).`);
  if (duzelt.length) console.log(`Düzeltilecek ${duzelt.length} satır:\n` + duzelt.join('\n'));
}

const [komut, dosya] = process.argv.slice(2);
if (komut === 'disa') disa(); else if (komut === 'ice') ice(dosya); else { console.error('komut: disa | ice'); process.exit(1); }
