import { useEffect, useRef, useState } from 'react';
import { paginaDe, TOTAL_PAGINAS } from '../dominio/club';
import { useClub } from '../aplicacion/useClub';
import { fotoPagina } from '../infraestructura/paginasLibro';
import { Boton, Hoja } from './atomos';
import { nombreMes, t } from './idioma';
import { crearGiro, Rodillo } from './moleculas';

const PAGINAS = Array.from({ length: TOTAL_PAGINAS }, (_, i) => i + 1);
const GIRO = 5000, PAUSA = 1900;
const menosMovimiento = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** El giro es la emoción: la página ya la decide el calendario, igual para todas. */
export function Tragaperras({ quieto }: { quieto: boolean }) {
  const { mes, girar } = useClub();
  const pagina = paginaDe(mes);
  const [fase, setFase] = useState<'espera' | 'gira' | 'premio'>('espera');
  // En reposo enseña cualquiera menos la que va a salir
  const [giro, setGiro] = useState(() => {
    const otras = PAGINAS.filter((n) => n !== pagina);
    return crearGiro([], otras, otras[Math.floor(Math.random() * otras.length)], 3, 0);
  });
  const maquina = useRef<HTMLDivElement>(null), relojes = useRef<number[]>([]);
  useEffect(() => () => relojes.current.forEach(clearTimeout), []);

  const tirar = () => {
    if (fase !== 'espera') return;
    if (quieto || menosMovimiento()) { girar(); return; }
    maquina.current?.scrollIntoView({ block: 'nearest' });
    setFase('gira');
    setGiro(crearGiro(giro.tira.slice(-3), PAGINAS, pagina, 32, GIRO));
    relojes.current = [window.setTimeout(() => setFase('premio'), GIRO + 100), window.setTimeout(girar, GIRO + PAUSA)];
  };

  return (
    <>
      <div ref={maquina} className={`maquina ${fase}`}>
        <p className="letrero" role="status">{fase === 'premio' ? t('¡Mandala {n}!', { n: pagina }) : t('Mandala de {mes}', { mes: nombreMes(mes) })}</p>
        <div className="linea" aria-hidden="true">
          <Hoja />
          <Rodillo giro={giro} pintar={(n) => <><img src={fotoPagina(n)} alt="" /><b>{n}</b></>} />
          <Hoja espejo />
        </div>
      </div>
      <Boton tipo="principal" className="grande" onClick={tirar} aria-disabled={fase !== 'espera'}>{t(fase === 'espera' ? 'Girar' : 'Girando…')}</Boton>
    </>
  );
}
