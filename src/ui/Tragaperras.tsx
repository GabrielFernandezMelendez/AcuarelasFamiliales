import { useEffect, useRef, useState } from 'react';
import { paginasLibres, type Persona } from '../dominio/club';
import { useClub } from '../aplicacion/useClub';
import { fotoPagina } from '../infraestructura/paginasLibro';
import { Boton, Cara } from './atomos';
import { crearGiro, Rodillo } from './moleculas';

const azar = <T,>(l: T[]) => l[Math.floor(Math.random() * l.length)];
const menosMovimiento = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Dos rodillos: la página del mes y quién la enseña. Primero para uno y después el otro. */
export function Tragaperras({ quieto }: { quieto: boolean }) {
  const { club, sortear } = useClub();
  const paginas = paginasLibres(club), personas = club.personas;
  const [girando, setGirando] = useState(false);
  const [rp, setRp] = useState(() => crearGiro<number>([], paginas, azar(paginas), 3, 0));
  const [rq, setRq] = useState(() => crearGiro<Persona>([], personas, azar(personas), 3, 0));
  const reloj = useRef<number>(undefined);
  useEffect(() => () => clearTimeout(reloj.current), []);

  const girar = () => {
    if (girando) return;
    const pagina = azar(paginas), persona = azar(personas);
    if (quieto || menosMovimiento()) { sortear(pagina, persona.id); return; }
    setGirando(true);
    setRp(crearGiro(rp.tira.slice(-3), paginas, pagina, 30, 4200));
    setRq(crearGiro(rq.tira.slice(-3), personas, persona, 34, 6000));
    reloj.current = window.setTimeout(() => sortear(pagina, persona.id), 7200);
  };

  return (
    <>
      <div className="maquina" aria-hidden="true">
        <div className="luces">{Array.from({ length: 9 }, (_, i) => <i key={i} className={girando ? 'on' : ''} style={{ animationDelay: `${(i % 3) * 0.18}s` }} />)}</div>
        <div className="ventanas">
          <div>
            <div className="rotulo">Página</div>
            <Rodillo giro={rp} alto={170} pintar={(n) => <><img src={fotoPagina(n)} alt="" /><b>{n}</b></>} />
          </div>
          <div>
            <div className="rotulo">Le toca a</div>
            <Rodillo giro={rq} alto={170} pintar={(p) => <span className="ficha"><Cara p={p} t={84} /><em>{p.apodo}</em></span>} />
          </div>
        </div>
        <div className={`palanca ${girando ? 'baja' : ''}`}><i /></div>
      </div>
      <Boton tipo="principal" className="grande" onClick={girar} aria-disabled={girando}>{girando ? 'Girando…' : 'Tirar de la palanca'}</Boton>
      <p className="oculto" role="status">{girando ? 'Los rodillos están girando.' : ''}</p>
    </>
  );
}
