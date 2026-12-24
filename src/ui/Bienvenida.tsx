import { useEffect, useRef, useState, type CSSProperties } from 'react';
import caja from '../assets/regalo/caja.webp';
import tapa from '../assets/regalo/tapa.webp';
import ramo from '../assets/regalo/ramo.webp';
import abeto from '../assets/regalo/abeto.webp';
import lineas from '../assets/ejemplos/mandala-a-lineas.jpg';
import mandalaA from '../assets/ejemplos/mandala-a.jpg';
import mandalaB from '../assets/ejemplos/mandala-b.jpg';
import musica from '../assets/regalo/noche-de-paz.mp3';
import type { Idioma } from '../aplicacion/puertos';
import { Boton, Icono } from './atomos';
import { t, type Texto } from './idioma';
import { Instalar } from './Instalar';

const PASOS: { titulo: Texto; texto: Texto | '' }[] = [
  { titulo: 'Ha llegado un regalo', texto: 'Es para ti y para toda la familia.' },
  { titulo: '¡Felices fiestas, familia!', texto: 'En estas fechas tan bonitas, lo mejor es estar en familia. Este detalle es para que este año estemos todavía más unidos.' },
  { titulo: 'Un dibujo al mes', texto: 'Cada mes, la ruleta elige un dibujo de tu libro de mandalas. A toda la familia le sale el mismo.' },
  { titulo: 'Pinta, comparte y comenta', texto: 'Hazle una foto a tu dibujo y súbela aquí. Podréis poneros emojis y escribiros algo bonito.' },
  { titulo: 'Querida familia:', texto: '' }
];
/** Carta de la última pantalla. */
const CARTA: Texto[] = [
  'Este año he querido regalaros algo que no se gasta: un ratito juntos cada mes.',
  'Da igual si te sales de la línea o si el agua se escapa del dibujo. Lo bonito será ver lo que pinta cada uno y sentir que estamos cerca.',
  'Feliz Navidad, y que el año nuevo venga lleno de color.'
];
const FIRMA = 'Gabriel';
const POSDATA: Texto = 'P. D.: ¿Podéis enviarle el libro a mi tía Urania? Y tía Alba, si puedes, cómpralo tú, que no pude hacer el envío exprés 😅 Y los hombres también estáis invitados a participar.';
const NOTA = 'M9 18V5l11-2v13M9 18a3 3 0 1 1-3-3 3 3 0 0 1 3 3zM20 16a3 3 0 1 1-3-3 3 3 0 0 1 3 3z';

/** Música de cajita: empieza al abrir el regalo (los móviles no dejan sonar nada antes de un toque). */
function useMusica() {
  const audio = useRef<HTMLAudioElement>(null);
  const [suena, setSuena] = useState(false);
  useEffect(() => {
    // Si se bloquea el móvil o se cambia de app, se calla
    const alOcultar = () => { if (document.hidden) audio.current?.pause(); };
    document.addEventListener('visibilitychange', alOcultar);
    return () => document.removeEventListener('visibilitychange', alOcultar);
  }, []);
  const poner = () => { const a = audio.current; if (a) { a.volume = 0.6; a.play().catch(() => setSuena(false)); } };
  return {
    suena, poner, alternar: () => (suena ? audio.current?.pause() : poner()),
    reproductor: <audio ref={audio} src={musica} loop preload="auto" onPlay={() => setSuena(true)} onPause={() => setSuena(false)} />
  };
}
const COLORES = ['#c3a0e6', '#f7b3c6', '#ffc53d', '#7cc08f', '#f08a70', '#a9b8ee'];
const vars = (v: Record<string, string>) => v as CSSProperties;

// Posiciones fijas: la nieve y los pétalos salen repartidos y siempre igual
const COPOS = Array.from({ length: 26 }, (_, i) => vars({
  left: `${(i * 37 + 5) % 100}%`, top: `${(i * 23 + 9) % 96}%`, '--t': `${4 + (i % 5) * 1.6}px`, '--d': `${11 + (i * 7) % 9}s`, '--r': `${-((i * 13) % 18)}s`, '--v': `${(i % 2 ? 1 : -1) * (14 + (i % 4) * 9)}px`
}));
const PETALOS = Array.from({ length: 28 }, (_, i) => {
  const a = -Math.PI / 2 + ((i % 14) - 6.5) * 0.2, f = 120 + ((i * 41) % 120);
  return vars({ background: COLORES[i % 6], '--x': `${Math.round(Math.cos(a) * f)}px`, '--y': `${Math.round(Math.sin(a) * f * 1.25)}px`, '--g': `${(i * 67) % 360}deg`, animationDelay: `${0.35 + (i % 7) * 0.05}s` });
});

/** Presentación que sale la primera vez: se abre el regalo y se cuenta qué es la web. */
export function Bienvenida({ quieto, idioma, onIdioma, onFin }: { quieto: boolean; idioma: Idioma; onIdioma: (i: Idioma) => void; onFin: () => void }) {
  const [paso, setPaso] = useState(0), [sentido, setSentido] = useState<'va' | 'vuelve'>('va'), [abierto, setAbierto] = useState(false);
  const { suena, poner, alternar, reproductor } = useMusica();
  const titulo = useRef<HTMLHeadingElement>(null), reloj = useRef<number>(undefined);
  useEffect(() => () => clearTimeout(reloj.current), []);
  useEffect(() => { if (paso) titulo.current?.focus({ preventScroll: true }); }, [paso]);

  const abrir = () => {
    if (abierto) return;
    setAbierto(true);
    poner();
    const sinMover = quieto || matchMedia('(prefers-reduced-motion: reduce)').matches;
    reloj.current = window.setTimeout(() => setPaso(1), sinMover ? 0 : 2300);
  };
  const ultimo = paso === PASOS.length - 1;

  return (
    <div className={`bienvenida ${abierto ? 'abierto' : ''} ${quieto ? 'quieta' : ''}`}>
      <div className="nieve" aria-hidden="true">{COPOS.map((s, i) => <i key={i} style={s} />)}</div>
      <img className="abeto" src={abeto} alt="" /><img className="abeto derecha" src={abeto} alt="" />
      {reproductor}
      {!abierto && <button type="button" className="musica" lang={idioma === 'es' ? 'en' : 'es'} onClick={() => onIdioma(idioma === 'es' ? 'en' : 'es')}>{idioma === 'es' ? 'English' : 'Español'}</button>}
      {abierto && <button type="button" className="musica" onClick={alternar}><Icono d={NOTA} t={22} />{t(suena ? 'Quitar música' : 'Poner música')}</button>}
      <main>
        {ultimo ? (
          <article className="carta">
            <h1 ref={titulo} tabIndex={-1}>{t(PASOS[paso].titulo)}</h1>
            {CARTA.map((x) => <p key={x}>{t(x)}</p>)}
            <p className="despedida">{t('Os quiere,')}</p>
            <p className="firma">{FIRMA}</p>
            <p className="posdata">{t(POSDATA)}</p>
          </article>
        ) : <>
        <div className={`mensaje-regalo ${paso > 1 || sentido === 'vuelve' ? sentido : ''}`} key={`texto-${paso}`}>
          <h1 ref={titulo} tabIndex={-1}>{t(PASOS[paso].titulo)}</h1>
          <p>{PASOS[paso].texto && t(PASOS[paso].texto)}</p>
        </div>
        <div className={`escena ${paso > 1 || sentido === 'vuelve' ? sentido : ''}`} key={paso < 2 ? 'regalo' : `escena-${paso}`} aria-hidden="true">
          {paso < 2 && (
            <div className="regalo">
              <div className="brillo" />
              <img className="ramo" src={ramo} alt="" />
              <img className="caja" src={caja} alt="" />
              <img className="tapa" src={tapa} alt="" />
              {abierto && PETALOS.map((s, i) => <i key={i} className="petalo" style={s} />)}
            </div>
          )}
          {paso === 2 && (
            <div className="pintando">
              <div className="papel"><img src={lineas} alt="" /><img className="color" src={mandalaA} alt="" /></div>
            </div>
          )}
          {paso === 3 && (
            <div className="compartir">
              <div className="papel"><img src={mandalaB} alt="" /></div>
              <span className="globo">{t('¡Qué bonito!')}</span>
              <span className="salta e1">❤️</span><span className="salta e2">👏</span><span className="salta e3">🌈</span>
            </div>
          )}
        </div>
        </>}
        <div className="mandos">
          {paso === 0 ? <>{!abierto && <Instalar />}<Boton tipo="principal" className="grande" onClick={abrir} aria-disabled={abierto}>{t(abierto ? 'Abriendo…' : 'Abrir regalo')}</Boton></> : (
            <>
              <div className="puntos" role="img" aria-label={t('Pantalla {n} de {total}', { n: paso, total: PASOS.length - 1 })}>{PASOS.slice(1).map((p, i) => <i key={p.titulo} className={i + 1 === paso ? 'aqui' : ''} />)}</div>
              <Boton tipo="principal" className="grande" onClick={() => { setSentido('va'); if (ultimo) onFin(); else setPaso(paso + 1); }}>{t(ultimo ? 'Entrar al club' : 'Siguiente')}</Boton>
              <div className="secundarios">
                {paso > 1 && <Boton tipo="texto" onClick={() => { setSentido('vuelve'); setPaso(paso - 1); }}>{t('Atrás')}</Boton>}
                {!ultimo && <Boton tipo="texto" onClick={onFin}>{t('Saltar')}</Boton>}
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
