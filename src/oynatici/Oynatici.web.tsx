// Web: YouTube IFrame Player API, telefondaki oynatıcıyla aynı davranış.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useYerel } from '@/yerel';
import { oynaticiDili, oynaticiYuksekligi } from './oynaticiHtml';
import { OynaticiProps } from './tip';

declare global {
  interface Window {
    YT?: any;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let apiYukleniyor: Promise<any> | null = null;
function ytApi(): Promise<any> {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (!apiYukleniyor) {
    apiYukleniyor = new Promise((resolve) => {
      window.onYouTubeIframeAPIReady = () => resolve(window.YT);
      const s = document.createElement('script');
      s.src = 'https://www.youtube.com/iframe_api';
      document.head.appendChild(s);
    });
  }
  return apiYukleniyor;
}

export default function Oynatici({ videoId, bas, son, oynatSayaci, hiz, genislik, onBitti, onDurum, onHata }: OynaticiProps) {
  const { a, dil } = useYerel();
  const kutu = useRef<HTMLDivElement>(null);
  const oyuncu = useRef<any>(null);
  const hazir = useRef<Promise<void> | null>(null);
  const guncel = useRef({ bas, son, hiz, onBitti, onDurum, onHata });
  useLayoutEffect(() => {
    guncel.current = { bas, son, hiz, onBitti, onDurum, onHata };
  });
  const yukseklik = oynaticiYuksekligi(genislik);
  const [sessiz, setSessiz] = useState(false);
  const [hata, setHata] = useState<number | null>(null);

  // Oynatıcıyı video değişince yeniden kur
  useEffect(() => {
    let iptal = false;
    const yer = kutu.current;
    const hedef = document.createElement('div');
    yer?.appendChild(hedef);
    hazir.current = ytApi().then(
      (YT) =>
        new Promise<void>((resolve) => {
          if (iptal) return;
          oyuncu.current = new YT.Player(hedef, {
            videoId,
            width: '100%',
            height: '100%',
            playerVars: {
              start: Math.floor(guncel.current.bas), controls: 0, hl: oynaticiDili(dil),
              rel: 0, iv_load_policy: 3, playsinline: 1, disablekb: 1, fs: 0,
            },
            events: {
              onReady: () => resolve(),
              onError: (e: any) => {
                setHata(e.data);
                guncel.current.onHata?.(e.data);
              },
              onStateChange: (e: any) => {
                guncel.current.onDurum?.(e.data);
              },
            },
          });
        })
    );
    return () => {
      iptal = true;
      oyuncu.current?.destroy?.();
      oyuncu.current = null;
      if (yer) yer.innerHTML = '';
    };
  }, [videoId, dil]);

  // Yalnızca oynatSayaci artınca parçayı baştan oynat
  useEffect(() => {
    if (oynatSayaci === 0) {
      hazir.current?.then(() => oyuncu.current?.pauseVideo?.());
      return;
    }
    let id: ReturnType<typeof setInterval> | undefined;
    let iptal = false;
    hazir.current?.then(() => {
      const p = oyuncu.current;
      if (!p || iptal) return;
      const { bas: b, son: s, hiz: h } = guncel.current;
      p.setPlaybackRate(h);
      p.seekTo(b, true);
      p.playVideo();
      // Tarayıcı sesli otomatik oynatmayı engellediyse sessiz başlat, "Sesi aç" düğmesi göster
      setTimeout(() => {
        const st = p.getPlayerState?.();
        if (!iptal && st !== 1 && st !== 2 && st !== 3) {
          p.mute();
          p.playVideo();
          setSessiz(true);
        }
      }, 1200);
      let basladi = false; // eski konumdan gelen yanlış "bitti"yi önle
      let bitti = false;
      let durdu = false;
      id = setInterval(() => {
        const t = p.getCurrentTime();
        // Bittikten sonra öğrenci oynatıcıdan başlatırsa aynı parça baştan oynar
        if (bitti) {
          const st = p.getPlayerState();
          if (st === 2) durdu = true;
          if (st === 1 && durdu) {
            bitti = durdu = basladi = false;
            p.seekTo(b, true);
          }
          return;
        }
        if (t >= b - 0.5 && t < s) basladi = true;
        if (basladi && t >= s) {
          p.pauseVideo();
          bitti = true;
          guncel.current.onBitti?.();
        }
      }, 100);
    });
    return () => {
      iptal = true;
      clearInterval(id);
    };
  }, [oynatSayaci, videoId]);

  useEffect(() => {
    hazir.current?.then(() => oyuncu.current?.setPlaybackRate(hiz));
  }, [hiz]);

  return (
    <div style={{ width: genislik }}>
      <div ref={kutu} style={{ width: genislik, height: yukseklik, background: '#000' }} />
      {hata !== null && !onHata && (
        <div style={{ padding: 8, background: '#000', color: '#fff', fontSize: 13 }}>
          {a('hataKodu', { k: hata })}
        </div>
      )}
      {sessiz && (
        <button
          onClick={() => {
            oyuncu.current?.unMute();
            setSessiz(false);
          }}
          style={{ width: '100%', padding: 10, border: 0, background: '#2B2118', color: '#fff', fontSize: 15, fontWeight: 700, cursor: 'pointer' }}
        >
          🔊 {a('sesiAc')}
        </button>
      )}
    </div>
  );
}
