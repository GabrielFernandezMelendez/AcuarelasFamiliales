import { useState, type ButtonHTMLAttributes } from 'react';
import hoja from '../assets/acuarela/hoja.png';
import type { Persona } from '../dominio/club';
import { t as tr } from './idioma';

type Tipo = 'principal' | 'normal' | 'texto';
export const Boton = ({ tipo = 'normal', className = '', ...r }: { tipo?: Tipo } & ButtonHTMLAttributes<HTMLButtonElement>) =>
  <button type="button" className={`boton ${tipo} ${className}`} {...r} />;

export const Icono = ({ d, relleno = 'none', t = 26 }: { d: string; relleno?: string; t?: number }) => (
  <svg width={t} height={t} viewBox="0 0 24 24" fill={relleno} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);

/** Foto de perfil o, si no tiene, su inicial. */
export const Cara = ({ p, t }: { p: Pick<Persona, 'apodo' | 'foto'>; t: number }) => (
  <span className="cara" style={{ width: t, height: t, fontSize: t * 0.48 }} aria-hidden="true">
    {p.foto ? <img src={p.foto} alt="" /> : (p.apodo.trim()[0] ?? '?').toLocaleUpperCase('es')}
  </span>
);

/** Botón que abre la cámara o la galería y devuelve la foto ya preparada. */
export function ElegirFoto({ texto, camara, preparar, onFoto }: { texto: string; camara?: boolean; preparar: (f: File) => Promise<string>; onFoto: (url: string) => void }) {
  const [estado, setEstado] = useState<'' | 'cargando' | 'error'>('');
  return (
    <div>
      <label className="boton normal elegir">
        {estado === 'cargando' ? tr('Preparando la foto…') : texto}
        <input type="file" accept="image/*" {...(camara ? { capture: 'environment' as const } : {})} onChange={async (e) => {
          const campo = e.target, f = campo.files?.[0];
          if (!f) return;
          setEstado('cargando');
          try { onFoto(await preparar(f)); setEstado(''); } catch { setEstado('error'); }
          campo.value = '';
        }} />
      </label>
      {estado === 'error' && <p role="alert" className="error">{tr('No se ha podido abrir esa foto. Prueba con otra.')}</p>}
    </div>
  );
}

/** Acción que no se puede deshacer: siempre pregunta antes. */
export function BotonConfirmar({ tipo, texto, pregunta, si, onSi }: { tipo?: Tipo; texto: string; pregunta: string; si: string; onSi: () => void }) {
  const [abierto, setAbierto] = useState(false);
  if (!abierto) return <Boton tipo={tipo} onClick={() => setAbierto(true)}>{texto}</Boton>;
  return (
    <div className="confirmar" role="group" aria-label={pregunta}>
      <p><strong>{pregunta}</strong></p>
      <div className="fila">
        <Boton autoFocus onClick={() => setAbierto(false)}>{tr('No, dejarlo')}</Boton>
        <Boton className="peligro" onClick={() => { setAbierto(false); onSi(); }}>{si}</Boton>
      </div>
    </div>
  );
}

/** Hoja en acuarela que hace de flecha: la punta señala al rodillo. */
export const Hoja = ({ espejo }: { espejo?: boolean }) => <img className={`hoja ${espejo ? 'espejo' : ''}`} src={hoja} alt="" />;
