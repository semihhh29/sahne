// Sağdan sola metinde yön işaretleri: Android'de Türkçe ekle başlayan açıklama ters diziliyordu
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sagdanSolaMetin } from '../src/yon.ts';

const sade = (m: string) => m.replace(/[\u200F\u2066\u2069]/g, '');

test('her satır sağdan sola başlar, ekler kendi içinde soldan sağa kalır, metin değişmez', () => {
  const m = '-mAlI = «باید». با -(y)DI: anlamalıydım\nدوم';
  const s = sagdanSolaMetin(m);
  assert.ok(s.split('\n').every((p) => p.startsWith('\u200F')));
  assert.ok(s.includes('\u2066-mAlI\u2069') && s.includes('\u2066-(y)DI\u2069'));
  assert.equal(sade(s), m);
});
