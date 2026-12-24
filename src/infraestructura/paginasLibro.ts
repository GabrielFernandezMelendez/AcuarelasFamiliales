// Fotos de las páginas del libro. Las reales van en src/assets/paginas (01.jpg … 20.jpg);
// mientras falte alguna, se usa el dibujo de ejemplo con el mismo número.
const numerar = (m: Record<string, string>) =>
  new Map(Object.entries(m).map(([ruta, url]) => [parseInt(ruta.split('/').pop()!, 10), url]));

const reales = numerar(import.meta.glob<string>('../assets/paginas/*.{jpg,jpeg,png,webp}', { eager: true, query: '?url', import: 'default' }));
const ejemplo = numerar(import.meta.glob<string>('../assets/paginas-ejemplo/*.jpg', { eager: true, query: '?url', import: 'default' }));

export const tieneFotoReal = (n: number) => reales.has(n);
export const fotoPagina = (n: number) => reales.get(n) ?? ejemplo.get(n) ?? '';
