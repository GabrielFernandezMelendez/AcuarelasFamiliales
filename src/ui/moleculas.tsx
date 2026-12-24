import { useEffect, useRef, useState, type ReactNode } from 'react';
import { personaDe, primerEmoji, recuento, type Dibujo } from '../dominio/club';
import { useClub } from '../aplicacion/useClub';
import { BotonConfirmar, Cara, Icono } from './atomos';
import { mayus, nombreMes, t, type Texto } from './idioma';

const EMOJIS: [string, Texto][] = [
  ['❤️', 'Corazón'], ['😍', 'Enamorada'], ['👏', 'Aplauso'], ['🌈', 'Arcoíris'], ['🎨', 'Paleta de pintura'], ['😂', 'Risa'],
  ['😮', 'Sorpresa'], ['🥰', 'Cariño'], ['💪', 'Fuerza'], ['👍', 'Me gusta'], ['🌟', 'Estrella'], ['😘', 'Beso']
];
const CARITA = 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8.5 14.5c1.8 2.2 5.2 2.2 7 0M9 9.5v.5M15 9.5v.5';

/** Reacciones con los emojis del móvil: doce a mano y, si quieren otro, el teclado. */
function Reacciones({ d }: { d: Dibujo }) {
  const { yo, reaccionar } = useClub();
  const [abierto, setAbierto] = useState(false), [error, setError] = useState(false);
  const mio = d.reacciones[yo.id];
  const elegir = (e: string) => { reaccionar(d.id, e); setAbierto(false); setError(false); };
  return (
    <>
      <div className="fila">
        {recuento(d).map(([e, n]) => (
          <button key={e} type="button" className="reaccion" aria-pressed={mio === e} aria-label={t(n === 1 ? '{e}, {n} persona' : '{e}, {n} personas', { e, n })} onClick={() => elegir(e)}><span className="emoji">{e}</span>{n}</button>
        ))}
        <button type="button" className="reaccion" aria-expanded={abierto} onClick={() => setAbierto(!abierto)}><Icono d={CARITA} />{t(mio ? 'Cambiar' : 'Reaccionar')}</button>
      </div>
      {abierto && (
        <div className="emojis" role="group" aria-label={t('Elige un emoji')}>
          <div className="rejilla">
            {EMOJIS.map(([e, nombre]) => <button key={e} type="button" className="emoji" aria-label={t(nombre)} aria-pressed={mio === e} onClick={() => elegir(e)}>{e}</button>)}
          </div>
          <label htmlFor={`emoji-${d.id}`}>{t('O pon otro con tu teclado')}</label>
          <input id={`emoji-${d.id}`} className="campo" type="text" autoComplete="off" value="" onChange={(ev) => {
            const e = primerEmoji(ev.target.value);
            if (e) elegir(e); else setError(true);
          }} />
          {error && <p role="alert" className="error">{t('Eso no es un emoji. Búscalo con la tecla de la carita.')}</p>}
        </div>
      )}
    </>
  );
}

/** Conversación debajo de cada dibujo. */
function Comentarios({ d }: { d: Dibujo }) {
  const { club, yo, comentar, quitarComentario } = useClub();
  const [texto, setTexto] = useState('');
  const lista = d.comentarios ?? [];
  return (
    <section className="columna comentarios" aria-label={t('Comentarios')}>
      {lista.map((m) => {
        const p = personaDe(club, m.personaId);
        return p && (
          <div key={m.id} className="mensaje">
            <Cara p={p} t={40} />
            <div>
              <strong>{p.apodo}</strong>
              <p>{m.texto}</p>
              {m.personaId === yo.id && <BotonConfirmar tipo="texto" texto={t('Quitar')} pregunta={t('¿Quitar este comentario?')} si={t('Sí, quitarlo')} onSi={() => quitarComentario(d.id, m.id)} />}
            </div>
          </div>
        );
      })}
      <form className="columna" onSubmit={(e) => { e.preventDefault(); if (texto.trim()) { comentar(d.id, texto); setTexto(''); } }}>
        <label htmlFor={`comentar-${d.id}`}>{t('Escribe un comentario')}</label>
        <textarea id={`comentar-${d.id}`} className="campo" rows={1} maxLength={300} value={texto} onChange={(e) => setTexto(e.target.value)} />
        {texto.trim() && <button type="submit" className="boton principal">{t('Enviar comentario')}</button>}
      </form>
    </section>
  );
}

export function TarjetaDibujo({ d, conMes }: { d: Dibujo; conMes?: boolean }) {
  const { club, yo, quitar } = useClub();
  const p = personaDe(club, d.personaId);
  if (!p) return null;
  return (
    <article className="tarjeta">
      <h3 className="autora">
        {conMes ? t('{mes}, mandala {n}', { mes: mayus(nombreMes(d.mes)), n: d.pagina }) : <><Cara p={p} t={48} />{p.apodo}</>}
      </h3>
      <img className="dibujo" src={d.imagen} alt={t('Dibujo de {quien}, mandala {n}', { quien: p.apodo, n: d.pagina })} loading="lazy" />
      <div className="pie">
        {d.texto && <p className="comentario">{d.texto}</p>}
        <Reacciones d={d} />
        <Comentarios d={d} />
        {d.personaId === yo.id && <BotonConfirmar texto={t('Quitar mi dibujo')} pregunta={t('¿Quitar este dibujo?')} si={t('Sí, quitarlo')} onSi={() => quitar(d.id)} />}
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
