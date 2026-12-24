import { useEffect, useRef, useState } from 'react';
import { nombreMes, paginasLibres, type Persona } from '../dominio/club';
import { useClub } from '../aplicacion/useClub';
import { fotoPagina } from '../infraestructura/paginasLibro';
import { Boton, Cara, Hoja } from './atomos';
import { crearGiro, Rodillo } from './moleculas';

const azar = <T,>(l: T[]) => l[Math.floor(Math.random() * l.length)];
const menosMovimiento = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

type Fase = 'espera' | 'pagina' | 'pagina-lista' | 'persona' | 'persona-lista';
const GIRO_PAGINA = 4400, GIRO_PERSONA = 3800, PAUSA = 1700;

/** Un rodillo grande con hojas que señalan el centro: primero sale la página y después a quién le toca. */
export function Tragaperras({ quieto }: { quieto: boolean }) {
  const { club, mes, sortear } = useClub();
  const paginas = paginasLibres(club), personas = club.personas;
  const [fase, setFase] = useState<Fase>('espera');
  const [rp, setRp] = useState(() => crearGiro<number>([], paginas, azar(paginas), 3, 0));
  const [rq, setRq] = useState(() => crearGiro<Persona>([], personas, azar(personas), 3, 0));
  const [sale, setSale] = useState<{ pagina: number; persona: Persona }>();
  const maquina = useRef<HTMLDivElement>(null);
  const relojes = useRef<number[]>([]);
  useEffect(() => () => relojes.current.forEach(clearTimeout), []);

  const girar = () => {
    if (fase !== 'espera') return;
    const pagina = azar(paginas), persona = azar(personas);
    if (quieto || menosMovimiento()) { sortear(pagina, persona.id); return; }
    maquina.current?.scrollIntoView({ block: 'nearest' });
    let t = 0;
    const luego = (ms: number, f: () => void) => { t += ms; relojes.current.push(window.setTimeout(f, t)); };
    setSale({ pagina, persona });
    setFase('pagina');
    setRp(crearGiro(rp.tira.slice(-3), paginas, pagina, 30, GIRO_PAGINA));
    luego(GIRO_PAGINA + 100, () => setFase('pagina-lista'));
    luego(PAUSA, () => { setFase('persona'); setRq(crearGiro([], personas, persona, 24, GIRO_PERSONA)); });
    luego(GIRO_PERSONA + 100, () => setFase('persona-lista'));
    luego(PAUSA, () => sortear(pagina, persona.id));
  };

  const dePersonas = fase.startsWith('persona');
  const parado = fase.endsWith('lista');
  const letrero = fase === 'pagina-lista' ? `¡Página ${sale?.pagina}!` : fase === 'persona-lista' ? `¡${sale?.persona.apodo}!` : dePersonas ? '¿A quién le toca?' : `Página de ${nombreMes(mes)}`;

  return (
    <>
      <div ref={maquina} className={`maquina ${fase !== 'espera' && !parado ? 'gira' : ''} ${parado ? 'premio' : ''}`}>
        <div className="franjas" aria-hidden="true"><i /><i /><i /><i /><i /></div>
        <p className="letrero" role="status">{letrero}</p>
        <div className="linea" aria-hidden="true">
          <Hoja />
          {dePersonas
            ? <Rodillo key="personas" giro={rq} pintar={(p) => <span className="ficha"><Cara p={p} t={92} /><em>{p.apodo}</em></span>} />
            : <Rodillo key="paginas" giro={rp} pintar={(n) => <><img src={fotoPagina(n)} alt="" /><b>{n}</b></>} />}
          <Hoja espejo />
        </div>
      </div>
      <Boton tipo="principal" className="grande" onClick={girar} aria-disabled={fase !== 'espera'}>{fase === 'espera' ? 'Girar' : 'Girando…'}</Boton>
    </>
  );
}
