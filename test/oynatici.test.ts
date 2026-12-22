import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { ORIGIN, oynaticiHtml, oynaticiYuksekligi } from '../src/oynatici/oynaticiHtml.ts';

const oku = (yol: string) => readFileSync(new URL(yol, import.meta.url), 'utf8');

test('YouTube kuralı: oynatıcı hiçbir ekranda 200 pikselin altına inmez', () => {
  assert.equal(oynaticiYuksekligi(320), 200);
  assert.equal(oynaticiYuksekligi(400), 225);
});

test('YouTube kuralı: sayfa adresi uygulamanın paket kimliğidir', () => {
  const { expo } = JSON.parse(oku('../app.json'));
  assert.equal(ORIGIN, `https://${expo.ios.bundleIdentifier}`);
  assert.equal(ORIGIN, `https://${expo.android.package}`);
});

test('YouTube kuralı: oynatıcının üstüne katman, altyazı modülüne müdahale yok', () => {
  for (const yol of ['../src/oynatici/Oynatici.tsx', '../src/oynatici/Oynatici.web.tsx']) assert.doesNotMatch(oku(yol), /absolute|unloadModule/);
  assert.doesNotMatch(oynaticiHtml('x', 0, 'en'), /unloadModule|setOption|\.mute\(/);
});

test('oynatıcı sayfasının betiği geçerli JavaScript', () => {
  const betik = oynaticiHtml('abc', 12.5, 'en').match(/<script>([\s\S]*?)<\/script>/)![1];
  assert.doesNotThrow(() => new Function(betik));
});

test('parça bitince oynatıcıdan başlatılırsa aynı parça baştan oynar, "dur"dan sonra karışılmaz', () => {
  const betik = oynaticiHtml('abc', 10, 'en').match(/<script>([\s\S]*?)<\/script>/)![1];
  const cagri: string[] = [];
  let zaman = 0, olaylar: any;
  const p = {
    getCurrentTime: () => zaman, getPlayerState: () => 1, getPlaybackRate: () => 1, setPlaybackRate() {},
    seekTo: (t: number) => { cagri.push(`git:${t}`); zaman = t; }, playVideo: () => cagri.push('oynat'), pauseVideo: () => cagri.push('dur'),
  };
  const w: any = {};
  w.parent = w;
  const YT = { Player: function (_: string, o: any) { olaylar = o.events; return p; } };
  new Function('window', 'YT', 'setTimeout', 'clearTimeout', 'setInterval', 'requestAnimationFrame', 'cancelAnimationFrame', betik)(w, YT, () => 1, () => {}, () => 1, () => 1, () => {});
  w.onYouTubeIframeAPIReady();
  const durum = (d: number) => olaylar.onStateChange({ data: d });
  w.komut({ t: 'oynat', bas: 10, son: 12, hiz: 1 });
  durum(1);
  zaman = 12.01;
  durum(1);
  assert.equal(cagri.at(-1), 'dur');
  durum(1); // duraklatma işlenmeden gelen gecikmiş "oynuyor" yeniden başlatmaz
  assert.equal(cagri.at(-1), 'dur');
  durum(2);
  durum(1); // öğrenci oynatıcıya dokundu
  assert.deepEqual(cagri.slice(-2), ['git:10', 'oynat']);
  w.komut({ t: 'dur' });
  durum(2);
  durum(1);
  assert.equal(cagri.at(-1), 'dur');
});

test("telefonda WebView'ın kutusu sabit yükseklik alır (yoksa video görünmez)", () => {
  assert.match(oku('../src/oynatici/Oynatici.tsx'), /<View style=\{\{ height: yukseklik[^>]*>\s*<WebViewBilesen/);
});

test('oynatıcı dili öğrencinin dilidir: Türkçe telefonda YouTube altyazıyı kendisi açmasın', () => {
  assert.match(oynaticiHtml('abc', 0, 'ru'), /hl:"ru"/);
  assert.match(oynaticiHtml('abc', 0, 'ary'), /hl:"ar"/);
  assert.match(oku('../src/oynatici/Oynatici.web.tsx'), /hl: oynaticiDili\(dil\)/);
});

test('oturum sayfaları Android\'de de kayar (sayfalı listenin içindeki her ScrollView)', () => {
  const acilis = oku('../src/app/oturum.tsx').match(/<ScrollView[^>]*>/g)!;
  assert.ok(acilis.length >= 5);
  for (const e of acilis) assert.match(e, /nestedScrollEnabled/);
});
