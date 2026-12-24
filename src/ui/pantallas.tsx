import { useState } from 'react';
import { dibujosDe, errorApodo, hayEjemplos, MAX_APODO, nombreMes, personaDe, sorteoDe, type Club, type Persona } from '../dominio/club';
import type { Ajustes, Tema } from '../aplicacion/puertos';
import { useClub } from '../aplicacion/useClub';
import { fotoPagina, tieneFotoReal } from '../infraestructura/paginasLibro';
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

export function EsteMes({ ir }: { ir: Ir }) {
  const { club, mes } = useClub();
  const s = sorteoDe(club, mes);
  const meses = [...new Set(club.dibujos.map((d) => d.mes))].sort().reverse();
  return (
    <>
      {s ? (
        <section className="tarjeta">
          <img className="lamina" src={s.foto ?? fotoPagina(s.pagina)} alt={`Página ${s.pagina} del libro, sin pintar`} />
          <div className="pie">
            <h2 className="titulo1">{mayus(nombreMes(mes))}: página {s.pagina}</h2>
            <p>Abre tu libro y cuenta hasta la hoja {s.pagina}.</p>
            <Boton tipo="principal" className="grande" onClick={() => ir('subir')}>Subir mi dibujo</Boton>
          </div>
        </section>
      ) : (
        <section className="tarjeta pie aviso-sorteo">
          <h2 className="titulo1">Falta sortear {nombreMes(mes)}</h2>
          <p>Tira de la palanca para saber qué página pintamos.</p>
          <Boton tipo="principal" className="grande" onClick={() => ir('sorteo')}>Ir al sorteo</Boton>
        </section>
      )}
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
  const { club, mes, yo, repetirSorteo, ponerFotoPagina } = useClub();
  const s = sorteoDe(club, mes);
  const [lista, setLista] = useState(false);
  const [anterior, setAnterior] = useState(!!s);
  if (!s) {
    if (anterior) setAnterior(false);
    return (
      <>
        <h2 className="titulo1">¿Qué pintamos en {nombreMes(mes)}?</h2>
        <Tragaperras quieto={quieto} />
        <p>Las páginas que ya han salido no se repiten.</p>
      </>
    );
  }
  const quien = personaDe(club, s.personaId), meToca = s.personaId === yo.id;
  const falta = !s.foto && !tieneFotoReal(s.pagina);
  return (
    <>
      <section className="resultado" role="status">
        <h2 className="titulo1">En {nombreMes(mes)} pintamos la página {s.pagina}</h2>
        <img src={s.foto ?? fotoPagina(s.pagina)} alt={`Página ${s.pagina} del libro, sin pintar`} />
        <div className="toca">
          {quien && <Cara p={quien} t={72} />}
          <div><div>{meToca ? 'Te toca a ti' : 'Le toca a'}</div><strong>{quien?.apodo ?? 'Alguien'}</strong></div>
        </div>
      </section>
      {meToca && falta && (
        <section className="columna">
          <p>Haz una foto a la hoja {s.pagina} de tu libro, sin pintar, para que todas encuentren la misma.</p>
          <ElegirFoto camara texto="Hacer la foto de la página" preparar={prepararFoto} onFoto={(f) => { ponerFotoPagina(f); setLista(true); }} />
          <ElegirFoto texto="Buscar entre mis fotos" preparar={prepararFoto} onFoto={(f) => { ponerFotoPagina(f); setLista(true); }} />
        </section>
      )}
      {lista && !falta && <p role="status" className="bien">La foto de la página ya está puesta.</p>}
      {!meToca && falta && <p>{quien?.apodo} pondrá aquí la foto de la hoja {s.pagina} sin pintar.</p>}
      <Boton tipo="principal" className="grande" onClick={() => ir('mes')}>Ir a este mes</Boton>
      {hayEjemplos(club) && <Boton onClick={() => repetirSorteo()}>Repetir el sorteo (solo en pruebas)</Boton>}
    </>
  );
}

export function Subir({ ir, avisar }: { ir: Ir; avisar: (t: string) => void }) {
  const { club, mes, publicar } = useClub();
  const s = sorteoDe(club, mes);
  const [foto, setFoto] = useState(''), [texto, setTexto] = useState(''), [falta, setFalta] = useState(false), [enviando, setEnviando] = useState(false);
  if (!s) return (
    <>
      <p>Antes de subir tu dibujo hay que sortear la página de {nombreMes(mes)}.</p>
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
        await publicar(s, foto, texto);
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

export function PantallaAjustes({ a, onCambio }: { a: Ajustes; onCambio: (a: Ajustes) => void }) {
  const Opcion = ({ on, texto, clase, pulsar }: { on: boolean; texto: string; clase?: string; pulsar: () => void }) => (
    <button type="button" className={`opcion ${clase ?? ''}`} aria-pressed={on} onClick={pulsar}><span>{texto}</span>{on && <small>Elegido</small>}</button>
  );
  const Interruptor = ({ on, texto, pulsar }: { on: boolean; texto: string; pulsar: () => void }) => (
    <button type="button" role="switch" className="opcion" aria-checked={on} onClick={pulsar}><span>{texto}</span><small>{on ? 'Sí' : 'No'}</small></button>
  );
  return (
    <>
      <h2 className="titulo2">Tamaño de la letra</h2>
      <div className="columna">{LETRAS.map((t, i) => <span key={t}>{Opcion({ on: a.letra === i, texto: t, clase: `letra-${i}`, pulsar: () => onCambio({ ...a, letra: i as Ajustes['letra'] }) })}</span>)}</div>
      <h2 className="titulo2">Color de la pantalla</h2>
      <div className="columna">{TEMAS.map(([k, t]) => <span key={k}>{Opcion({ on: a.tema === k, texto: t, pulsar: () => onCambio({ ...a, tema: k }) })}</span>)}</div>
      <h2 className="titulo2">Otras ayudas</h2>
      <div className="columna">
        {Interruptor({ on: a.contraste, texto: 'Más contraste', pulsar: () => onCambio({ ...a, contraste: !a.contraste }) })}
        {Interruptor({ on: a.quieto, texto: 'Sorteo sin movimiento', pulsar: () => onCambio({ ...a, quieto: !a.quieto }) })}
      </div>
    </>
  );
}

/** Herramientas para las pruebas y para borrar los datos de este navegador. */
export function DatosNavegador({ avisar }: { avisar: (t: string) => void }) {
  const { club, quitarEjemplos, empezarDeCero } = useClub();
  return (
    <section className="columna">
      <h2 className="titulo2">Datos de este móvil</h2>
      <p>Tu perfil y los dibujos se guardan solo en este navegador.</p>
      {hayEjemplos(club) && <BotonConfirmar texto="Quitar las personas de ejemplo" pregunta="¿Quitar a las personas de ejemplo y sus dibujos?" si="Sí, quitarlas" onSi={() => { quitarEjemplos(); avisar('Ejemplos quitados.'); }} />}
      <BotonConfirmar texto="Borrar todo y empezar de cero" pregunta="Se borrarán tu perfil y todos los dibujos de este móvil. ¿Seguro?" si="Sí, borrar todo" onSi={async () => { await empezarDeCero(); location.hash = 'mes'; }} />
    </section>
  );
}
