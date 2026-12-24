// Dibujos del libro, sacados de sus fotos: src/assets/paginas (01.webp … 28.webp)
const paginas = new Map(
  Object.entries(import.meta.glob<string>('../assets/paginas/*.webp', { eager: true, query: '?url', import: 'default' }))
    .map(([ruta, url]) => [parseInt(ruta.split('/').pop()!, 10), url]),
);

export const fotoPagina = (n: number) => paginas.get(n) ?? '';
