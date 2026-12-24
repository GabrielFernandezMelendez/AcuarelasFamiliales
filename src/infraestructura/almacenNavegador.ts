import { paginaDe, type Club, type Dibujo } from '../dominio/club';
import { ajustesIniciales, type AlmacenClub, type AlmacenPerfil } from '../aplicacion/puertos';

// Las listas (con las fotos dentro) van a IndexedDB: localStorage se llena con unas pocas fotos.
const abrir = () => new Promise<IDBDatabase>((ok, mal) => {
  const p = indexedDB.open('acuarelas', 1);
  p.onupgradeneeded = () => p.result.createObjectStore('club');
  p.onsuccess = () => ok(p.result);
  p.onerror = () => mal(p.error);
});
async function operar<T>(modo: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const bd = await abrir();
  try {
    return await new Promise<T>((ok, mal) => {
      const t = bd.transaction('club', modo), r = f(t.objectStore('club'));
      t.oncomplete = () => ok(r.result);
      t.onerror = t.onabort = () => mal(t.error);
    });
  } finally { bd.close(); }
}

// La primera versión guardaba tres reacciones fijas y un sorteo distinto en cada móvil.
type Antiguo = { personas: Club['personas']; dibujos: (Omit<Dibujo, 'reacciones'> & { reacciones: Record<string, string[]> })[] };
const EMOJI: Record<string, string> = { encanta: '❤️', bravo: '👏', colores: '🎨' };
const actualizar = (v: Antiguo): Club => ({
  personas: v.personas, girados: [],
  dibujos: v.dibujos.map((d) => ({
    ...d, pagina: d.ejemplo ? d.pagina : paginaDe(d.mes),
    reacciones: Object.fromEntries(Object.entries(d.reacciones).flatMap(([r, ids]) => ids.map((id) => [id, EMOJI[r] ?? '❤️'])))
  }))
});

export const almacenClub: AlmacenClub = {
  leer: async () => {
    const c = await operar<Club | undefined>('readonly', (s) => s.get('club-2'));
    if (c) return c;
    const v = await operar<Antiguo | undefined>('readonly', (s) => s.get('datos'));
    return v ? actualizar(v) : null;
  },
  guardar: async (c) => {
    await operar('readwrite', (s) => s.put(c, 'club-2'));
    void navigator.storage?.persist?.(); // pide que el navegador no lo borre al hacer limpieza
  },
  borrar: async () => { await operar('readwrite', (s) => s.clear()); }
};

const leer = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const poner = (k: string, v: string | null) => {
  try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { /* navegación privada */ }
};
export const almacenPerfil: AlmacenPerfil = {
  miId: () => leer('acuarelas.yo'),
  ponerMiId: (id) => poner('acuarelas.yo', id),
  regaloAbierto: () => leer('acuarelas.regalo') === 'abierto',
  ponerRegaloAbierto: (v) => poner('acuarelas.regalo', v ? 'abierto' : null),
  ajustes: () => { try { return { ...ajustesIniciales, ...JSON.parse(leer('acuarelas.ajustes') ?? '{}') }; } catch { return ajustesIniciales; } },
  ponerAjustes: (a) => poner('acuarelas.ajustes', JSON.stringify(a))
};
