import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import * as D from '../dominio/club';
import type { AlmacenClub } from './puertos';
import type { AlmacenPerfil } from './puertos';

const nuevoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

/** Casos de uso del club: aplica las reglas del dominio y guarda el resultado. */
export function useCrearClub(almacen: AlmacenClub, perfil: AlmacenPerfil, ejemplos: (mes: string) => D.Club) {
  const [club, setClub] = useState<D.Club | null>(null);
  const [miId, setMiId] = useState(perfil.miId());
  const [errorGuardado, setErrorGuardado] = useState(false);
  const actual = useRef<D.Club>(D.clubVacio());
  const mes = D.mesDe(new Date());

  useEffect(() => {
    almacen.leer().catch(() => null).then((c) => { actual.current = c ?? ejemplos(mes); setClub(actual.current); });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const cambiar = useCallback(async (f: (c: D.Club) => D.Club) => {
    actual.current = f(actual.current);
    setClub(actual.current);
    try { await almacen.guardar(actual.current); setErrorGuardado(false); } catch { setErrorGuardado(true); }
  }, [almacen]);

  const yo = club && miId ? D.personaDe(club, miId) : undefined;

  return {
    club, mes, yo, errorGuardado,
    guardarPerfil: async (apodo: string, foto?: string) => {
      const id = yo?.id ?? nuevoId();
      await cambiar((c) => D.guardarPersona(c, { id, apodo: apodo.trim(), foto }));
      perfil.ponerMiId(id); setMiId(id);
    },
    publicar: async (s: D.Sorteo, imagen: string, texto: string) => {
      if (!yo) return;
      await cambiar((c) => D.publicarDibujo(c, { id: nuevoId(), personaId: yo.id, mes: s.mes, pagina: s.pagina, imagen, texto: texto.trim(), reacciones: D.sinReacciones() }));
    },
    quitar: (id: string) => yo && cambiar((c) => D.quitarDibujo(c, id, yo.id)),
    reaccionar: (id: string, r: D.Reaccion) => yo && cambiar((c) => D.reaccionar(c, id, r, yo.id)),
    sortear: (pagina: number, personaId: string) => cambiar((c) => D.guardarSorteo(c, { mes, pagina, personaId })),
    repetirSorteo: () => cambiar((c) => D.borrarSorteo(c, mes)),
    ponerFotoPagina: (foto: string) => yo && cambiar((c) => D.ponerFotoPagina(c, mes, foto, yo.id)),
    quitarEjemplos: () => cambiar(D.quitarEjemplos),
    empezarDeCero: async () => {
      await almacen.borrar().catch(() => undefined);
      perfil.ponerMiId(null); setMiId(null);
      actual.current = ejemplos(mes); setClub(actual.current);
    }
  };
}

export type ValorClub = Omit<ReturnType<typeof useCrearClub>, 'club' | 'yo'> & { club: D.Club; yo: D.Persona };
export const ContextoClub = createContext<ValorClub>(null as unknown as ValorClub);
export const useClub = () => useContext(ContextoClub);
