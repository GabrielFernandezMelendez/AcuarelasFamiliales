import { useEffect, useRef, useState, type ReactNode } from 'react';
import ruleta from '../assets/paginas-ejemplo/04.jpg';
import lineas from '../assets/paginas-ejemplo/01.jpg';
import azafran from '../assets/ejemplos/azafran.jpg';
import mandalaA from '../assets/ejemplos/mandala-a.jpg';
import anemona from '../assets/ejemplos/anemona-azul.jpg';
import { Boton, Cara, Hoja, Icono } from './atomos';
import { t, type Texto } from './idioma';

const CAMARA = 'M4 8h4l2-3h4l2 3h4v11H4zM12 10a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z';

/** Una pantalla por idea, con un dibujo que se mueve y enseña el gesto. */
const PASOS: { titulo: Texto; texto: Texto; escena: () => ReactNode }[] = [
  {
    titulo: 'Gira la ruleta', texto: 'En «Sorteo», pulsa Girar una vez al mes. A toda la familia le sale el mismo mandala del libro.',
    escena: () => <div className="t-ruleta"><Hoja /><div className="papel"><img src={lineas} alt="" /><img className="pasa" src={ruleta} alt="" /></div><Hoja espejo /></div>
  },
  {
    titulo: 'Sube tu dibujo', texto: 'Cuando lo tengas pintado, entra en «Subir», hazle una foto y cuenta algo si te apetece.',
    escena: () => <div className="papel t-foto"><img src={mandalaA} alt="" /><span className="flash" /><span className="boton-foto"><Icono d={CAMARA} t={34} /></span></div>
  },
  {
    titulo: 'Pon un emoji', texto: 'Debajo de cada dibujo, pulsa «Reaccionar» y elige un emoji. Si quieres quitarlo, vuelve a tocarlo.',
    escena: () => <div className="t-emojis">{['❤️', '😍', '👏', '🌸', '🎨', '🥰'].map((e, i) => <span key={e} style={{ animationDelay: `${0.3 + i * 0.16}s` }}>{e}</span>)}</div>
  },
  {
    titulo: 'Escribe un comentario', texto: 'También debajo del dibujo. Escribe lo que quieras y pulsa «Enviar comentario». Puedes quitar los tuyos.',
    escena: () => <div className="t-charla"><p>{t('¡Qué azul más bonito!')}</p><p>{t('Gracias, me costó un montón')}</p><p>{t('El mío ha salido torcido 😅')}</p></div>
  },
  {
    titulo: 'Mira los perfiles', texto: 'En «Perfiles», toca un nombre para ver solo sus dibujos. En el tuyo puedes cambiar tu foto y tu apodo.',
    escena: () => <div className="t-perfiles">{([['Tú', azafran], ['Familia', anemona]] as [Texto, string][]).map(([n, f]) => <div key={n}><Cara p={{ apodo: n, foto: f }} t={104} /><strong>{t(n)}</strong></div>)}</div>
  },
  {
    titulo: 'Ponla a tu gusto', texto: 'En «Ajustes» puedes agrandar la letra, poner la pantalla oscura, cambiar el idioma y volver a ver este tutorial.',
    escena: () => <div className="t-letra"><span>Aa</span></div>
  }
];

/** Tutorial con el mismo paso a paso que el regalo de bienvenida. */
export function Tutorial({ onFin }: { onFin: () => void }) {
  const [paso, setPaso] = useState(0), [sentido, setSentido] = useState<'va' | 'vuelve'>('va');
  const titulo = useRef<HTMLHeadingElement>(null), main = useRef<HTMLElement>(null);
  useEffect(() => { main.current?.scrollTo(0, 0); titulo.current?.focus({ preventScroll: true }); }, [paso]);
  const ir = (n: number) => { setSentido(n > paso ? 'va' : 'vuelve'); setPaso(n); };
  const ultimo = paso === PASOS.length - 1, p = PASOS[paso];
  return (
    <div className="bienvenida tutorial abierto">
      <main ref={main}>
        <div className={`mensaje-regalo ${sentido}`} key={`t${paso}`}>
          <h1 ref={titulo} tabIndex={-1}>{t(p.titulo)}</h1>
          <p>{t(p.texto)}</p>
        </div>
        <div className={`escena ${sentido}`} key={`e${paso}`} aria-hidden="true">{p.escena()}</div>
        <div className="mandos">
          <div className="puntos" role="img" aria-label={t('Pantalla {n} de {total}', { n: paso + 1, total: PASOS.length })}>{PASOS.map((x, i) => <i key={x.titulo} className={i === paso ? 'aqui' : ''} />)}</div>
          <Boton tipo="principal" className="grande" onClick={() => (ultimo ? onFin() : ir(paso + 1))}>{t(ultimo ? 'Entendido' : 'Siguiente')}</Boton>
          <div className="secundarios">
            {paso > 0 && <Boton tipo="texto" onClick={() => ir(paso - 1)}>{t('Atrás')}</Boton>}
            {!ultimo && <Boton tipo="texto" onClick={onFin}>{t('Saltar')}</Boton>}
          </div>
        </div>
      </main>
    </div>
  );
}
