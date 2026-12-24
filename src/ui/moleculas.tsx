import { useEffect, useRef, useState, type ReactNode } from 'react';
import { nombreMes, personaDe, type Dibujo, type Reaccion } from '../dominio/club';
import { useClub } from '../aplicacion/useClub';
import { BotonConfirmar, Cara, Icono } from './atomos';

export const mayus = (t: string) => t.charAt(0).toLocaleUpperCase('es') + t.slice(1);

const REACCIONES: [Reaccion, string, string][] = [
  ['encanta', 'Me encanta', 'M12 20.5C5 15.5 3 12 3 8.6A4.6 4.6 0 0 1 12 6.8a4.6 4.6 0 0 1 9 1.8c0 3.4-2 6.9-9 11.9z'],
  ['bravo', 'Bravo', 'M12 3l2.7 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17.2l-5.6 3.1 1.2-6.3L3 9.6l6.3-.8z'],
  ['colores', 'Qué colores', 'M12 3c4 5 6.5 8 6.500 11.300a6.500 6.500 0 0 1-13 0C5.500 11 8 8 12 3z']
];

export function TarjetaDibujo({ d, conMes }: { d: Dibujo; conMes?: boolean }) {
  const { club, yo, reaccionar, quitar } = useClub();
  const p = personaDe(club, d.personaId);
  if (!p) return null;
  return (
    <article className="tarjeta">
      <h3 className="autora">
        {conMes ? `${mayus(nombreMes(d.mes))}, página ${d.pagina}` : <><Cara p={p} t={48} />{p.apodo}</>}
      </h3>
      <img className="dibujo" src={d.imagen} alt={`Dibujo de ${p.apodo}, página ${d.pagina}`} loading="lazy" />
      <div className="pie">
        {d.texto && <p className="comentario">{d.texto}</p>}
        <div className="fila">
          {REACCIONES.map(([r, texto, icono]) => {
            const n = d.reacciones[r].length, on = d.reacciones[r].includes(yo.id);
            return (
              <button key={r} type="button" className="reaccion" aria-pressed={on} onClick={() => reaccionar(d.id, r)}>
                <Icono d={icono} t={22} relleno={on ? 'currentColor' : 'none'} />{texto}{n > 0 && <span>{n}</span>}
              </button>
            );
          })}
        </div>
        {d.personaId === yo.id && <BotonConfirmar texto="Quitar mi dibujo" pregunta="¿Quitar este dibujo?" si="Sí, quitarlo" onSi={() => quitar(d.id)} />}
      </div>
    </article>
  );
}

export interface Giro<T> { tira: T[]; ms: number; clave: number }

/** Prepara la tira de un giro: empieza en lo que ya se ve y acaba en la ganadora, con una más debajo. */
export function crearGiro<T>(visibles: T[], candidatas: T[], ganadora: T, vueltas: number, ms: number): Giro<T> {
  const tira = visibles.slice(0, 3);
  while (tira.length < vueltas) {
    const x = candidatas[Math.floor(Math.random() * candidatas.length)];
    if (candidatas.length < 2 || x !== tira[tira.length - 1]) tira.push(x);
  }
  const otras = candidatas.filter((x) => x !== ganadora);
  const otra = () => otras[Math.floor(Math.random() * otras.length)] ?? ganadora;
  if (tira[tira.length - 1] === ganadora) tira[tira.length - 1] = otra(); // que no salga dos veces seguidas
  tira.push(ganadora, otra());
  return { tira, ms, clave: Date.now() };
}

/** Rodillo de tragaperras: una tira vertical que frena con la ganadora en el centro. El alto de cada cromo lo pone el CSS (--alto). */
export function Rodillo<T>({ giro, pintar }: { giro: Giro<T>; pintar: (x: T) => ReactNode }) {
  const [enMarcha, setEnMarcha] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    setEnMarcha(false);
    if (!giro.ms) return;
    const id = setTimeout(() => {
      ref.current?.getBoundingClientRect(); // fija la posición de salida antes de animar
      setEnMarcha(true);
    }, 40);
    return () => clearTimeout(id);
  }, [giro]);
  const ultima = giro.tira.length - 2;
  const pos = !giro.ms || enMarcha ? ultima : 1;
  return (
    <div className="rodillo">
      <div ref={ref} style={{ transform: `translateY(calc(var(--alto) * ${0.5 - pos}))`, transition: enMarcha ? `transform ${giro.ms}ms cubic-bezier(.13,.62,.16,1)` : 'none' }}>
        {giro.tira.map((x, i) => <div key={`${giro.clave}-${i}`} className="cromo">{pintar(x)}</div>)}
      </div>
    </div>
  );
}
