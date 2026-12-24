import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { ContextoClub, useCrearClub } from './aplicacion/useClub';
import type { Ajustes } from './aplicacion/puertos';
import { almacenClub, almacenPerfil } from './infraestructura/almacenNavegador';
import { Boton, Icono } from './ui/atomos';
import { Bienvenida } from './ui/Bienvenida';
import { fijarIdioma, t, type Texto } from './ui/idioma';
import { Gota } from './ui/Gota';
import { Tutorial } from './ui/Tutorial';
import { DatosNavegador, EsteMes, FormPerfil, PantallaAjustes, PantallaPersona, PantallaSorteo, Perfiles, Subir } from './ui/pantallas';

const NAV: [string, Texto, string][] = [
  ['mes', 'Este mes', 'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5'],
  ['subir', 'Subir', 'M4 8h4l2-3h4l2 3h4v11H4zM12 10a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7z'],
  ['sorteo', 'Sorteo', 'M3 5h18v14H3zM9 5v14M15 5v14M5 12h2M11 12h2M17 12h2'],
  ['perfiles', 'Perfiles', 'M9 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM2 20c.5-3.500 3-5 7-5s6.500 1.500 7 5M16 4.500a4 4 0 0 1 0 7M18.500 15.500c2 .7 3.200 2.200 3.500 4.500']
];
const ENGRANAJE = 'M10.1 5.2L10.4 2.5L13.6 2.5L13.9 5.2L15.5 5.8L17.5 4.2L19.8 6.5L18.2 8.5L18.8 10.1L21.5 10.4L21.5 13.6L18.8 13.9L18.2 15.5L19.8 17.5L17.5 19.8L15.5 18.2L13.9 18.8L13.6 21.5L10.4 21.5L10.1 18.8L8.5 18.2L6.5 19.8L4.2 17.5L5.8 15.5L5.2 13.9L2.5 13.6L2.5 10.4L5.2 10.1L5.8 8.5L4.2 6.5L6.5 4.2L8.5 5.8zM12 8.9a3.1 3.1 0 1 0 0 6.2 3.1 3.1 0 0 0 0-6.2z';
const TITULOS: Record<string, Texto> = { subir: 'Subir mi dibujo', sorteo: 'Sorteo', perfiles: 'Perfiles', perfil: 'Mi perfil', ajustes: 'Ajustes', persona: 'Sus dibujos' };
const RUTAS = ['mes', 'subir', 'sorteo', 'perfiles', 'perfil', 'ajustes'];

// La pantalla va en el # de la dirección: así funciona el botón «atrás» del móvil.
const rutaActual = () => {
  const r = decodeURIComponent(location.hash.slice(1));
  return RUTAS.includes(r) || r.startsWith('persona-') ? r : 'mes';
};

// Orden de izquierda a derecha: decide hacia dónde se desliza cada cambio
const ORDEN = ['mes', 'subir', 'sorteo', 'perfiles', 'persona', 'perfil', 'ajustes'];
const lugar = (r: string) => ORDEN.indexOf(r.startsWith('persona-') ? 'persona' : r);

/** Cambia de pantalla deslizándola, como al pasar página con el dedo. Si el móvil es antiguo, cambia sin más. */
function deslizar(de: string, a: string, cambiar: () => void) {
  const raiz = document.documentElement;
  const quieto = raiz.dataset.quieto === 'si' || matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (de === a || quieto || !document.startViewTransition) { cambiar(); return; }
  raiz.dataset.sentido = lugar(a) >= lugar(de) ? 'va' : 'vuelve';
  const paso = document.startViewTransition(() => flushSync(cambiar));
  paso.ready.catch(() => undefined); // si se toca otra sección antes de acabar, se salta esta
}

export default function App() {
  const c = useCrearClub(almacenClub, almacenPerfil);
  const [ruta, setRuta] = useState(rutaActual);
  const [aviso, setAviso] = useState('');
  const [ajustes, setAjustes] = useState<Ajustes>(almacenPerfil.ajustes);
  const [regalo, setRegalo] = useState(!almacenPerfil.regaloAbierto());
  const [tutorial, setTutorial] = useState(false);
  const actual = useRef(ruta);
  const main = useRef<HTMLElement>(null);

  useEffect(() => {
    const f = () => { const de = actual.current, a = rutaActual(); actual.current = a; deslizar(de, a, () => setRuta(a)); };
    addEventListener('hashchange', f);
    return () => removeEventListener('hashchange', f);
  }, []);
  useEffect(() => { main.current?.scrollTo(0, 0); }, [ruta]);
  useLayoutEffect(() => {
    const r = document.documentElement, oscuro = matchMedia('(prefers-color-scheme: dark)');
    const aplicar = () => {
      r.dataset.tema = ajustes.tema === 'auto' ? (oscuro.matches ? 'oscuro' : 'claro') : ajustes.tema;
      r.lang = ajustes.idioma;
      document.title = ajustes.idioma === 'en' ? 'Watercolour club' : 'Club de acuarelas';
      r.dataset.letra = String(ajustes.letra);
      r.dataset.quieto = ajustes.quieto ? 'si' : 'no';
      r.dataset.contraste = ajustes.contraste ? 'si' : 'no';
      document.querySelector('meta[name=theme-color]')?.setAttribute('content', getComputedStyle(r).getPropertyValue('--barra').trim());
    };
    aplicar();
    almacenPerfil.ponerAjustes(ajustes);
    oscuro.addEventListener('change', aplicar);
    return () => oscuro.removeEventListener('change', aplicar);
  }, [ajustes]);
  useEffect(() => {
    if (!aviso) return;
    const id = setTimeout(() => setAviso(''), 8000);
    return () => clearTimeout(id);
  }, [aviso]);

  const ir = useCallback((r: string) => { location.hash = r; }, []);
  const { club, yo } = c;
  fijarIdioma(ajustes.idioma); // antes de pintar cualquier texto
  if (regalo) return <Bienvenida quieto={ajustes.quieto} idioma={ajustes.idioma} onIdioma={(idioma) => setAjustes({ ...ajustes, idioma })} onFin={() => { almacenPerfil.ponerRegaloAbierto(true); setRegalo(false); }} />;
  if (tutorial) return <Tutorial onFin={() => setTutorial(false)} />;
  if (!club) return <p className="cargando">{t('Abriendo el club…')}</p>;

  // Primera vez en este navegador: crear perfil. No se muestran los de las demás.
  if (!yo) return (
    <div className="marco">
      {ruta === 'ajustes' ? (
        <>
          <header><h1>{t('Ajustes')}</h1><Boton className="en-barra" onClick={() => ir('mes')}>{t('Volver')}</Boton></header>
          <main ref={main}><PantallaAjustes a={ajustes} onCambio={setAjustes} verPresentacion={() => setRegalo(true)} verTutorial={() => setTutorial(true)} /></main>
        </>
      ) : (
        <main className="entrada">
          <div className="portada"><h1>{t('Club de acuarelas')}</h1><p>{t('Un dibujo al mes, pintado en familia.')}</p></div>
          <div className="franja" aria-hidden="true" />
          <div className="cuerpo">
            <FormPerfil club={club} onGuardar={async (a, f) => { await c.guardarPerfil(a, f); ir('mes'); }} />
            <p>{t('Sin contraseña ni correo. Este móvil te recordará.')}</p>
            <Boton tipo="texto" onClick={() => ir('ajustes')}><Icono d={ENGRANAJE} />{t('Cambiar la letra, el color o el idioma')}</Boton>
          </div>
        </main>
      )}
    </div>
  );

  const base = ruta.startsWith('persona-') ? 'persona' : ruta;
  const enSeccion = NAV.some(([id]) => id === base);
  return (
    <ContextoClub.Provider value={{ ...c, club, yo }}>
      <div className="marco">
        <header>
          <h1>{base === 'mes' ? t('Hola, {n}', { n: yo.apodo }) : base === 'persona' && ruta === `persona-${yo.id}` ? t('Mis dibujos') : t(TITULOS[base])}</h1>
          {enSeccion
            ? <Boton className="en-barra" onClick={() => ir('ajustes')}><Icono d={ENGRANAJE} />{t('Ajustes')}</Boton>
            : <Boton className="en-barra" onClick={() => (base === 'persona' ? ir('perfiles') : history.length > 1 ? history.back() : ir('mes'))}>{t('Volver')}</Boton>}
        </header>
        <main ref={main}>
          <div role="status" className="avisos">{aviso && <p className="bien">{aviso}</p>}</div>
          {c.errorGuardado && <p role="alert" className="error">{t('No se ha podido guardar en este móvil. Puede que no quede espacio o que estés en modo privado.')}</p>}
          {base === 'mes' && <EsteMes ir={ir} verTutorial={() => setTutorial(true)} />}
          {base === 'subir' && <Subir ir={ir} avisar={setAviso} />}
          {base === 'sorteo' && <PantallaSorteo ir={ir} quieto={ajustes.quieto} />}
          {base === 'perfiles' && <Perfiles ir={ir} />}
          {base === 'persona' && <PantallaPersona key={ruta} id={ruta.slice(8)} ir={ir} />}
          {base === 'perfil' && <FormPerfil club={club} yo={yo} onGuardar={async (a, f) => { await c.guardarPerfil(a, f); setAviso(t('Tu perfil está guardado.')); ir('perfiles'); }} />}
          {base === 'ajustes' && <><PantallaAjustes a={ajustes} onCambio={setAjustes} verPresentacion={() => setRegalo(true)} verTutorial={() => setTutorial(true)} /><DatosNavegador avisar={setAviso} verRegalo={() => setRegalo(true)} /></>}
        </main>
        <nav aria-label={t('Secciones')}>
          <div className="pista">
            <Gota indice={NAV.findIndex(([id]) => id === (base === 'persona' || base === 'perfil' ? 'perfiles' : base))} total={NAV.length} />
            {NAV.map(([id, texto, d]) => (
              <a key={id} href={`#${id}`} aria-current={base === id || (id === 'perfiles' && (base === 'persona' || base === 'perfil')) ? 'page' : undefined}><Icono d={d} t={28} />{t(texto)}</a>
            ))}
          </div>
        </nav>
      </div>
    </ContextoClub.Provider>
  );
}
