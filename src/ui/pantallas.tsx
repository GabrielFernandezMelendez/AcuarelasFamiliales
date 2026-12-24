import { useState } from 'react';
import { dibujosDe, errorApodo, hayEjemplos, MAX_APODO, paginaDe, personaDe, type Club, type Persona } from '../dominio/club';
import type { Ajustes, Idioma, Tema } from '../aplicacion/puertos';
import { useClub } from '../aplicacion/useClub';
import { fotoPagina, tieneFotoReal } from '../infraestructura/paginasLibro';
import { prepararCara, prepararFoto } from '../infraestructura/imagenes';
import { Boton, BotonConfirmar, Cara, ElegirFoto } from './atomos';
import { fechaProximo, mayus, nombreMes, t, type Texto } from './idioma';
import { TarjetaDibujo } from './moleculas';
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
      <label htmlFor="apodo" className="titulo2">{t('Tu apodo')}</label>
      <input id="apodo" className="campo" type="text" maxLength={MAX_APODO} autoComplete="off" value={apodo} aria-invalid={!!error} aria-describedby={error ? 'error-apodo' : undefined} onChange={(e) => { setApodo(e.target.value); setError(null); }} />
      {error && <p id="error-apodo" role="alert" className="error">{t(error as Texto)}</p>}
      <h2 className="titulo2">{t('Tu foto, si quieres')}</h2>
      <div className="mi-foto">
        <Cara p={{ apodo: apodo || '?', foto }} t={104} />
        <div className="columna">
          <ElegirFoto texto={t(foto ? 'Cambiar foto' : 'Poner una foto')} preparar={prepararCara} onFoto={setFoto} />
          {foto && <Boton onClick={() => setFoto(undefined)}>{t('Quitar foto')}</Boton>}
        </div>
      </div>
      <button type="submit" className="boton principal grande">{t(yo ? 'Guardar' : 'Entrar')}</button>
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
          <img className="lamina" src={fotoPagina(pagina)} alt={t('Mandala {n} del libro, sin pintar', { n: pagina })} />
          <div className="pie">
            <h2 className="titulo1">{t('{mes}: mandala {n}', { mes: mayus(nombreMes(mes)), n: pagina })}</h2>
            <p>{t('Abre tu libro y cuenta hasta el mandala {n}. Hay tiempo hasta el {fecha}.', { n: pagina, fecha: fechaProximo(mes) })}</p>
            {!tieneFotoReal(pagina) && <p className="muestra">{t('La imagen es una muestra: el de tu libro será distinto.')}</p>}
            <Boton tipo="principal" className="grande" onClick={() => ir('subir')}>{t('Subir mi dibujo')}</Boton>
          </div>
        </section>
      ) : (
        <section className="tarjeta pie">
          <h2 className="titulo1">{t('¿Qué pintamos en {mes}?', { mes: nombreMes(mes) })}</h2>
          <p>{t('Gira la ruleta para descubrir el mandala. A toda la familia le sale el mismo.')}</p>
          <Boton tipo="principal" className="grande" onClick={() => ir('sorteo')}>{t('Ir al sorteo')}</Boton>
        </section>
      )}
      <Boton onClick={verTutorial}>{t('¿Cómo funciona?')}</Boton>
      {meses.map((m) => (
        <section key={m} className="columna">
          <h2 className="titulo2">{m === mes ? t('Ya lo han pintado') : mayus(nombreMes(m))}</h2>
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
      <h2 className="oculto">{t('¿Qué pintamos en {mes}?', { mes: nombreMes(mes) })}</h2>
      <Tragaperras quieto={quieto} />
      <p>{t('Se gira una vez y a toda la familia le sale el mismo mandala.')}</p>
    </>
  );
  const pagina = paginaDe(mes);
  return (
    <>
      <section className="resultado" role="status">
        <h2 className="titulo1">{t('En {mes} pintamos el mandala {n}', { mes: nombreMes(mes), n: pagina })}</h2>
        <img src={fotoPagina(pagina)} alt={t('Mandala {n} del libro, sin pintar', { n: pagina })} />
        {!tieneFotoReal(pagina) && <p className="muestra">{t('La imagen es una muestra: el de tu libro será distinto.')}</p>}
        <p>{t('Próximo sorteo:')} <strong>{fechaProximo(mes)}</strong></p>
      </section>
      <Boton tipo="principal" className="grande" onClick={() => ir('mes')}>{t('Ir a este mes')}</Boton>
    </>
  );
}

export function Subir({ ir, avisar }: { ir: Ir; avisar: (t: string) => void }) {
  const { club, mes, publicar } = useClub();
  const [foto, setFoto] = useState(''), [texto, setTexto] = useState(''), [falta, setFalta] = useState(false), [enviando, setEnviando] = useState(false);
  if (!club.girados.includes(mes)) return (
    <>
      <p>{t('Antes de subir tu dibujo, gira la ruleta para saber qué mandala toca.')}</p>
      <Boton tipo="principal" className="grande" onClick={() => ir('sorteo')}>{t('Ir al sorteo')}</Boton>
    </>
  );
  const poner = (f: string) => { setFoto(f); setFalta(false); };
  return (
    <>
      <h2 className="titulo2">{t('1. Elige la foto')}</h2>
      {foto && <img className="previa" src={foto} alt={t('La foto que has elegido')} />}
      <ElegirFoto camara texto={t('Hacer una foto ahora')} preparar={prepararFoto} onFoto={poner} />
      <ElegirFoto texto={t('Buscar entre mis fotos')} preparar={prepararFoto} onFoto={poner} />
      <label htmlFor="comentario" className="titulo2">{t('2. Cuenta algo, si quieres')}</label>
      <textarea id="comentario" className="campo" rows={3} maxLength={400} value={texto} onChange={(e) => setTexto(e.target.value)} />
      {falta && <p role="alert" className="error">{t('Falta la foto. Elígela arriba y vuelve a pulsar «Publicar».')}</p>}
      <Boton tipo="principal" className="grande" onClick={async () => {
        if (!foto) { setFalta(true); return; }
        if (enviando) return;
        setEnviando(true);
        await publicar(foto, texto);
        avisar(t('Tu dibujo ya está publicado.'));
        ir('mes');
      }}>{t('Publicar')}</Boton>
    </>
  );
}

export function Perfiles({ ir }: { ir: Ir }) {
  const { club, yo } = useClub();
  const orden = [yo, ...club.personas.filter((p) => p.id !== yo.id)];
  return (
    <>
      <p>{t('Toca un nombre para ver solo sus dibujos.')}</p>
      {orden.map((p) => {
        const n = dibujosDe(club, p.id).length;
        return (
          <button key={p.id} type="button" className="persona" onClick={() => ir(`persona-${p.id}`)}>
            <Cara p={p} t={76} />
            <span><strong>{p.apodo}{p.id === yo.id && ` ${t('(tú)')}`}</strong>{n ? t(n === 1 ? '{n} dibujo' : '{n} dibujos', { n }) : t('Aún sin dibujos')}</span>
          </button>
        );
      })}
    </>
  );
}

export function PantallaPersona({ id, ir }: { id: string; ir: Ir }) {
  const { club, yo } = useClub();
  const p = personaDe(club, id);
  if (!p) return <p>{t('Esta persona ya no está en el club.')}</p>;
  const l = dibujosDe(club, id);
  return (
    <>
      <div className="cabeza-persona"><Cara p={p} t={104} /><h2 className="titulo1">{p.apodo}</h2></div>
      {id === yo.id && <Boton onClick={() => ir('perfil')}>{t('Cambiar mi foto o mi apodo')}</Boton>}
      {l.length ? l.map((d) => <TarjetaDibujo key={d.id} d={d} conMes />) : <p>{t('Todavía no ha subido ningún dibujo.')}</p>}
    </>
  );
}

const IDIOMAS: [Idioma, string][] = [['es', 'Español'], ['en', 'English']];
const TEMAS: [Tema, Texto][] = [['auto', 'Como el móvil'], ['claro', 'Claro'], ['oscuro', 'Oscuro']];
const LETRAS: Texto[] = ['Normal', 'Grande', 'Muy grande'];

export function PantallaAjustes({ a, onCambio, verPresentacion, verTutorial }: { a: Ajustes; onCambio: (a: Ajustes) => void; verPresentacion: () => void; verTutorial: () => void }) {
  const Opcion = ({ on, texto, clase, pulsar }: { on: boolean; texto: string; clase?: string; pulsar: () => void }) => (
    <button type="button" className={`opcion ${clase ?? ''}`} aria-pressed={on} onClick={pulsar}><span>{texto}</span>{on && <small>{t('Elegido')}</small>}</button>
  );
  const Interruptor = ({ on, texto, pulsar }: { on: boolean; texto: string; pulsar: () => void }) => (
    <button type="button" role="switch" className="opcion" aria-checked={on} onClick={pulsar}><span>{texto}</span><small>{t(on ? 'Sí' : 'No')}</small></button>
  );
  return (
    <>
      <Boton onClick={verTutorial}>{t('Ver el tutorial')}</Boton>
      <Boton onClick={verPresentacion}>{t('Ver de nuevo la presentación')}</Boton>
      <h2 className="titulo2">Idioma · Language</h2>
      <div className="columna">{IDIOMAS.map(([k, x]) => <span key={k} lang={k}>{Opcion({ on: a.idioma === k, texto: x, pulsar: () => onCambio({ ...a, idioma: k }) })}</span>)}</div>
      <h2 className="titulo2">{t('Tamaño de la letra')}</h2>
      <div className="columna">{LETRAS.map((x, i) => <span key={x}>{Opcion({ on: a.letra === i, texto: t(x), clase: `letra-${i}`, pulsar: () => onCambio({ ...a, letra: i as Ajustes['letra'] }) })}</span>)}</div>
      <h2 className="titulo2">{t('Color de la pantalla')}</h2>
      <div className="columna">{TEMAS.map(([k, x]) => <span key={k}>{Opcion({ on: a.tema === k, texto: t(x), pulsar: () => onCambio({ ...a, tema: k }) })}</span>)}</div>
      <h2 className="titulo2">{t('Otras ayudas')}</h2>
      <div className="columna">
        {Interruptor({ on: a.contraste, texto: t('Más contraste'), pulsar: () => onCambio({ ...a, contraste: !a.contraste }) })}
        {Interruptor({ on: a.quieto, texto: t('Quitar animaciones'), pulsar: () => onCambio({ ...a, quieto: !a.quieto }) })}
      </div>
    </>
  );
}

/** Herramientas para las pruebas y para borrar los datos de este navegador. */
export function DatosNavegador({ avisar, verRegalo }: { avisar: (t: string) => void; verRegalo: () => void }) {
  const { club, quitarEjemplos, empezarDeCero } = useClub();
  return (
    <section className="columna">
      <h2 className="titulo2">{t('Datos de este móvil')}</h2>
      <p>{t('Tu perfil y los dibujos se guardan solo en este navegador.')}</p>
      {hayEjemplos(club) && <BotonConfirmar texto={t('Quitar las personas de ejemplo')} pregunta={t('¿Quitar a las personas de ejemplo y sus dibujos?')} si={t('Sí, quitarlas')} onSi={() => { quitarEjemplos(); avisar(t('Ejemplos quitados.')); }} />}
      <BotonConfirmar texto={t('Borrar todo y empezar de cero')} pregunta={t('Se borrarán tu perfil y todos los dibujos de este móvil. ¿Seguro?')} si={t('Sí, borrar todo')} onSi={async () => { await empezarDeCero(); location.hash = 'mes'; verRegalo(); }} />
    </section>
  );
}
