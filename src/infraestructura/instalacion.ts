import { useEffect, useState } from 'react';

// Chrome avisa una sola vez, nada más cargar, de que la web se puede instalar.
// index.html guarda ese aviso en window.avisoInstalar para no perderlo.
interface AvisoInstalar extends Event { prompt(): Promise<unknown>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> }
declare global { interface Window { avisoInstalar?: AvisoInstalar | null } }

/** La web ya está abierta desde su icono, como una app. */
export const abiertaComoApp = () =>
  matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;
export const esApple = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

/** Instalar la web: con el diálogo del móvil si lo ofrece; si no, toca explicarlo. */
export function useInstalacion() {
  const [aviso, setAviso] = useState(() => window.avisoInstalar ?? null);
  const [instalada, setInstalada] = useState(false);
  useEffect(() => {
    const alAvisar = () => setAviso(window.avisoInstalar ?? null);
    const alInstalar = () => setInstalada(true);
    window.addEventListener('avisoinstalar', alAvisar);
    window.addEventListener('appinstalled', alInstalar);
    return () => { window.removeEventListener('avisoinstalar', alAvisar); window.removeEventListener('appinstalled', alInstalar); };
  }, []);
  /** Devuelve false si este navegador no tiene diálogo que enseñar. */
  const instalar = async (): Promise<boolean> => {
    if (!aviso) return false;
    window.avisoInstalar = null; // cada aviso solo sirve una vez
    setAviso(null);
    try {
      await aviso.prompt();
      if ((await aviso.userChoice).outcome === 'accepted') setInstalada(true);
      return true;
    } catch { return false; }
  };
  return { instalada, instalar };
}
