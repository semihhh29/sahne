// Web: YouTube IFrame Player API, telefondaki oynatıcıyla aynı davranış.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useYerel } from '@/yerel';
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
  const { a } = useYerel();
  const kutu = useRef<HTMLDivElement>(null);
  const oyuncu = useRef<any>(null);
  const hazir = useRef<Promise<void> | null>(null);
  const guncel = useRef({ bas, son, hiz, onBitti, onDurum, onHata });
  useLayoutEffect(() => {
    guncel.current = { bas, son, hiz, onBitti, onDurum, onHata };
  });
  const yukseklik = (genislik * 9) / 16;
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
              start: Math.floor(guncel.current.bas), controls: 0, cc_load_policy: 0, modestbranding: 1,
              rel: 0, iv_load_policy: 3, playsinline: 1, disablekb: 1, fs: 0,
            },
            events: {
              onReady: () => resolve(),
              onError: (e: any) => {
                setHata(e.data);
                guncel.current.onHata?.(e.data);
              },
              onStateChange: (e: any) => {
                // YouTube'un kendi altyazısını kapat; bizim altyazımız var
                if (e.data === 1) {
                  e.target.unloadModule?.('captions');
                  e.target.unloadModule?.('cc');
                }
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
  }, [videoId]);

  // Yalnızca oynatSayaci artınca parçayı baştan oynat
  useEffect(() => {
    if (oynatSayaci === 0) return;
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
        if (!iptal && st !== 1 && st !== 3) {
          p.mute();
          p.playVideo();
          setSessiz(true);
        }
      }, 1200);
      let basladi = false; // eski konumdan gelen yanlış "bitti"yi önle
      id = setInterval(() => {
        const t = p.getCurrentTime();
        if (t >= b - 0.5 && t < s) basladi = true;
        if (basladi && t >= s) {
          p.pauseVideo();
          clearInterval(id);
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
    <div style={{ width: genislik, position: 'relative' }}>
      <div ref={kutu} style={{ width: genislik, height: yukseklik, background: '#000' }} />
      {hata !== null && !onHata && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: yukseklik - 32, padding: 8, background: 'rgba(0,0,0,.75)', color: '#fff', fontSize: 13 }}>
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
