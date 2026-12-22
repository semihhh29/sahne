// Tekrarda karıştırma (interleaving): art arda aynı ek gelmesin.
// Sıra mümkün olduğunca korunur; yalnızca aynı ek üst üste gelince sonraki farklı öğe öne alınır.
export function karistir<T>(ogeler: T[], anahtar: (x: T) => string | undefined): T[] {
  const kalan = [...ogeler];
  const sonuc: T[] = [];
  while (kalan.length) {
    const son = sonuc.length ? anahtar(sonuc[sonuc.length - 1]) : undefined;
    const i = son === undefined ? 0 : kalan.findIndex((x) => anahtar(x) === undefined || anahtar(x) !== son);
    sonuc.push(kalan.splice(i < 0 ? 0 : i, 1)[0]);
  }
  return sonuc;
}
