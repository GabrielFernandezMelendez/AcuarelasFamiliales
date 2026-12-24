import { describe, expect, it } from 'vitest';
import * as D from './club';

const dibujo = (id: string, personaId: string): D.Dibujo =>
  ({ id, personaId, mes: '2027-02', pagina: 7, imagen: '', texto: '', reacciones: {} });

describe('sorteo', () => {
  it('el orden contiene las 28 páginas sin repetir', () =>
    expect([...D.ORDEN_PAGINAS].sort((a, b) => a - b)).toEqual(Array.from({ length: D.TOTAL_PAGINAS }, (_, i) => i + 1)));
  it('el de diciembre de 2026 dura hasta el 31 de enero y el 1 de febrero cambia', () => {
    const p = (f: Date) => D.paginaDe(D.sorteoDeFecha(f));
    const dic = p(new Date(2026, 11, 24));
    expect(p(new Date(2027, 0, 1))).toBe(dic);
    expect(p(new Date(2027, 0, 31, 23, 59, 59))).toBe(dic);
    expect(p(new Date(2027, 1, 1))).not.toBe(dic);
    expect(D.mesesDe('2026-12')).toEqual(['2026-12', '2027-01']);
    expect(D.proximoSorteo('2026-12')).toBe('2027-02');
  });
  it('desde febrero cambia cada mes, también en enero de 2028', () => {
    expect(D.sorteoDeFecha(new Date(2028, 0, 5))).toBe('2028-01');
    expect(D.mesesDe('2027-12')).toEqual(['2027-12']);
    const vistas: number[] = [];
    for (let m = D.PRIMER_MES; vistas.length < D.TOTAL_PAGINAS; m = D.proximoSorteo(m)) vistas.push(D.paginaDe(m));
    expect(vistas).toEqual(D.ORDEN_PAGINAS);
  });
  it('ampliar el libro no cambió el orden que ya estaba publicado', () => {
    expect(D.ORDEN_PAGINAS.slice(0, 20)).toEqual([7, 18, 4, 8, 3, 9, 13, 1, 6, 17, 15, 14, 10, 20, 12, 19, 16, 5, 11, 2]);
    expect(D.paginaDe('2026-12')).toBe(7);
  });
  it('solo se gira una vez por mes', () => {
    const c = D.girar(D.clubVacio(), '2026-12');
    expect(D.girar(c, '2026-12').girados).toEqual(['2026-12']);
  });
});

describe('club', () => {
  it('nadie puede quitar el dibujo de otra', () => {
    const c = D.publicarDibujo(D.clubVacio(), dibujo('d', 'a'));
    expect(D.quitarDibujo(c, 'd', 'b').dibujos).toHaveLength(1);
    expect(D.quitarDibujo(c, 'd', 'a').dibujos).toHaveLength(0);
  });
  it('una reacción por persona, que se cambia o se quita', () => {
    let c = D.publicarDibujo(D.clubVacio(), dibujo('d', 'a'));
    c = D.reaccionar(D.reaccionar(c, 'd', '👏', 'b'), 'd', '👏', 'c');
    expect(D.recuento(c.dibujos[0])).toEqual([['👏', 2]]);
    c = D.reaccionar(c, 'd', '🌸', 'b');
    expect(c.dibujos[0].reacciones).toEqual({ b: '🌸', c: '👏' });
    expect(D.reaccionar(c, 'd', '🌸', 'b').dibujos[0].reacciones).toEqual({ c: '👏' });
  });
  it('se comenta, sin textos vacíos, y cada persona quita solo lo suyo', () => {
    let c = D.publicarDibujo(D.clubVacio(), dibujo('d', 'a'));
    c = D.comentar(D.comentar(c, 'd', { id: 'm', personaId: 'b', texto: ' Qué bonito ' }), 'd', { id: 'n', personaId: 'b', texto: '  ' });
    expect(c.dibujos[0].comentarios).toEqual([{ id: 'm', personaId: 'b', texto: 'Qué bonito' }]);
    expect(D.quitarComentario(c, 'd', 'm', 'a').dibujos[0].comentarios).toHaveLength(1);
    expect(D.quitarComentario(c, 'd', 'm', 'b').dibujos[0].comentarios).toHaveLength(0);
  });
  it('reconoce emojis enteros y rechaza letras y números', () => {
    expect(D.primerEmoji('hola 👍🏽')).toBe('👍🏽');
    expect(D.primerEmoji('👩‍👧')).toBe('👩‍👧');
    expect(D.primerEmoji('🇪🇸')).toBe('🇪🇸');
    expect(D.primerEmoji('abc 7')).toBeNull();
  });
  it('valida el apodo sin distinguir mayúsculas', () => {
    const c = D.guardarPersona(D.clubVacio(), { id: 'a', apodo: 'Lola' });
    expect(D.errorApodo(c, ' lola ')).toMatch(/ya lo usa/);
    expect(D.errorApodo(c, 'lola', 'a')).toBeNull();
    expect(D.errorApodo(c, '  ')).toMatch(/Escribe/);
  });
  it('al quitar los ejemplos quedan solo los datos reales', () => {
    let c: D.Club = { ...D.clubVacio(), personas: [{ id: 'e', apodo: 'E', ejemplo: true }, { id: 'a', apodo: 'A' }], dibujos: [{ ...dibujo('x', 'e'), ejemplo: true }, dibujo('d', 'a')] };
    c = D.quitarEjemplos(D.reaccionar(c, 'd', '👏', 'e'));
    expect(c.personas.map((p) => p.id)).toEqual(['a']);
    expect(c.dibujos.map((d) => d.id)).toEqual(['d']);
    expect(c.dibujos[0].reacciones).toEqual({});
  });
});
