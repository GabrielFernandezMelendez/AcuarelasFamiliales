import { describe, expect, it } from 'vitest';
import * as D from './club';

const dibujo = (id: string, personaId: string): D.Dibujo =>
  ({ id, personaId, mes: '2027-01', pagina: 7, imagen: '', texto: '', reacciones: D.sinReacciones() });

describe('club', () => {
  it('no repite páginas hasta que salen todas', () => {
    let c = D.clubVacio();
    for (let i = 0; i < D.TOTAL_PAGINAS; i++) {
      const libres = D.paginasLibres(c);
      expect(libres).toHaveLength(D.TOTAL_PAGINAS - i);
      c = D.guardarSorteo(c, { mes: D.mesAnterior('2030-01', i), pagina: libres[0], personaId: 'a' });
    }
    expect(D.paginasLibres(c)).toHaveLength(D.TOTAL_PAGINAS);
  });
  it('solo hay un sorteo por mes', () => {
    let c = D.guardarSorteo(D.clubVacio(), { mes: '2027-01', pagina: 3, personaId: 'a' });
    c = D.guardarSorteo(c, { mes: '2027-01', pagina: 9, personaId: 'b' });
    expect(c.sorteos).toEqual([{ mes: '2027-01', pagina: 3, personaId: 'a' }]);
  });
  it('nadie puede quitar el dibujo de otra ni cambiar una foto que no le toca', () => {
    let c = D.publicarDibujo(D.clubVacio(), dibujo('d', 'a'));
    expect(D.quitarDibujo(c, 'd', 'b').dibujos).toHaveLength(1);
    expect(D.quitarDibujo(c, 'd', 'a').dibujos).toHaveLength(0);
    c = D.guardarSorteo(c, { mes: '2027-01', pagina: 3, personaId: 'a' });
    expect(D.ponerFotoPagina(c, '2027-01', 'x', 'b').sorteos[0].foto).toBeUndefined();
  });
  it('la reacción se pone y se quita', () => {
    let c = D.publicarDibujo(D.clubVacio(), dibujo('d', 'a'));
    c = D.reaccionar(c, 'd', 'bravo', 'b');
    expect(c.dibujos[0].reacciones.bravo).toEqual(['b']);
    expect(D.reaccionar(c, 'd', 'bravo', 'b').dibujos[0].reacciones.bravo).toEqual([]);
  });
  it('valida el apodo sin distinguir mayúsculas', () => {
    const c = D.guardarPersona(D.clubVacio(), { id: 'a', apodo: 'Lola' });
    expect(D.errorApodo(c, ' lola ')).toMatch(/ya lo usa/);
    expect(D.errorApodo(c, 'lola', 'a')).toBeNull();
    expect(D.errorApodo(c, '  ')).toMatch(/Escribe/);
  });
  it('calcula meses anteriores cruzando el año', () => expect(D.mesAnterior('2027-01', 2)).toBe('2026-11'));
  it('al quitar los ejemplos quedan solo los datos reales', () => {
    let c: D.Club = { personas: [{ id: 'e', apodo: 'E', ejemplo: true }, { id: 'a', apodo: 'A' }], dibujos: [{ ...dibujo('x', 'e'), ejemplo: true }, dibujo('d', 'a')], sorteos: [{ mes: '2026-12', pagina: 1, personaId: 'e' }] };
    c = D.quitarEjemplos(D.reaccionar(c, 'd', 'bravo', 'e'));
    expect(c.personas.map((p) => p.id)).toEqual(['a']);
    expect(c.dibujos.map((d) => d.id)).toEqual(['d']);
    expect(c.dibujos[0].reacciones.bravo).toEqual([]);
    expect(c.sorteos).toEqual([]);
  });
});
