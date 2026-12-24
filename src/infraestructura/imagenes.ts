// Prepara las fotos: las endereza y las encoge para que ocupen poco.
async function reducir(f: File, medidas: (w: number, h: number) => { x: number; y: number; w: number; h: number; W: number; H: number }) {
  const url = URL.createObjectURL(f);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const m = medidas(img.naturalWidth, img.naturalHeight);
    const lienzo = document.createElement('canvas');
    lienzo.width = m.W; lienzo.height = m.H;
    const g = lienzo.getContext('2d')!;
    g.fillStyle = '#fff'; g.fillRect(0, 0, m.W, m.H);
    g.drawImage(img, m.x, m.y, m.w, m.h, 0, 0, m.W, m.H);
    return lienzo.toDataURL('image/jpeg', 0.82);
  } finally { URL.revokeObjectURL(url); }
}

/** Foto de un dibujo: entera, con el lado mayor a 1200 px. */
export const prepararFoto = (f: File) => reducir(f, (w, h) => {
  const k = Math.min(1, 1200 / Math.max(w, h));
  return { x: 0, y: 0, w, h, W: Math.round(w * k), H: Math.round(h * k) };
});

/** Foto de perfil: recorte cuadrado del centro. */
export const prepararCara = (f: File) => reducir(f, (w, h) => {
  const l = Math.min(w, h);
  return { x: (w - l) / 2, y: (h - l) / 2, w: l, h: l, W: 320, H: 320 };
});
