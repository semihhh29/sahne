import assert from 'node:assert/strict';
import { test } from 'node:test';
import { anlasilanKartlar, oturumSonucu, toplamAnlasilan } from '../src/olcum.ts';

test('ölçüm: sonuç ekranı yalnız cümle kartlarını sayar (sınav sorusu ve Ek dinle hariç)', () => {
  // Gözlenen hata: sınav sorusu doğru, cümleler "emin değilim" → sonuç "8'de 1", Ben sekmesi "0" diyordu
  const sayfalar = [{ tur: 'izle' }, { tur: 'kart', ekDinle: true }, ...Array.from({ length: 6 }, () => ({ tur: 'kart', ekDinle: false })), { tur: 'tys' }, { tur: 'sonuc' }];
  const cevaplar: Record<number, { dogru: boolean | null }> = { 1: { dogru: null }, 8: { dogru: true } };
  for (let i = 2; i < 8; i++) cevaplar[i] = { dogru: null };
  assert.deepEqual(oturumSonucu(sayfalar, cevaplar), { dogru: 0, toplam: 6, kacan: 7 });
  cevaplar[3] = { dogru: true };
  cevaplar[1] = { dogru: true };
  assert.deepEqual(oturumSonucu(sayfalar, cevaplar), { dogru: 1, toplam: 6, kacan: 5 });
});

test('ölçüm: Ben sekmesi ve olay kaydı aynı tanım, kart başına bir kez', () => {
  assert.equal(toplamAnlasilan({ ceylin: ['a', 'b'], ilgaz: ['b'] }), 2);
  const olaylar = [
    { tip: 'cevap', dogru: true, kartId: 'a', kanit: 'anlam' },
    { tip: 'cevap', dogru: true, kartId: 'a', kanit: 'anlam' },
    { tip: 'cevap', dogru: true, kartId: 'e', kanit: 'ek_dinle' },
    { tip: 'ek_cevap', dogru: true, kartId: 'f' },
    { tip: 'tys_cevap', dogru: true, kartId: 'g' },
    { tip: 'cevap', dogru: false, kartId: 'h', kanit: 'anlam' },
    { tip: 'cevap', dogru: true, kartId: 'b', kanit: 'ek' },
  ];
  assert.deepEqual([...anlasilanKartlar(olaylar)].sort(), ['a', 'b']);
});
