// Replik denetçisi: kartları yayından önce denetler, sonucu src/denetimler.json dosyasına yazar.
//   npm run denetle                 → durum tablosu (hiçbir yere bağlanmaz)
//   npm run denetle -- --metin      → Codex cümleleri ipucusuz okur, yanlış duyulmuş olabilecekleri söyler
//   npm run denetle -- --ses        → Gemini sahneyi YouTube bağlantısından dinler, bağımsız döküm çıkarır (.env: GEMINI_API_KEY)
//   npm run denetle -- --sinav      → bilerek bozulmuş cümlelerle yakalama oranını ölçer (dosyaya yazmaz)
// Yalnızca içeriği değişen ya da hiç denetlenmemiş kartlar gönderilir; hepsi için --hepsi.
// Dışarıya yalnızca dizi cümleleri ve video bağlantısı gider; öğrenci verisi gitmez.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { denetimDurumu, dokumSatirlari, GUVEN_ESIGI, kadro, kartOzeti, SES_OYU, sesFarklari, tanimsizAdlar, zamanla } from '../src/denetim.ts';
import { aralik, KARAKTERLER, SAHNELER } from '../src/sahneler.ts';

const DOSYA = new URL('../src/denetimler.json', import.meta.url);
// Sırayla sorulur; ikisi aynı sonuca varınca ya da üçü dinleyince durur. Kotası dolan model atlanır.
const MODELLER = ['gemini-3.6-flash', 'gemini-helium', 'gemini-3-flash-preview', 'gemini-3.5-flash', 'gemini-3.8-flash'];
const dolu = new Set();
const ONBELLEK = new URL('../.denetim-onbellek/', import.meta.url);
const arg = new Set(process.argv.slice(2));
const bugun = new Date().toISOString().slice(0, 10);
const kisi = (id) => KARAKTERLER.find((k) => k.id === id);
const KARTLAR = SAHNELER.flatMap((s) => s.kartlar.map((k) => ({ s, k })));

// Gerçek hataya benzeyen bozmalar. anlam: cümle tuhaflaşır; ek: cümle düzgün kalır, yalnızca ses ele verir.
const SINAV = {
  'yargi-1': ['müvekkilimi', "Mehmet Kerim'i", 'anlam'],
  'ks-sofra-3': ['faturayı', 'fırtınayı', 'anlam'], 'ks-mis-4': ['sofra', 'sonra', 'anlam'], 'ks-nihan-2': ['sergi', 'sevgi', 'anlam'],
  'yargi-2': ['peşine', 'eşine', 'anlam'], 'tbd-3': ['dua', 'Tuğba', 'anlam'],
  'ks-mis-1': ['almış, bir sınavı daha vermiş', 'aldı, bir sınavı daha verdi', 'ek'], 'ks-sofra-5': ['yaptıracak', 'yaptırmış', 'ek'],
  'ks-akbil-3': ['isterseniz', 'istersen', 'ek'], 'yargi-4': ['anlamalıydım', 'anlamıştım', 'ek'], 'ks-nihan-3': ['uzanacağım', 'uzanayım', 'ek'],
};

function envOku(ad) {
  const yol = new URL('../.env', import.meta.url);
  if (process.env[ad]) return process.env[ad];
  if (!existsSync(yol)) return null;
  const satir = readFileSync(yol, 'utf8').split('\n').find((l) => l.trim().startsWith(`${ad}=`));
  return satir?.split('=').slice(1).join('=').trim().replace(/^["']|["']$/g, '') || null;
}

/** Codex'e numaralı liste verir; boş klasörde, salt okunur çalışır ki depodaki doğru metni görmesin */
function metinDenetle(ogeler) {
  let n = 0, sahne = null, liste = '';
  for (const { s, k, metin } of ogeler) {
    if (s !== sahne) { sahne = s; liste += `\nSAHNE: ${s.dizi}. ${s.baglam}\n`; }
    const kr = kisi(k.konusan);
    liste += `${++n}. [${kr.ad}: ${kr.aciklama}] ${metin}\n`;
  }
  const istem = `Aşağıda Türk dizilerinden, otomatik konuşma tanıma ile yazıya dökülmüş replikler var. Bazılarında sistem yanlış duymuş olabilir; hiç hata olmayabilir de. Her repliği sahneye, konuşana ve doğal Türkçeye göre değerlendir. Yalnızca yanlış duyulmuş olabileceğini düşündüğün satırları şu biçimde yaz:
numara | güven 0-100 | şüpheli söz | sesi benzeyen olası doğrusu
Şüpheli satır yoksa yalnızca YOK yaz. Başka açıklama yazma. Dosya açma, komut çalıştırma, web'e bakma.
${liste}`;
  const klasor = mkdtempSync(join(tmpdir(), 'denetci-'));
  try {
    const cikti = join(klasor, 'yanit.txt');
    const r = spawnSync('codex', ['exec', '--sandbox', 'read-only', '--skip-git-repo-check', '--ephemeral', '-C', klasor, '-o', cikti, '-'], { input: istem, encoding: 'utf8', timeout: 300_000 });
    if (r.error || r.status !== 0) throw new Error(`Codex çalışmadı: ${r.error?.message ?? r.stderr.slice(-400)}`);
    const yanit = readFileSync(cikti, 'utf8').trim();
    const sonuc = ogeler.map(() => null);
    const satirlar = yanit.split('\n').map((x) => x.trim()).filter(Boolean);
    // Biçime uymayan yanıt "sorun yok" sayılmaz
    if (!satirlar.length) throw new Error('Codex boş yanıt verdi');
    for (const satir of satirlar) {
      if (/^YOK\.?$/i.test(satir)) continue;
      const m = satir.match(/^(\d+)\s*\|\s*(\d+)\s*\|\s*(.+?)\s*\|\s*(.+)$/);
      if (!m || !(m[1] >= 1 && m[1] <= ogeler.length)) throw new Error(`Codex yanıtı anlaşılamadı: ${satir.slice(0, 120)}`);
      const yeni = { guven: Math.min(100, Number(m[2])), soz: m[3], oneri: m[4] };
      // Aynı cümleye birden çok itiraz gelirse en güçlüsü kalır
      if (yeni.guven > (sonuc[m[1] - 1]?.guven ?? -1)) sonuc[m[1] - 1] = yeni;
    }
    return sonuc;
  } finally { rmSync(klasor, { recursive: true, force: true }); }
}

/**
 * Gemini sahneyi dinler ve zaman damgalı döküm verir; eldeki metin ona gösterilmez ki döküm bağımsız kalsın.
 * Ücretsiz katmanda model başına günde 20 istek var: sahne başına tek istek gider, döküm git dışındaki önbellekte kalır.
 */
async function sesDokumu(s, MODEL) {
  if (s.kaynak.tur !== 'youtube') throw new Error(`${s.id}: yalnızca YouTube kaynağı destekleniyor`);
  const { videoId, bas, son } = s.kaynak;
  const onbellek = new URL(`${videoId}-${bas}-${son}-${MODEL}.txt`, ONBELLEK);
  if (existsSync(onbellek)) return zamanla(dokumSatirlari(readFileSync(onbellek, 'utf8')), bas, son);
  const anahtar = envOku('GEMINI_API_KEY');
  if (!anahtar) throw new Error('Gemini anahtarı yok. Eklemek için: bash scripts/gemini-anahtari.sh');
  const iste = () => fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
    method: 'POST',
    headers: { 'x-goog-api-key': anahtar, 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(180_000),
    body: JSON.stringify({
      contents: [{ parts: [
        { fileData: { fileUri: `https://www.youtube.com/watch?v=${videoId}`, mimeType: 'video/mp4' }, mediaProcessing: 'STATIC',
          videoMetadata: { startOffset: `${Math.max(0, bas - 1)}s`, endOffset: `${son + 1}s` } },
        { text: 'Bu kesitte söylenen Türkçe konuşmayı duyduğun gibi, kelimesi kelimesine yaz. Her cümleyi ayrı satıra, başına videodaki zamanını [DD:SS] koyarak yaz. Ekleri tam duyduğun biçimde bırak; cümleyi düzeltme, tamamlama, özetleme. Ekrandaki yazıları kullanma. Duyamadığın yere [?] yaz.' },
      ] }],
    }),
  });
  if (dolu.has(MODEL)) throw new Error('günlük kota dolu');
  let r = await iste();
  if (r.status === 429) dolu.add(MODEL);
  // Yoğunluk geçicidir, beklenir; kota (429) ve hatalı istek yeniden denenmez, günlük hakkı bitirir
  for (let i = 0; i < 3 && r.status === 503; i++) { await new Promise((c) => setTimeout(c, 20_000)); r = await iste(); }
  if (!r.ok) throw new Error(`Gemini HTTP ${r.status}: ${((await r.json().catch(() => null))?.error?.message ?? '').slice(0, 200)}`);
  const y = await r.json();
  const aday = y.candidates?.[0];
  const metin = (aday?.content?.parts ?? []).filter((p) => !p.thought).map((p) => p.text ?? '').join('').trim();
  if (aday?.finishReason !== 'STOP') throw new Error(`Gemini yanıtı yarım kaldı (${aday?.finishReason ?? y.promptFeedback?.blockReason ?? '?'})`);
  const satirlar = zamanla(dokumSatirlari(metin), bas, son);
  mkdirSync(ONBELLEK, { recursive: true });
  const damga = (sn) => `[${String(Math.floor(sn / 60)).padStart(2, '0')}:${String(Math.floor(sn % 60)).padStart(2, '0')}]`;
  writeFileSync(onbellek, satirlar.map((x) => `${damga(x.sn)} ${x.metin}`).join('\n') + '\n');
  return satirlar;
}
const sesFarki = (s, k, metin, satirlar) => { const a = aralik(s, k); return sesFarklari(metin, satirlar, a.bas, a.son); };

const denetimler = JSON.parse(readFileSync(DOSYA, 'utf8'));
const guncel = (s, k) => (denetimler[k.id]?.ozet === kartOzeti(s, k) ? denetimler[k.id] : undefined);
const yaz = (s, k, alan) => {
  denetimler[k.id] = { ...(guncel(s, k) ?? { ozet: kartOzeti(s, k) }), ...alan, tarih: bugun };
  writeFileSync(DOSYA, JSON.stringify(denetimler, null, 2) + '\n');
};

if (arg.has('--sinav')) {
  const bozuk = KARTLAR.map(({ s, k }) => {
    const b = SINAV[k.id];
    if (b && !k.metin.includes(b[0])) throw new Error(`Sınav eskimiş: ${k.id} içinde "${b[0]}" yok`);
    return { s, k, tur: b?.[2], metin: b ? k.metin.replace(b[0], b[1]) : k.metin };
  });
  const metin = metinDenetle(bozuk);
  const dokumler = new Map();
  if (arg.has('--ses')) for (const s of SAHNELER) {
    const d = [];
    for (const m of MODELLER) try { d.push(await sesDokumu(s, m)); } catch (e) { console.error(`${s.id} / ${m}: ${e.message}`); }
    if (d.length >= SES_OYU) dokumler.set(s.id, d);
  }
  const say = {};
  bozuk.forEach((o, i) => {
    const kural = tanimsizAdlar(o.metin, kadro(o.s.dizi, KARAKTERLER)).length > 0;
    const m = (metin[i]?.guven ?? 0) >= GUVEN_ESIGI;
    // Yayına giremeyen kart: en az iki model birebir aynı duymadı
    const ses = dokumler.has(o.s.id) && dokumler.get(o.s.id).filter((d) => !sesFarki(o.s, o.k, o.metin, d).length).length < SES_OYU;
    const g = (say[o.tur ?? 'sağlam'] ??= { toplam: 0, dinlenen: 0, kural: 0, metin: 0, ses: 0, biri: 0 });
    g.toplam++; g.dinlenen += dokumler.has(o.s.id); g.kural += kural; g.metin += m; g.ses += ses; g.biri += kural || m || ses;
  });
  console.log('Sınav: kaç cümle işaretlendi? ("sağlam" satırında az olması iyidir)' + (arg.has('--ses') ? '' : ' Ses denetimi kapalı.'));
  console.table(say);
  process.exit(0);
}

let hata = false;
// Bir insan bu cümleleri dinleyip bugünkü metni doğruladı: --dinlendi id1,id2
if (arg.has('--dinlendi')) {
  const idler = (process.argv[process.argv.indexOf('--dinlendi') + 1] ?? '').split(',');
  const secili = idler.map((id) => KARTLAR.find((o) => o.k.id === id) ?? (() => { throw new Error(`Bilinmeyen kart: "${id}"`); })());
  for (const { s, k } of secili) yaz(s, k, { kulak: bugun });
}
if (arg.has('--metin')) {
  const secili = KARTLAR.filter(({ s, k }) => arg.has('--hepsi') || guncel(s, k)?.metin === undefined).map((o) => ({ ...o, metin: o.k.metin }));
  if (secili.length) metinDenetle(secili).forEach((m, i) => yaz(secili[i].s, secili[i].k, { metin: m }));
}
if (arg.has('--ses')) {
  for (const s of SAHNELER) {
    for (const m of MODELLER) {
      // Oylama sonuçlanmamış kart kaldıysa sıradaki modele sor
      const acik = s.kartlar.filter((k) => { const o = Object.values(guncel(s, k)?.ses ?? {}); const uyan = o.filter((f) => !f.length).length; return uyan < SES_OYU && o.length - uyan < SES_OYU; });
      if (!acik.length) break;
      try {
        const satirlar = await sesDokumu(s, m);
        for (const k of acik) yaz(s, k, { ses: { ...guncel(s, k)?.ses, [m]: sesFarki(s, k, k.metin, satirlar) } });
      } catch (e) { console.error(`${s.id} / ${m}: ${e.message}`); }
    }
    if (s.kartlar.some((k) => Object.keys(guncel(s, k)?.ses ?? {}).length < SES_OYU)) hata = true;
  }
}

const say = { gecti: 0, supheli: 0, eksik: 0 };
for (const { s, k } of KARTLAR) {
  const { durum, nedenler } = denetimDurumu(s, k, KARAKTERLER, denetimler[k.id]);
  say[durum]++;
  if (durum === 'supheli') console.log(`ŞÜPHELİ ${k.id}: ${k.metin}\n   ${nedenler.join('\n   ')}`);
}
console.log(`Geçti ${say.gecti} · Şüpheli ${say.supheli} · Denetimi eksik ${say.eksik}`);
if (hata) process.exit(1);
