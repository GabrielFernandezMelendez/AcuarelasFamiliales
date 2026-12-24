# Club de acuarelas

Web para móvil: cada mes se sortea una página del libro de acuarelas y la familia comparte sus dibujos.

```bash
npm install
npm run dev     # desarrollo
npm test        # reglas del dominio
npm run build   # genera dist/
```

## Fotos de las páginas del libro

Guarda las fotos en `src/assets/paginas/` con el número de hoja: `01.jpg`, `02.jpg` … `20.jpg`.
Mientras falte alguna, el sorteo enseña un dibujo de ejemplo con ese número.
El repositorio es público, así que esas fotos también lo serán.

## Dónde se guardan los datos

En tres listas (`personas`, `dibujos` y `sorteos`) dentro del navegador de cada persona, sin servidor.
Por eso **lo que se publica en un móvil no aparece en los demás**. Para compartirlo hace falta otro
adaptador de `AlmacenClub` (`src/aplicacion/puertos.ts`); el resto de la web no cambia.

## Estructura

- `src/dominio`: modelo y reglas, sin dependencias
- `src/aplicacion`: casos de uso y puertos
- `src/infraestructura`: navegador, imágenes, fotos del libro y datos de ejemplo
- `src/ui`: átomos, moléculas, tragaperras y pantallas

## Publicación

GitHub Pages sirve la rama `gh-pages`. Al fusionar en `main`, `.github/workflows/publicar.yml` pasa las pruebas y la actualiza.
