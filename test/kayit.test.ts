// Kayıt şeması göçü: eski (v2) ilerleme kaydı yeni alanlarla açılmalı, eski veri kaybolmamalı.
import assert from 'node:assert/strict';
import { test, mock } from 'node:test';

// Bellekte sahte depo: parçalı günlüğün hangi anahtarlara yazdığını görmek için
const depo = new Map<string, string>();
mock.module('@react-native-async-storage/async-storage', {
  defaultExport: {
    getItem: async (k: string) => depo.get(k) ?? null,
    setItem: async (k: string, v: string) => void depo.set(k, v),
    removeItem: async (k: string) => void depo.delete(k),
    multiSet: async (l: [string, string][]) => l.forEach(([k, v]) => depo.set(k, v)),
    multiGet: async (l: string[]) => l.map((k) => [k, depo.get(k) ?? null]),
    multiRemove: async (l: string[]) => l.forEach((k) => depo.delete(k)),
    getAllKeys: async () => [...depo.keys()],
  },
});
const { bosIlerleme, haftaBasi, ilerlemeGoc, yetkinlik, ekSayilari, parcala, olayEkle, yukle, PARCA_BOYUTU } = await import('../src/kayit.ts');
type Olay = import('../src/kayit.ts').Olay;

test('v2 kaydı göç edince eski alanlar korunur, yeni alanlar boş başlar', () => {
  const eski = { biten: ['ks-mis'], kutular: { 'ks-mis-1': { kutu: 2, sonra: 5 } }, karakterler: { kemal: ['ks-mis-1'] }, haftalikHedef: 1 };
  const yeni = ilerlemeGoc(eski);
  assert.deepEqual(yeni.biten, ['ks-mis']);
  assert.equal(yeni.haftalikHedef, 1);
  assert.deepEqual(yeni.kutular, eski.kutular);
  assert.deepEqual(yeni.takip, []);
  assert.deepEqual(yeni.izlenen, []);
  assert.deepEqual(yeni.favoriler, []);
  assert.deepEqual(yeni.kendiKelimeleri, []);
  assert.deepEqual(yeni.istekler, []);
});

test('kayıt yoksa boş ilerleme döner', () => {
  assert.deepEqual(ilerlemeGoc(null), bosIlerleme());
});

test('hafta başı pazartesi 00:00', () => {
  const d = new Date(haftaBasi(new Date(2026, 11, 24, 15, 30))); // Perşembe
  assert.equal(d.getDay(), 1);
  assert.equal(d.getDate(), 21);
  assert.equal(d.getHours(), 0);
});

const o = (ek: Partial<Olay>): Olay => ({ id: Math.random().toString(), ogrenciId: 'x', zaman: 1, tip: 'cevap', ...ek } as Olay);

test('v3 → v4: Leitner kutuları FSRS kaydına taşınır, tarih korunur, kutular saklanır', () => {
  const eski = { kutular: { a: { kutu: 4, sonra: 1000 }, b: { kutu: 2, sonra: 2000 }, c: { kutu: 1, sonra: 3000 } } };
  const yeni = ilerlemeGoc(eski);
  assert.deepEqual(yeni.kutular, eski.kutular);
  assert.equal(yeni.hafiza.a.due, 1000);
  assert.equal(yeni.hafiza.b.due, 2000);
  assert.equal(Object.keys(yeni.hafiza).length, 3);
  // Zaten v4 olan kayıt yeniden göç ettirilmez
  assert.equal(ilerlemeGoc({ ...yeni, kutular: { a: { kutu: 1, sonra: 9 } } }).hafiza.a.due, 1000);
});

test('yetkinlik: altyazısız doğrular tekil sayılır, FSRS aşamaları gruplanır, kendi kelimeleri ayrı', () => {
  const { hafiza } = ilerlemeGoc({ kutular: { a: { kutu: 4, sonra: 0 }, b: { kutu: 2, sonra: 0 }, c: { kutu: 0, sonra: 0 }, 'kelime:x': { kutu: 4, sonra: 0 } } });
  const sonuc = yetkinlik(
    [o({ kartId: 'a', dogru: true }), o({ kartId: 'a', dogru: true }), o({ kartId: 'b', dogru: true, altyaziAcikti: true }), o({ kartId: 'c', dogru: false })],
    hafiza,
  );
  assert.deepEqual(sonuc, { altyazisiz: 1, yeni: 1, ogreniliyor: 1, oturdu: 1 });
});

test('ek sayıları yalnızca ek kanıtından (anlam kartı sayılmaz)', () => {
  const s = ekSayilari([
    o({ ek: '-mIş', kanit: 'ek', dogru: true }), o({ ek: '-mIş', kanit: 'ek_dinle', tip: 'ek_cevap', dogru: false }),
    o({ ek: '-mIş', kanit: 'anlam', dogru: true }), o({ ek: '-mIş', dogru: true }),
  ]);
  assert.deepEqual(s, [{ ek: '-mIş', deneme: 2, dogru: 1 }]);
});

test('parçalama: sabit boyutlu parçalar, boş liste tek boş parça', () => {
  assert.deepEqual(parcala([1, 2, 3, 4, 5], 2), [[1, 2], [3, 4], [5]]);
  assert.deepEqual(parcala([], 2), [[]]);
});

test('eski tek dizi günlüğü parçalara taşınır; yeni olay yalnızca son parçayı yazar', async () => {
  depo.clear();
  const eski = Array.from({ length: PARCA_BOYUTU + 5 }, (_, i) => o({ id: `e${i}` }));
  depo.set('sahne-olaylar-v2', JSON.stringify(eski));
  const { olaylar } = await yukle();
  assert.equal(olaylar.length, PARCA_BOYUTU + 5);
  assert.equal(depo.has('sahne-olaylar-v2'), false);
  assert.equal(JSON.parse(depo.get('sahne-olaylar-v3-1')!).length, 5);
  olayEkle(o({ id: 'yeni' }));
  await new Promise((r) => setTimeout(r, 10));
  assert.equal(JSON.parse(depo.get('sahne-olaylar-v3-1')!).length, 6);
  assert.equal(JSON.parse(depo.get('sahne-olaylar-v3-0')!).length, PARCA_BOYUTU);
  const tekrar = await yukle();
  assert.equal(tekrar.olaylar.at(-1)!.id, 'yeni');
});
