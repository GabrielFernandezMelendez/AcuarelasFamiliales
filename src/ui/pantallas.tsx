import { useState } from 'react';
import { dibujosDe, errorApodo, fechaProximo, hayEjemplos, MAX_APODO, nombreMes, paginaDe, personaDe, type Club, type Persona } from '../dominio/club';
import type { Ajustes, Tema } from '../aplicacion/puertos';
import { useClub } from '../aplicacion/useClub';
import { fotoPagina } from '../infraestructura/paginasLibro';
import { prepararCara, prepararFoto } from '../infraestructura/imagenes';
import { Boton, BotonConfirmar, Cara, ElegirFoto } from './atomos';
import { mayus, TarjetaDibujo } from './moleculas';
import { Tragaperras } from './Tragaperras';

type Ir = (ruta: string) => void;

/** Alta y edición del perfil propio. No hay lista de nombres: nadie puede entrar como otra. */
export function FormPerfil({ club, yo, onGuardar }: { club: Club; yo?: Persona; onGuardar: (apodo: string, foto?: string) => void }) {
  const [apodo, setApodo] = useState(yo?.apodo ?? '');
  const [foto, setFoto] = useState(yo?.foto);
  const [error, setError] = useState<string | null>(null);
  return (
    <form className="columna" noValidate onSubmit={(e) => {
      e.preventDefault();
      const mal = errorApodo(club, apodo, yo?.id);
      setError(mal);
      if (!mal) onGuardar(apodo, foto);
    }}>
      <label htmlFor="apodo" className="titulo2">Tu apodo</label>
      <input id="apodo" className="campo" type="text" maxLength={MAX_APODO} autoComplete="off" value={apodo} aria-invalid={!!error} aria-describedby={error ? 'error-apodo' : undefined} onChange={(e) => { setApodo(e.target.value); setError(null); }} />
      {error && <p id="error-apodo" role="alert" className="error">{error}</p>}
      <h2 className="titulo2">Tu foto, si quieres</h2>
      <div className="mi-foto">
        <Cara p={{ apodo: apodo || '?', foto }} t={104} />
        <div className="columna">
          <ElegirFoto texto={foto ? 'Cambiar foto' : 'Poner una foto'} preparar={prepararCara} onFoto={setFoto} />
          {foto && <Boton onClick={() => setFoto(undefined)}>Quitar foto</Boton>}
        </div>
      </div>
      <button type="submit" className="boton principal grande">{yo ? 'Guardar' : 'Entrar'}</button>
    </form>
  );
}

export function EsteMes({ ir, verTutorial }: { ir: Ir; verTutorial: () => void }) {
  const { club, mes } = useClub();
  const pagina = paginaDe(mes);
  const meses = [...new Set(club.dibujos.map((d) => d.mes))].sort().reverse();
  return (
    <>
      {club.girados.includes(mes) ? (
        <section className="tarjeta">
          <img className="lamina" src={fotoPagina(pagina)} alt={`Página ${pagina} del libro, sin pintar`} />
          <div className="pie">
            <h2 className="titulo1">{mayus(nombreMes(mes))}: página {pagina}</h2>
            <p>Abre tu libro y cuenta hasta la hoja {pagina}. Hay tiempo hasta el {fechaProximo(mes)}.</p>
            <Boton tipo="principal" className="grande" onClick={() => ir('subir')}>Subir mi dibujo</Boton>
          </div>
        </section>
      ) : (
        <section className="tarjeta pie">
          <h2 className="titulo1">¿Qué pintamos en {nombreMes(mes)}?</h2>
          <p>Gira la ruleta para descubrir la página. A toda la familia le sale la misma.</p>
          <Boton tipo="principal" className="grande" onClick={() => ir('sorteo')}>Ir al sorteo</Boton>
        </section>
      )}
      <Boton onClick={verTutorial}>¿Cómo funciona?</Boton>
      {meses.map((m) => (
        <section key={m} className="columna">
          <h2 className="titulo2">{m === mes ? 'Ya lo han pintado' : mayus(nombreMes(m))}</h2>
          {club.dibujos.filter((d) => d.mes === m).map((d) => <TarjetaDibujo key={d.id} d={d} />)}
        </section>
      ))}
    </>
  );
}

export function PantallaSorteo({ ir, quieto }: { ir: Ir; quieto: boolean }) {
  const { club, mes } = useClub();
  if (!club.girados.includes(mes)) return (
    <>
      <h2 className="oculto">¿Qué pintamos en {nombreMes(mes)}?</h2>
      <Tragaperras quieto={quieto} />
      <p>Se gira una vez y a toda la familia le sale la misma página.</p>
    </>
  );
  const pagina = paginaDe(mes);
  return (
    <>
      <section className="resultado" role="status">
        <h2 className="titulo1">En {nombreMes(mes)} pintamos la página {pagina}</h2>
        <img src={fotoPagina(pagina)} alt={`Página ${pagina} del libro, sin pintar`} />
        <p>Próximo sorteo: <strong>{fechaProximo(mes)}</strong></p>
      </section>
      <Boton tipo="principal" className="grande" onClick={() => ir('mes')}>Ir a este mes</Boton>
    </>
  );
}

export function Subir({ ir, avisar }: { ir: Ir; avisar: (t: string) => void }) {
  const { club, mes, publicar } = useClub();
  const [foto, setFoto] = useState(''), [texto, setTexto] = useState(''), [falta, setFalta] = useState(false), [enviando, setEnviando] = useState(false);
  if (!club.girados.includes(mes)) return (
    <>
      <p>Antes de subir tu dibujo, gira la ruleta para saber qué página toca.</p>
      <Boton tipo="principal" className="grande" onClick={() => ir('sorteo')}>Ir al sorteo</Boton>
    </>
  );
  const poner = (f: string) => { setFoto(f); setFalta(false); };
  return (
    <>
      <h2 className="titulo2">1. Elige la foto</h2>
      {foto && <img className="previa" src={foto} alt="La foto que has elegido" />}
      <ElegirFoto camara texto="Hacer una foto ahora" preparar={prepararFoto} onFoto={poner} />
      <ElegirFoto texto="Buscar entre mis fotos" preparar={prepararFoto} onFoto={poner} />
      <label htmlFor="comentario" className="titulo2">2. Cuenta algo, si quieres</label>
      <textarea id="comentario" className="campo" rows={3} maxLength={400} value={texto} onChange={(e) => setTexto(e.target.value)} />
      {falta && <p role="alert" className="error">Falta la foto. Elígela arriba y vuelve a pulsar «Publicar».</p>}
      <Boton tipo="principal" className="grande" onClick={async () => {
        if (!foto) { setFalta(true); return; }
        if (enviando) return;
        setEnviando(true);
        await publicar(foto, texto);
        avisar('Tu dibujo ya está publicado.');
        ir('mes');
      }}>Publicar</Boton>
    </>
  );
}

export function Perfiles({ ir }: { ir: Ir }) {
  const { club, yo } = useClub();
  const orden = [yo, ...club.personas.filter((p) => p.id !== yo.id)];
  return (
    <>
      <p>Toca un nombre para ver solo sus dibujos.</p>
      {orden.map((p) => {
        const n = dibujosDe(club, p.id).length;
        return (
          <button key={p.id} type="button" className="persona" onClick={() => ir(`persona-${p.id}`)}>
            <Cara p={p} t={76} />
            <span><strong>{p.apodo}{p.id === yo.id && ' (tú)'}</strong>{n ? `${n} ${n === 1 ? 'dibujo' : 'dibujos'}` : 'Aún sin dibujos'}</span>
          </button>
        );
      })}
    </>
  );
}

export function PantallaPersona({ id, ir }: { id: string; ir: Ir }) {
  const { club, yo } = useClub();
  const p = personaDe(club, id);
  if (!p) return <p>Esta persona ya no está en el club.</p>;
  const l = dibujosDe(club, id);
  return (
    <>
      <div className="cabeza-persona"><Cara p={p} t={104} /><h2 className="titulo1">{p.apodo}</h2></div>
      {id === yo.id && <Boton onClick={() => ir('perfil')}>Cambiar mi foto o mi apodo</Boton>}
      {l.length ? l.map((d) => <TarjetaDibujo key={d.id} d={d} conMes />) : <p>Todavía no ha subido ningún dibujo.</p>}
    </>
  );
}

const TEMAS: [Tema, string][] = [['auto', 'Como el móvil'], ['claro', 'Claro'], ['oscuro', 'Oscuro']];
const LETRAS = ['Normal', 'Grande', 'Muy grande'];

export function PantallaAjustes({ a, onCambio, verPresentacion, verTutorial }: { a: Ajustes; onCambio: (a: Ajustes) => void; verPresentacion: () => void; verTutorial: () => void }) {
  const Opcion = ({ on, texto, clase, pulsar }: { on: boolean; texto: string; clase?: string; pulsar: () => void }) => (
    <button type="button" className={`opcion ${clase ?? ''}`} aria-pressed={on} onClick={pulsar}><span>{texto}</span>{on && <small>Elegido</small>}</button>
  );
  const Interruptor = ({ on, texto, pulsar }: { on: boolean; texto: string; pulsar: () => void }) => (
    <button type="button" role="switch" className="opcion" aria-checked={on} onClick={pulsar}><span>{texto}</span><small>{on ? 'Sí' : 'No'}</small></button>
  );
  return (
    <>
      <Boton onClick={verTutorial}>Ver el tutorial</Boton>
      <Boton onClick={verPresentacion}>Ver de nuevo la presentación</Boton>
      <h2 className="titulo2">Tamaño de la letra</h2>
      <div className="columna">{LETRAS.map((t, i) => <span key={t}>{Opcion({ on: a.letra === i, texto: t, clase: `letra-${i}`, pulsar: () => onCambio({ ...a, letra: i as Ajustes['letra'] }) })}</span>)}</div>
      <h2 className="titulo2">Color de la pantalla</h2>
      <div className="columna">{TEMAS.map(([k, t]) => <span key={k}>{Opcion({ on: a.tema === k, texto: t, pulsar: () => onCambio({ ...a, tema: k }) })}</span>)}</div>
      <h2 className="titulo2">Otras ayudas</h2>
      <div className="columna">
        {Interruptor({ on: a.contraste, texto: 'Más contraste', pulsar: () => onCambio({ ...a, contraste: !a.contraste }) })}
        {Interruptor({ on: a.quieto, texto: 'Quitar animaciones', pulsar: () => onCambio({ ...a, quieto: !a.quieto }) })}
      </div>
    </>
  );
}

/** Herramientas para las pruebas y para borrar los datos de este navegador. */
export function DatosNavegador({ avisar, verRegalo }: { avisar: (t: string) => void; verRegalo: () => void }) {
  const { club, quitarEjemplos, empezarDeCero } = useClub();
  return (
    <section className="columna">
      <h2 className="titulo2">Datos de este móvil</h2>
      <p>Tu perfil y los dibujos se guardan solo en este navegador.</p>
      {hayEjemplos(club) && <BotonConfirmar texto="Quitar las personas de ejemplo" pregunta="¿Quitar a las personas de ejemplo y sus dibujos?" si="Sí, quitarlas" onSi={() => { quitarEjemplos(); avisar('Ejemplos quitados.'); }} />}
      <BotonConfirmar texto="Borrar todo y empezar de cero" pregunta="Se borrarán tu perfil y todos los dibujos de este móvil. ¿Seguro?" si="Sí, borrar todo" onSi={async () => { await empezarDeCero(); location.hash = 'mes'; verRegalo(); }} />
    </section>
  );
}
