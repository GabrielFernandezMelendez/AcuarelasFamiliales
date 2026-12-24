import type { Club } from '../dominio/club';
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

export const almacenClub: AlmacenClub = {
  leer: async () => (await operar<Club | undefined>('readonly', (s) => s.get('datos'))) ?? null,
  guardar: async (c) => {
    await operar('readwrite', (s) => s.put(c, 'datos'));
    void navigator.storage?.persist?.(); // pide que el navegador no lo borre al hacer limpieza
  },
  borrar: async () => { await operar('readwrite', (s) => s.delete('datos')); }
};

const leer = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const poner = (k: string, v: string | null) => {
  try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { /* navegación privada */ }
};
export const almacenPerfil: AlmacenPerfil = {
  miId: () => leer('acuarelas.yo'),
  ponerMiId: (id) => poner('acuarelas.yo', id),
  ajustes: () => { try { return { ...ajustesIniciales, ...JSON.parse(leer('acuarelas.ajustes') ?? '{}') }; } catch { return ajustesIniciales; } },
  ponerAjustes: (a) => poner('acuarelas.ajustes', JSON.stringify(a))
};
