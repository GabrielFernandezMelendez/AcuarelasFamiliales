import { useState } from 'react';
import { abiertaComoApp, esApple, useInstalacion } from '../infraestructura/instalacion';
import { Boton, Icono } from './atomos';
import { t } from './idioma';

const MOVIL = 'M8 2h8a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM12 6v8M9 11l3 3 3-3M10 18h4';

/** Botón para tener la web como una app. Si el navegador no puede hacerlo solo, enseña los pasos. */
export function Instalar() {
  const { instalada, instalar } = useInstalacion();
  const [pasos, setPasos] = useState(false);
  if (abiertaComoApp()) return null;
  if (instalada) return <p className="instalar-aviso" role="status">{t('¡Lista! Busca «Acuarelas» entre tus aplicaciones y ábrela desde ahí.')}</p>;
  return (
    <>
      {pasos && (
        <p className="instalar-aviso" role="status">
          {t(esApple()
            ? 'En iPhone, abre esta web en Safari, pulsa el botón de compartir y elige «Añadir a pantalla de inicio».'
            : 'Tu navegador no ofrece instalarla ahora. Mira si «Acuarelas» ya está entre tus aplicaciones. Si no, abre el menú ⋮ del navegador y busca «Instalar» o «Añadir a pantalla de inicio».')}
        </p>
      )}
      <Boton className="instalar" onClick={async () => setPasos(!(await instalar()))}><Icono d={MOVIL} />{t('Instalar en el móvil')}</Boton>
    </>
  );
}
