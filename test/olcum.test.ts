import assert from 'node:assert/strict';
import { test } from 'node:test';
import { anlasilanKartlar, oturumGecisi, oturumSonucu, toplamAnlasilan } from '../src/olcum.ts';

test('ölçüm: sonuç ekranı yalnız cümle kartlarını sayar (sınav sorusu ve Ek dinle hariç)', () => {
  // Gözlenen hata: sınav sorusu doğru, cümleler "emin değilim" → sonuç "8'de 1", Ben sekmesi "0" diyordu
  const sayfalar = [{ tur: 'izle' }, { tur: 'kart', ekDinle: true }, ...Array.from({ length: 6 }, () => ({ tur: 'kart', ekDinle: false })), { tur: 'tys' }, { tur: 'sonuc' }];
  const cevaplar: Record<number, { dogru: boolean | null }> = { 1: { dogru: null }, 8: { dogru: true } };
  for (let i = 2; i < 8; i++) cevaplar[i] = { dogru: null };
  assert.deepEqual(oturumSonucu(sayfalar, cevaplar), { dogru: 0, toplam: 6, planlanan: 7 });
  cevaplar[3] = { dogru: true };
  cevaplar[1] = { dogru: true };
  assert.deepEqual(oturumSonucu(sayfalar, cevaplar), { dogru: 1, toplam: 6, planlanan: 7 });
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

test('yalnız Ek dinle veya sınav varsa cümle yok, yalnız cevaplanan kartlar planlanır', () => {
  const ek = { tur: 'kart', ekDinle: true };
  const cevap = { 0: { dogru: true }, 1: { dogru: false } };
  assert.deepEqual(oturumSonucu([ek, ek, ek], cevap), { dogru: 0, toplam: 0, planlanan: 2 });
  assert.deepEqual(oturumSonucu([{ tur: 'tys' }], cevap), { dogru: 0, toplam: 0, planlanan: 0 });
});

test('arka plandan dönüp bitiren, geri gitse de bırakmış sayılmaz', () => {
  assert.equal(oturumGecisi('acik', 'arkada'), 'arkada');
  assert.equal(oturumGecisi('arkada', 'birakti'), undefined);
  assert.equal(oturumGecisi('arkada', 'acik'), 'acik');
  assert.equal(oturumGecisi('acik', 'bitti'), 'bitti');
  for (const hedef of ['acik', 'arkada', 'erken', 'birakti', 'bitti'] as const)
    assert.equal(oturumGecisi('bitti', hedef), undefined);
});

test('erken çıkış ve geri hareketi tek kayıt üretir', () => {
  assert.equal(oturumGecisi('acik', 'erken'), 'erken');
  assert.equal(oturumGecisi('erken', 'birakti'), undefined);
  assert.equal(oturumGecisi('acik', 'birakti'), 'birakti');
  assert.equal(oturumGecisi('birakti', 'birakti'), undefined);
});
