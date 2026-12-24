// Modelo y reglas del club. Sin React ni navegador: solo listas y funciones puras.

export const TOTAL_PAGINAS = 20;
export const MAX_APODO = 14;

export interface Persona { id: string; apodo: string; foto?: string; ejemplo?: boolean }
export interface Comentario { id: string; personaId: string; texto: string }
export interface Dibujo {
  id: string; personaId: string; mes: string; pagina: number; imagen: string; texto: string;
  reacciones: Record<string, string>; // persona -> emoji (una por persona)
  comentarios?: Comentario[]; ejemplo?: boolean;
}
/** girados: meses cuya ruleta ya se ha girado en este navegador. */
export interface Club { personas: Persona[]; dibujos: Dibujo[]; girados: string[] }

export const clubVacio = (): Club => ({ personas: [], dibujos: [], girados: [] });

/**
 * Orden en el que salen las páginas. Se sorteó una sola vez y va dentro de la web, así
 * a todas les toca la misma sin necesidad de servidor. No cambiarlo con el club en marcha:
 * quien ya haya girado vería otra página.
 */
export const ORDEN_PAGINAS = [7, 18, 4, 8, 3, 9, 13, 1, 6, 17, 15, 14, 10, 20, 12, 19, 16, 5, 11, 2];
export const PRIMER_MES = '2026-12';
/** Meses que siguen con el dibujo de otro. Excepción: el de diciembre de 2026 dura hasta el 1 de febrero. */
const SIGUE_CON: Record<string, string> = { '2027-01': '2026-12' };

// Meses en formato AAAA-MM: se ordenan como texto
export const mesDe = (f: Date) => `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}`;
export const mesAnterior = (mes: string, n = 1) => {
  const [a, m] = mes.split('-').map(Number);
  return mesDe(new Date(a, m - 1 - n, 1));
};
const soloMes = (mes: string) => {
  const [a, m] = mes.split('-').map(Number);
  return new Date(a, m - 1, 1).toLocaleDateString('es-ES', { month: 'long' });
};
const mesSiguiente = (mes: string) => mesAnterior(mes, -1);

/** Mes del sorteo que manda en una fecha (enero de 2027 sigue con el de diciembre). */
export const sorteoDeFecha = (f: Date) => SIGUE_CON[mesDe(f)] ?? mesDe(f);
/** Nombre para enseñar: «marzo», o «diciembre y enero» si dura dos meses. */
export const nombreMes = (mes: string) =>
  [mes, ...Object.keys(SIGUE_CON).filter((m) => SIGUE_CON[m] === mes)].map(soloMes).join(' y ');
/** Primer mes con sorteo nuevo después de este. */
export function proximoSorteo(mes: string): string {
  let m = mesSiguiente(mes);
  while (SIGUE_CON[m]) m = mesSiguiente(m);
  return m;
}
export const fechaProximo = (mes: string) => `1 de ${soloMes(proximoSorteo(mes))}`;

/** Página que toca en un mes: depende solo del calendario, nunca del móvil ni del azar. */
export function paginaDe(mes: string): number {
  let n = 0;
  for (let m = PRIMER_MES; m < mes; m = proximoSorteo(m)) n++;
  return ORDEN_PAGINAS[n % ORDEN_PAGINAS.length];
}

export const personaDe = (c: Club, id: string) => c.personas.find((p) => p.id === id);
export const dibujosDe = (c: Club, personaId: string) => c.dibujos.filter((d) => d.personaId === personaId);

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

/** Una reacción por persona: repetir el mismo emoji lo quita y elegir otro lo cambia. */
export function reaccionar(c: Club, id: string, emoji: string, personaId: string): Club {
  return { ...c, dibujos: c.dibujos.map((d) => {
    if (d.id !== id) return d;
    const { [personaId]: antes, ...resto } = d.reacciones;
    return { ...d, reacciones: antes === emoji ? resto : { ...resto, [personaId]: emoji } };
  }) };
}
export const comentar = (c: Club, id: string, m: Comentario): Club =>
  ({ ...c, dibujos: c.dibujos.map((d) => (d.id === id && m.texto.trim() ? { ...d, comentarios: [...(d.comentarios ?? []), { ...m, texto: m.texto.trim() }] } : d)) });

/** Cada persona solo puede quitar sus propios comentarios. */
export const quitarComentario = (c: Club, id: string, comentarioId: string, personaId: string): Club =>
  ({ ...c, dibujos: c.dibujos.map((d) => (d.id === id ? { ...d, comentarios: d.comentarios?.filter((m) => !(m.id === comentarioId && m.personaId === personaId)) } : d)) });

/** Emojis de un dibujo con cuántas personas los han puesto, de más a menos. */
export function recuento(d: Dibujo): [string, number][] {
  const m = new Map<string, number>();
  for (const e of Object.values(d.reacciones)) m.set(e, (m.get(e) ?? 0) + 1);
  return [...m].sort((a, b) => b[1] - a[1]);
}
/** Primer emoji de un texto, entero aunque lleve tono de piel o sea una bandera. */
export function primerEmoji(texto: string): string | null {
  for (const { segment } of new Intl.Segmenter('es', { granularity: 'grapheme' }).segment(texto))
    if (/\p{Extended_Pictographic}|\p{Regional_Indicator}{2}|\u20e3/u.test(segment)) return segment;
  return null;
}

export const girar = (c: Club, mes: string): Club => (c.girados.includes(mes) ? c : { ...c, girados: [...c.girados, mes] });

export const hayEjemplos = (c: Club) => c.personas.some((p) => p.ejemplo);
export function quitarEjemplos(c: Club): Club {
  const fuera = new Set(c.personas.filter((p) => p.ejemplo).map((p) => p.id));
  return {
    ...c,
    personas: c.personas.filter((p) => !p.ejemplo),
    dibujos: c.dibujos.filter((d) => !d.ejemplo)
      .map((d) => ({
        ...d, comentarios: d.comentarios?.filter((m) => !fuera.has(m.personaId)),
        reacciones: Object.fromEntries(Object.entries(d.reacciones).filter(([id]) => !fuera.has(id)))
      }))
  };
}
