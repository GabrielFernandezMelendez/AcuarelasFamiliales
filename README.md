# Club de acuarelas

Web para móvil: cada mes se sortea un dibujo del libro de mandalas y la familia comparte sus dibujos.

```bash
npm install
npm run dev     # desarrollo
npm test        # reglas del dominio
npm run build   # genera dist/
```

## Dibujos del libro

Los 28 mandalas están en `src/assets/paginas/` con su número, contando desde el principio del libro: `01.webp` … `28.webp`.
Salen de fotos de cada hoja, enderezadas y limpias. El repositorio es público, así que esos dibujos también lo son.

## El sorteo

A todas les sale la misma página porque la decide el calendario: `ORDEN_PAGINAS` (`src/dominio/club.ts`) es un orden
sorteado una sola vez, y cada mes toca la siguiente. La ruleta solo la descubre. No cambies ese orden con el club en marcha.
El sorteo de diciembre de 2026 dura hasta el 1 de febrero de 2027 (`SIGUE_CON`); después, uno cada mes.

## Presentación e icono

La primera vez que se abre la web sale el regalo (`src/ui/Bienvenida.tsx`); se puede volver a ver desde Ajustes.
El icono para la pantalla de inicio está en `public/` (`icono-192.png`, `icono-512.png`, `apple-touch-icon.png` y `favicon.png`).
Android usa `icono-adaptable-*.png`: el fondo llega al borde y el dibujo cabe en el círculo central del 80 %, así cada móvil lo recorta a su forma.

En la primera pantalla del regalo hay un botón para instalar la web en el móvil (`src/ui/Instalar.tsx`). Usa el diálogo del navegador;
si no lo hay (iPhone, o ya instalada), enseña los pasos.

## Idiomas

Español e inglés, desde Ajustes o en la primera pantalla del regalo. Los textos están en `src/ui/idioma.ts`: la clave es el
español y, si falta una traducción, la web no compila.

## Dónde se guardan los datos

En listas (`personas`, `dibujos` y `girados`) dentro del navegador de cada persona, sin servidor.
Por eso **lo que se publica en un móvil no aparece en los demás**. Para compartirlo hace falta otro
adaptador de `AlmacenClub` (`src/aplicacion/puertos.ts`); el resto de la web no cambia.

## Estructura

- `src/dominio`: modelo y reglas, sin dependencias
- `src/aplicacion`: casos de uso y puertos
- `src/infraestructura`: navegador, imágenes y fotos del libro
- `src/ui`: átomos, moléculas, tragaperras y pantallas

## Publicación

GitHub Pages sirve la rama `gh-pages`. Al fusionar en `main`, `.github/workflows/publicar.yml` pasa las pruebas y la actualiza.
