export type OynaticiProps = {
  videoId: string;
  /** Oynatılacak parçanın başı ve sonu (saniye) */
  bas: number;
  son: number;
  /** Her artışta parça baştan oynar */
  oynatSayaci: number;
  hiz: number;
  genislik: number;
  /** Parçanın sonuna gelinip video durduğunda */
  /** sapmaMs: hedeflenen sondan kaç ms sonra durdu (yalnızca telefonda ölçülür) */
  onBitti?: (sapmaMs?: number) => void;
  /** YouTube oynatıcı durumu: -1 başlamadı, 0 bitti, 1 oynuyor, 2 duraklatıldı, 3 yükleniyor */
  onDurum?: (d: number) => void;
  /** YouTube hata kodu (2, 5, 100, 101, 150, 152, 153) */
  onHata?: (kod: number) => void;
  /** Video durmuşken örtüye dokunulunca (ör. parçayı yeniden oynat) */
  onDokun?: () => void;
};
