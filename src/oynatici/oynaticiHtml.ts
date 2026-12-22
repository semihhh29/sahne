// Telefondaki WebView'ın içinde çalışan oynatıcı sayfası (YouTube IFrame Player API).
// Cümle sonu kontrolü sayfanın içinde yapılır; köprü gecikmesi durmayı geciktirmez.

/** WebView'ın sayfa adresi (Referer). YouTube mobil uygulamadan https://<paket kimliği> ister; app.json'daki app.sahne ile aynı kalmalı. */
export const ORIGIN = 'https://app.sahne';

/** YouTube kuralı: oynatıcı en az 200x200. Dar ekranda yükseklik 200'de kalır, video kırpılmaz. */
export const oynaticiYuksekligi = (genislik: number) => Math.max(200, (genislik * 9) / 16);

/**
 * Oynatıcı dili (YouTube'un `hl` ayarı): öğrencinin dili. Verilmezse telefonun dili geçerli olur ve
 * Türkçe telefonda YouTube Türkçe altyazıyı kendisi açıp cevabı gösterir (cihaz testi, 0.5).
 */
export const oynaticiDili = (dil: string) => (dil === 'ary' ? 'ar' : dil);

export type OynaticiKomut =
  | { t: 'oynat'; bas: number; son: number; hiz: number }
  | { t: 'hiz'; d: number }
  | { t: 'dur' }
  | { t: 'ses' };

export type OynaticiOlay =
  | { t: 'hazir' }
  | { t: 'durum'; d: number }
  /** d: durduğu an, s: hedeflenen son (saniye) */
  | { t: 'bitti'; d: number; s: number }
  | { t: 'hata'; d: number }
  | { t: 'hiz'; d: number }
  | { t: 'log'; d: string };

export function oynaticiHtml(videoId: string, baslangic: number, dil: string): string {
  return `<!DOCTYPE html><html><head>
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<style>html,body{margin:0;height:100%;background:#000;overflow:hidden}#p{position:absolute;top:0;left:0;width:100%;height:100%}</style>
</head><body><div id="p"></div><script>
var p=null, bas=0, son=null, basladi=false, zam=null, kare=null, seekDeneme=0, nobet=null, bitenSon=null, durdu=false;
function gonder(o){var s=JSON.stringify(o);if(window.ReactNativeWebView){window.ReactNativeWebView.postMessage(s);}else if(window.parent!==window){window.parent.postMessage(s,'*');}}
window.onerror=function(m){gonder({t:'log',d:String(m)});};
// Cümle sonu: kalan gerçek süre (son-t)/hız. Uzaktayken seyrek bakılır, son 0,6 sn'de her karede.
function temizle(){if(zam){clearTimeout(zam);zam=null;}if(kare){cancelAnimationFrame(kare);kare=null;}}
// Yeni yüklenen videoda ilk oynatma bazen yükleniyor durumunda takılıyor: 8 sn'de oynamıyorsa yeniden dene (en çok 3 kez)
var takilma=null;
// Duraklatılmışsa (2) dokunulmaz: öğrenci kendisi durdurmuş olabilir.
// (basladi'ya bakılmaz: getCurrentTime yüklenirken bile hedef konumu döndürür)
var takilmaDeneme=0;
function takildiMi(){takilma=null;if(son!==null&&p.getPlayerState&&p.getPlayerState()!==1&&p.getPlayerState()!==2&&takilmaDeneme<3){takilmaDeneme++;gonder({t:'log',d:'takildi, yeniden deneniyor '+takilmaDeneme});p.seekTo(bas,true);p.playVideo();takilma=setTimeout(takildiMi,8000);}}
function planla(ms){temizle();zam=setTimeout(kontrol,ms);}
// Parça bittikten sonra öğrenci oynatıcıdan başlatırsa aynı parça baştan oynar (sonraki replikler açığa çıkmaz)
function bitir(t){var s=son;son=null;bitenSon=s;durdu=false;temizle();clearTimeout(takilma);p.pauseVideo();gonder({t:'bitti',d:t,s:s});}
function kontrol(){
  zam=null;kare=null;
  if(!p||!p.getCurrentTime||son===null)return;
  var t=p.getCurrentTime();
  if(!basladi){
    if(t>=bas-0.3&&t<son){basladi=true;}
    else{if(p.getPlayerState&&p.getPlayerState()===1&&seekDeneme<2){seekDeneme++;p.seekTo(bas,true);}planla(150);return;}
  }
  var r=(p.getPlaybackRate&&p.getPlaybackRate())||1;
  var kalan=(son-t)/r;
  if(t>=son){bitir(t);return;}
  if(kalan>0.6){planla(Math.min(500,(kalan-0.5)*1000));}
  else{kare=requestAnimationFrame(kontrol);}
}
window.onYouTubeIframeAPIReady=function(){
  p=new YT.Player('p',{videoId:${JSON.stringify(videoId)},width:'100%',height:'100%',
    playerVars:{start:${Math.max(0, Math.floor(baslangic))},playsinline:1,controls:0,hl:${JSON.stringify(oynaticiDili(dil))},iv_load_policy:3,rel:0,disablekb:1,fs:0,origin:${JSON.stringify(ORIGIN)}},
    events:{
      onReady:function(){gonder({t:'hazir'});},
      onStateChange:function(e){if(e.data===1){if(son!==null)kontrol();else if(bitenSon!==null&&durdu)basla(bas,bitenSon);}else if(e.data===2||e.data===3){temizle();if(e.data===2)durdu=true;}gonder({t:'durum',d:e.data});},
      onError:function(e){gonder({t:'hata',d:e.data});},
      onPlaybackRateChange:function(e){gonder({t:'hiz',d:e.data});}
    }});
};
function basla(b,s){temizle();bas=b;son=s;bitenSon=null;basladi=false;seekDeneme=0;p.seekTo(b,true);p.playVideo();planla(150);clearTimeout(takilma);takilmaDeneme=0;takilma=setTimeout(takildiMi,8000);}
window.komut=function(k){
  if(!p||!p.seekTo){gonder({t:'log',d:'hazir degil: '+k.t});return;}
  if(k.t==='oynat'){p.setPlaybackRate(k.hiz);basla(k.bas,k.son);}
  else if(k.t==='hiz'){p.setPlaybackRate(k.d);}
  else if(k.t==='dur'){son=null;bitenSon=null;temizle();clearTimeout(takilma);p.pauseVideo();}
  else if(k.t==='ses'){p.unMute();}
};
// Yedek nöbet: zamanlayıcı WebView'da kısılırsa diye saniyede bir yoklar
nobet=setInterval(function(){if(son!==null&&!zam&&!kare)kontrol();},1000);
</script><script src="https://www.youtube.com/iframe_api"></script></body></html>`;
}
