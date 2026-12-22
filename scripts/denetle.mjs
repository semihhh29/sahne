// Replik denetçisi: kartları yayından önce denetler, sonucu src/denetimler.json dosyasına yazar.
//   npm run denetle                 → durum tablosu (hiçbir yere bağlanmaz)
//   npm run denetle -- --metin      → Codex cümleleri ipucusuz okur, yanlış duyulmuş olabilecekleri söyler
//   npm run denetle -- --ses        → Gemini her repliği YouTube bağlantısından dinler, bağımsız döküm çıkarır (.env: GEMINI_API_KEY)
//   npm run denetle -- --sinav      → bilerek bozulmuş cümlelerle yakalama oranını ölçer (dosyaya yazmaz)
// Yalnızca içeriği değişen ya da hiç denetlenmemiş kartlar gönderilir; hepsi için --hepsi.
// Dışarıya yalnızca dizi cümleleri ve video bağlantısı gider; öğrenci verisi gitmez.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { denetimDurumu, GUVEN_ESIGI, hizala, kadro, kartOzeti, tanimsizAdlar } from '../src/denetim.ts';
import { aralik, KARAKTERLER, SAHNELER } from '../src/sahneler.ts';

const DOSYA = new URL('../src/denetimler.json', import.meta.url);
const MODEL = process.env.GEMINI_MODEL || 'gemini-3.8-flash';
const arg = new Set(process.argv.slice(2));
const bugun = new Date().toISOString().slice(0, 10);
const kisi = (id) => KARAKTERLER.find((k) => k.id === id);
const KARTLAR = SAHNELER.flatMap((s) => s.kartlar.map((k) => ({ s, k })));

// Gerçek hataya benzeyen bozmalar. anlam: cümle tuhaflaşır; ek: cümle düzgün kalır, yalnızca ses ele verir.
const SINAV = {
  'yargi-1': ['müvekkilimi', "Mehmet Kerim'i", 'anlam'],
  'ks-sofra-3': ['faturayı', 'fırtınayı', 'anlam'], 'ks-mis-4': ['sofra', 'sonra', 'anlam'], 'ks-nihan-2': ['sergi', 'sevgi', 'anlam'],
  'yargi-2': ['peşine', 'eşine', 'anlam'], 'tbd-3': ['dua', 'Tuğba', 'anlam'],
  'ks-mis-1': ['almış, bir sınav daha vermiş', 'aldı, bir sınav daha verdi', 'ek'], 'ks-sofra-5': ['yaptıracak', 'yaptırmış', 'ek'],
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

/** Gemini yalnızca öğrencinin duyacağı aralığı dinler (±0,5 sn); zaman yanlışsa bu da fark olarak çıkar. Eldeki metin ona gösterilmez; döküm bağımsız kalsın. */
async function sesDokumu(s, k, anahtar) {
  const { bas, son } = aralik(s, k);
  if (s.kaynak.tur !== 'youtube') throw new Error(`${s.id}: yalnızca YouTube kaynağı destekleniyor`);
  const iste = () => fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
    method: 'POST',
    headers: { 'x-goog-api-key': anahtar, 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(180_000),
    body: JSON.stringify({
      contents: [{ parts: [
        { fileData: { fileUri: `https://www.youtube.com/watch?v=${s.kaynak.videoId}` }, mediaProcessing: 'STATIC',
          videoMetadata: { startOffset: `${Math.max(0, bas - 0.5).toFixed(1)}s`, endOffset: `${(son + 0.5).toFixed(1)}s` } },
        { text: 'Bu kesitte söylenen Türkçe konuşmayı duyduğun gibi, kelimesi kelimesine yaz. Ekleri (-mış, -dı, -acak gibi) tam duyduğun biçimde bırak; cümleyi düzeltme, tamamlama, özetleme. Ekrandaki yazıları kullanma. Duyamadığın yere [?] yaz. Yalnızca konuşmayı yaz.' },
      ] }],
    }),
  });
  // Ücretsiz katmanda dakika sınırı var: dolunca bekleyip yeniden dener
  let r = await iste();
  for (let i = 0; i < 4 && (r.status === 429 || r.status === 503); i++) { await new Promise((c) => setTimeout(c, 20_000 * (i + 1))); r = await iste(); }
  if (!r.ok) throw new Error(`Gemini HTTP ${r.status}: ${(await r.text()).slice(0, 300)}`);
  const y = await r.json();
  const metin = (y.candidates?.[0]?.content?.parts ?? []).filter((p) => !p.thought).map((p) => p.text ?? '').join(' ').trim();
  if (!metin) throw new Error(`Gemini boş döküm verdi (${y.candidates?.[0]?.finishReason ?? y.promptFeedback?.blockReason ?? 'neden belirtilmedi'})`);
  return metin;
}

const denetimler = JSON.parse(readFileSync(DOSYA, 'utf8'));
const guncel = (k) => (denetimler[k.id]?.ozet === kartOzeti(k) ? denetimler[k.id] : undefined);
const yaz = (k, alan) => {
  denetimler[k.id] = { ...(guncel(k) ?? { ozet: kartOzeti(k) }), ...alan, tarih: bugun };
  writeFileSync(DOSYA, JSON.stringify(denetimler, null, 2) + '\n');
};

function sesAnahtari() {
  const a = envOku('GEMINI_API_KEY');
  if (!a) { console.error('HATA: Gemini anahtarı yok. Eklemek için: bash scripts/gemini-anahtari.sh'); process.exit(1); }
  return a;
}

if (arg.has('--sinav')) {
  const bozuk = KARTLAR.map(({ s, k }) => {
    const b = SINAV[k.id];
    if (b && !k.metin.includes(b[0])) throw new Error(`Sınav eskimiş: ${k.id} içinde "${b[0]}" yok`);
    return { s, k, tur: b?.[2], metin: b ? k.metin.replace(b[0], b[1]) : k.metin };
  });
  const metin = metinDenetle(bozuk);
  const dokumler = new Map();
  if (arg.has('--ses')) for (const { s, k } of KARTLAR) dokumler.set(k.id, await sesDokumu(s, k, sesAnahtari()));
  const say = {};
  bozuk.forEach((o, i) => {
    const kural = tanimsizAdlar(o.metin, kadro(o.s.dizi, KARAKTERLER)).length > 0;
    const m = (metin[i]?.guven ?? 0) >= GUVEN_ESIGI;
    const ses = dokumler.has(o.k.id) && hizala(o.metin, dokumler.get(o.k.id)).farklar.length > 0;
    const g = (say[o.tur ?? 'sağlam'] ??= { toplam: 0, kural: 0, metin: 0, ses: 0, biri: 0 });
    g.toplam++; g.kural += kural; g.metin += m; g.ses += ses; g.biri += kural || m || ses;
  });
  console.log('Sınav: kaç cümle işaretlendi? ("sağlam" satırında az olması iyidir)' + (arg.has('--ses') ? '' : ' Ses denetimi kapalı.'));
  console.table(say);
  process.exit(0);
}

let hata = false;
if (arg.has('--metin')) {
  const secili = KARTLAR.filter(({ k }) => arg.has('--hepsi') || guncel(k)?.metin === undefined).map((o) => ({ ...o, metin: o.k.metin }));
  if (secili.length) metinDenetle(secili).forEach((m, i) => yaz(secili[i].k, { metin: m }));
}
if (arg.has('--ses')) {
  const anahtar = sesAnahtari();
  for (const { s, k } of KARTLAR) {
    if (!arg.has('--hepsi') && guncel(k)?.ses) continue;
    try { yaz(k, { ses: { model: MODEL, ...hizala(k.metin, await sesDokumu(s, k, anahtar)) } }); }
    catch (e) { hata = true; console.error(`${k.id}: ${e.message}`); }
  }
}

const say = { gecti: 0, supheli: 0, eksik: 0 };
for (const { s, k } of KARTLAR) {
  const { durum, nedenler } = denetimDurumu(k, s.dizi, KARAKTERLER, denetimler[k.id]);
  say[durum]++;
  if (durum === 'supheli') console.log(`ŞÜPHELİ ${k.id}: ${k.metin}\n   ${nedenler.join('\n   ')}`);
}
console.log(`Geçti ${say.gecti} · Şüpheli ${say.supheli} · Denetimi eksik ${say.eksik}`);
if (hata) process.exit(1);
