// Her dilde her arayüz anahtarının çevirisi var mı, yer tutucular korunmuş mu?
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { METIN } from '../src/arayuz-metin.ts';

const ceviri = JSON.parse(readFileSync(new URL('../src/arayuz-ceviri.json', import.meta.url), 'utf8'));
const anahtarlar = Object.keys(METIN) as (keyof typeof METIN)[];

for (const dil of ['ar', 'fa', 'ru', 'ary']) {
  test(`${dil}: bütün anahtarlar çevrilmiş`, () => {
    const eksik = anahtarlar.filter((k) => !ceviri.diller[dil]?.[k]);
    assert.deepEqual(eksik, []);
  });
  test(`${dil}: yer tutucular korunmuş`, () => {
    const bozuk = anahtarlar.filter((k) => {
      // Çoğul biçimli metinlerde aynı yer tutucu birden çok kez geçebilir: kümeleri karşılaştır
      const kume = (m: string) => [...new Set(m.match(/\{\w+\}/g) ?? [])].sort().join();
      const beklenen = kume(METIN[k].en);
      const olan = kume(String(ceviri.diller[dil]?.[k] ?? ''));
      return beklenen !== olan;
    });
    assert.deepEqual(bozuk, []);
  });
}

test('tr ve en metinlerinde yer tutucular aynı', () => {
  const kume = (m: string) => [...new Set(m.match(/\{\w+\}/g) ?? [])].sort().join();
  const bozuk = anahtarlar.filter((k) => kume(METIN[k].tr) !== kume(METIN[k].en));
  assert.deepEqual(bozuk, []);
});

const kartCeviri = JSON.parse(readFileSync(new URL('../src/ceviriler.json', import.meta.url), 'utf8')).kartlar;
const { SAHNELER } = await import('../src/sahneler.ts');
for (const dil of ['ar', 'fa', 'ru', 'tr', 'ary']) {
  test(`${dil}: her kartın 3 farklı şıkkı var`, () => {
    const bozuk = SAHNELER.flatMap((s) => s.kartlar).filter((k) => new Set(kartCeviri[k.id]?.[dil] ?? []).size !== 3).map((k) => k.id);
    assert.deepEqual(bozuk, []);
  });
}
