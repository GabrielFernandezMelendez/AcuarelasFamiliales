import { mesAnterior, type Club, type Dibujo } from '../dominio/club';
import anemonaRoja from '../assets/ejemplos/anemona-roja.jpg';
import anemonaAzul from '../assets/ejemplos/anemona-azul.jpg';
import ramaVerde from '../assets/ejemplos/rama-verde.jpg';
import ramaOtono from '../assets/ejemplos/rama-otono.jpg';

// Personas inventadas para poder probar la web. Se quitan desde Ajustes.
export function ejemplos(mes: string): Club {
  const m1 = mesAnterior(mes, 1), m2 = mesAnterior(mes, 2);
  const d = (id: string, personaId: string, m: string, pagina: number, imagen: string, texto: string, r: Dibujo['reacciones'], comentarios: Dibujo['comentarios'] = []): Dibujo =>
    ({ id, personaId, mes: m, pagina, imagen, texto, reacciones: r, comentarios, ejemplo: true });
  return {
    personas: [
      { id: 'ej-carmen', apodo: 'Carmen', ejemplo: true }, { id: 'ej-marisol', apodo: 'Marisol', ejemplo: true },
      { id: 'ej-nuria', apodo: 'Nuria', ejemplo: true }, { id: 'ej-pili', apodo: 'Pili', ejemplo: true }
    ],
    girados: [],
    dibujos: [
      d('ej-1', 'ej-nuria', m1, 3, anemonaRoja, 'Rojo, rojo. Sin miedo.', { 'ej-carmen': '😍', 'ej-pili': '❤️', 'ej-marisol': '👏' }, [{ id: 'ej-c1', personaId: 'ej-carmen', texto: '¡Qué rojo más alegre!' }]),
      d('ej-2', 'ej-marisol', m1, 3, anemonaAzul, 'Primer azul que mezclo yo sola.', { 'ej-nuria': '❤️', 'ej-carmen': '❤️', 'ej-pili': '🌸' }),
      d('ej-3', 'ej-carmen', m2, 10, ramaOtono, 'Me apetecían hojas de otoño.', { 'ej-nuria': '🍂', 'ej-marisol': '😍' }),
      d('ej-4', 'ej-nuria', m2, 10, ramaVerde, 'Mi primera hoja del libro.', { 'ej-pili': '👏', 'ej-carmen': '👏' })
    ]
  };
}
