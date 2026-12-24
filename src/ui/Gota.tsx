import { useLayoutEffect, useRef } from 'react';

const quieto = () => document.documentElement.dataset.quieto === 'si' || matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Mancha que marca la sección. En reposo es siempre el mismo rectángulo redondeado; al cambiar
 * se estira como una gota de pintura, deja unas salpicaduras y se asienta en la nueva.
 */
export function Gota({ indice, total }: { indice: number; total: number }) {
  const ref = useRef<HTMLDivElement>(null), antes = useRef(indice);
  useLayoutEffect(() => {
    const de = antes.current, a = indice, el = ref.current;
    antes.current = indice;
    if (!el || de === a || de < 0 || a < 0 || !el.animate || quieto()) return;
    const w = 100 / total, x0 = de * w, x1 = a * w, der = a > de, ancho = Math.abs(x1 - x0);
    // Punta fina detrás y cabeza redonda delante, según hacia dónde va
    const punta = der ? '100% 34px 34px 100% / 50% 34px 34px 50%' : '34px 100% 100% 34px / 34px 50% 50% 34px';
    const caja = (izq: number, an: number, alto: number, radio: string) => ({ left: `${izq}%`, width: `${an}%`, top: `${(100 - alto) / 2}%`, height: `${alto}%`, borderRadius: radio });
    const vieja = el.getAnimations(); vieja.forEach((v) => v.cancel());
    const ms = 520 + ancho * 3;
    el.animate([
      { ...caja(x0, w, 100, '14px'), easing: 'ease-in' },
      { ...caja(der ? x0 : x0 - ancho * 0.45, w + ancho * 0.45, 78, punta), offset: 0.24 },
      { ...caja(der ? x0 + ancho * 0.45 : x1, w + ancho * 0.55, 62, punta), offset: 0.48, easing: 'ease-out' },
      { ...caja(x1 + w * (der ? 0.06 : 0.02), w * 0.92, 112, '26px'), offset: 0.72 },
      { ...caja(x1 - w * 0.03, w * 1.06, 93, '18px'), offset: 0.87 },
      caja(x1, w, 100, '14px')
    ], { duration: ms });
    el.parentElement!.querySelectorAll<HTMLElement>('.salpica').forEach((s, i) => {
      const x = x0 + w / 2 + (x1 - x0) * (0.12 + i * 0.27);
      s.style.left = `${x}%`;
      s.animate([
        { opacity: 0, transform: 'translate(-50%, -50%) scale(.2)' },
        { opacity: 1, transform: `translate(-50%, ${i % 2 ? -160 : 60}%) scale(1)`, offset: 0.35 },
        { opacity: 0, transform: `translate(-50%, ${i % 2 ? -60 : 190}%) scale(.3)` }
      ], { duration: 560, delay: ms * (0.22 + i * 0.12), easing: 'ease-out' });
    });
  }, [indice, total]);
  return (
    <>
      <div ref={ref} className={`gota ${indice < 0 ? 'seca' : ''}`} style={{ left: `${(Math.max(0, indice) * 100) / total}%`, width: `${100 / total}%` }} />
      <i className="salpica" /><i className="salpica" /><i className="salpica" />
    </>
  );
}
