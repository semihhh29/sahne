import assert from 'node:assert/strict';
import { mock, test } from 'node:test';

mock.module('@react-native-async-storage/async-storage', { defaultExport: { getItem: async () => null, setItem: async () => {}, removeItem: async () => {} } });

test('hata günlüğü: en yeni 50 kayıt tutulur, mesaj ve yığın kısaltılır', async () => {
  const { hataEkle } = await import('../src/hata-gunlugu.ts');
  let l: ReturnType<typeof hataEkle> = [];
  for (let i = 0; i < 60; i++) l = hataEkle(l, { zaman: i, mesaj: `h${i}`, kaynak: 'genel' });
  assert.equal(l.length, 50);
  assert.equal(l[0].mesaj, 'h10');
  assert.equal(l[49].mesaj, 'h59');
  const uzun = hataEkle([], { zaman: 0, mesaj: 'x'.repeat(900), yigin: Array.from({ length: 20 }, (_, i) => `satir ${i}`).join('\n'), kaynak: 'ekran' })[0];
  assert.equal(uzun.mesaj.length, 500);
  assert.equal(uzun.yigin!.split('\n').length, 8);
});
