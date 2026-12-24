// Modelo y reglas del club. Sin React ni navegador: solo listas y funciones puras.

export const TOTAL_PAGINAS = 20;
export const MAX_APODO = 14;

export interface Persona { id: string; apodo: string; foto?: string; ejemplo?: boolean }
export type Reaccion = 'encanta' | 'bravo' | 'colores';
export interface Dibujo {
  id: string; personaId: string; mes: string; pagina: number; imagen: string; texto: string;
  reacciones: Record<Reaccion, string[]>; ejemplo?: boolean;
}
export interface Sorteo { mes: string; pagina: number; personaId: string; foto?: string; ejemplo?: boolean }
export interface Club { personas: Persona[]; dibujos: Dibujo[]; sorteos: Sorteo[] }

export const clubVacio = (): Club => ({ personas: [], dibujos: [], sorteos: [] });
export const sinReacciones = (): Dibujo['reacciones'] => ({ encanta: [], bravo: [], colores: [] });

// Meses en formato AAAA-MM: se ordenan como texto
export const mesDe = (f: Date) => `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}`;
export const mesAnterior = (mes: string, n = 1) => {
  const [a, m] = mes.split('-').map(Number);
  return mesDe(new Date(a, m - 1 - n, 1));
};
export const nombreMes = (mes: string) => {
  const [a, m] = mes.split('-').map(Number);
  return new Date(a, m - 1, 1).toLocaleDateString('es-ES', { month: 'long' });
};

export const sorteoDe = (c: Club, mes: string) => c.sorteos.find((s) => s.mes === mes);
export const personaDe = (c: Club, id: string) => c.personas.find((p) => p.id === id);
export const dibujosDe = (c: Club, personaId: string) => c.dibujos.filter((d) => d.personaId === personaId);

/** Páginas que aún no han salido. Si ya salieron todas, se vuelve a empezar. */
export function paginasLibres(c: Club): number[] {
  const todas = Array.from({ length: TOTAL_PAGINAS }, (_, i) => i + 1);
  const libres = todas.filter((n) => !c.sorteos.some((s) => s.pagina === n));
  return libres.length ? libres : todas;
}

export function errorApodo(c: Club, apodo: string, miId?: string): string | null {
  const n = apodo.trim().toLocaleLowerCase('es');
  if (!n) return 'Escribe un apodo para poder entrar.';
  if (c.personas.some((p) => p.id !== miId && p.apodo.toLocaleLowerCase('es') === n)) return 'Ese apodo ya lo usa otra persona. Prueba con otro.';
  return null;
}

export function guardarPersona(c: Club, p: Persona): Club {
  const existe = c.personas.some((x) => x.id === p.id);
  return { ...c, personas: existe ? c.personas.map((x) => (x.id === p.id ? p : x)) : [...c.personas, p] };
}
export const publicarDibujo = (c: Club, d: Dibujo): Club => ({ ...c, dibujos: [d, ...c.dibujos] });

/** Solo la autora puede quitar su dibujo. */
export const quitarDibujo = (c: Club, id: string, personaId: string): Club =>
  ({ ...c, dibujos: c.dibujos.filter((d) => !(d.id === id && d.personaId === personaId)) });

export function reaccionar(c: Club, id: string, r: Reaccion, personaId: string): Club {
  return { ...c, dibujos: c.dibujos.map((d) => {
    if (d.id !== id) return d;
    const ya = d.reacciones[r].includes(personaId);
    return { ...d, reacciones: { ...d.reacciones, [r]: ya ? d.reacciones[r].filter((x) => x !== personaId) : [...d.reacciones[r], personaId] } };
  }) };
}

/** Un solo sorteo por mes: si ya existe, manda el primero. */
export const guardarSorteo = (c: Club, s: Sorteo): Club => (sorteoDe(c, s.mes) ? c : { ...c, sorteos: [...c.sorteos, s] });
export const borrarSorteo = (c: Club, mes: string): Club => ({ ...c, sorteos: c.sorteos.filter((s) => s.mes !== mes) });

/** La foto de la página solo la pone quien ha salido en el sorteo. */
export const ponerFotoPagina = (c: Club, mes: string, foto: string, personaId: string): Club =>
  ({ ...c, sorteos: c.sorteos.map((s) => (s.mes === mes && s.personaId === personaId ? { ...s, foto } : s)) });

export const hayEjemplos = (c: Club) => c.personas.some((p) => p.ejemplo);
export function quitarEjemplos(c: Club): Club {
  const fuera = new Set(c.personas.filter((p) => p.ejemplo).map((p) => p.id));
  const limpia = (l: string[]) => l.filter((x) => !fuera.has(x));
  return {
    personas: c.personas.filter((p) => !p.ejemplo),
    sorteos: c.sorteos.filter((s) => !s.ejemplo && !fuera.has(s.personaId)),
    dibujos: c.dibujos.filter((d) => !d.ejemplo).map((d) => ({
      ...d, reacciones: { encanta: limpia(d.reacciones.encanta), bravo: limpia(d.reacciones.bravo), colores: limpia(d.reacciones.colores) }
    }))
  };
}
