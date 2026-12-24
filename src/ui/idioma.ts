import { mesesDe, proximoSorteo } from '../dominio/club';
import type { Idioma } from '../aplicacion/puertos';

/** Textos en inglés. La clave es el texto en español: si falta uno, no compila. {x} se sustituye al pintar. */
const EN = {
  // Secciones y cabecera
  'Este mes': 'Month', 'Subir': 'Upload', 'Sorteo': 'Wheel', 'Perfiles': 'Profiles', 'Secciones': 'Sections', 'Ajustes': 'Settings', 'Volver': 'Back',
  'Subir mi dibujo': 'Upload my painting', 'Mi perfil': 'My profile', 'Sus dibujos': 'Their paintings', 'Mis dibujos': 'My paintings', 'Hola, {n}': 'Hello, {n}',
  'Abriendo el club…': 'Opening the club…', 'Club de acuarelas': 'Watercolour club', 'Un dibujo al mes, pintado en familia.': 'One painting a month, made as a family.',
  'Sin contraseña ni correo. Este móvil te recordará.': 'No password or email. This phone will remember you.',
  'Cambiar la letra, el color o el idioma': 'Change text size, colour or language',
  'No se ha podido guardar en este móvil. Puede que no quede espacio o que estés en modo privado.': 'It could not be saved on this phone. You may be out of space or in private mode.',
  // Perfil
  'Tu apodo': 'Your nickname', 'Tu foto, si quieres': 'Your photo, if you like', 'Cambiar foto': 'Change photo', 'Poner una foto': 'Add a photo', 'Quitar foto': 'Remove photo',
  'Guardar': 'Save', 'Entrar': 'Come in', 'Tu perfil está guardado.': 'Your profile is saved.',
  'Escribe un apodo para poder entrar.': 'Type a nickname to come in.', 'Ese apodo ya lo usa otra persona. Prueba con otro.': 'Someone else is using that nickname. Try another one.',
  // Este mes y sorteo
  'Mandala {n} del libro, sin pintar': 'Mandala {n} of the book, unpainted', '{mes}: mandala {n}': '{mes}: mandala {n}',
  'Abre tu libro y cuenta hasta el mandala {n}. Hay tiempo hasta el {fecha}.': 'Open your book and count to mandala {n}. You have until {fecha}.',
  '¿Qué pintamos en {mes}?': 'What are we painting in {mes}?', 'Gira la ruleta para descubrir el mandala. A toda la familia le sale el mismo.': 'Spin the wheel to find out the mandala. The whole family gets the same one.',
  'Ir al sorteo': 'Go to the wheel', '¿Cómo funciona?': 'How does it work?', 'Ya lo han pintado': 'Already painted',
  'Se gira una vez y a toda la familia le sale el mismo mandala.': 'You spin it once, and the whole family gets the same mandala.',
  'En {mes} pintamos el mandala {n}': 'In {mes} we are painting mandala {n}', 'Próximo sorteo:': 'Next spin:', 'Ir a este mes': 'Go to this month',
  '¡Mandala {n}!': 'Mandala {n}!', 'Mandala de {mes}': 'Mandala for {mes}', 'Girar': 'Spin', 'Girando…': 'Spinning…',
  // Subir
  'Antes de subir tu dibujo, gira la ruleta para saber qué mandala toca.': 'Before you upload your painting, spin the wheel to see which mandala it is.',
  '1. Elige la foto': '1. Choose the photo', 'La foto que has elegido': 'The photo you chose', 'Hacer una foto ahora': 'Take a photo now', 'Buscar entre mis fotos': 'Choose from my photos',
  '2. Cuenta algo, si quieres': '2. Say something, if you like', 'Falta la foto. Elígela arriba y vuelve a pulsar «Publicar».': 'The photo is missing. Choose it above and press “Share” again.',
  'Tu dibujo ya está publicado.': 'Your painting has been shared.', 'Publicar': 'Share', 'Preparando la foto…': 'Getting the photo ready…',
  'No se ha podido abrir esa foto. Prueba con otra.': 'That photo could not be opened. Try another one.',
  // Perfiles
  'Toca un nombre para ver solo sus dibujos.': 'Tap a name to see only their paintings.', '(tú)': '(you)', '{n} dibujo': '{n} painting', '{n} dibujos': '{n} paintings', 'Aún sin dibujos': 'No paintings yet',
  'Esta persona ya no está en el club.': 'This person is no longer in the club.', 'Cambiar mi foto o mi apodo': 'Change my photo or nickname', 'Todavía no ha subido ningún dibujo.': 'No paintings uploaded yet.',
  // Dibujos, reacciones y comentarios
  '{mes}, mandala {n}': '{mes}, mandala {n}', 'Dibujo de {quien}, mandala {n}': 'Painting by {quien}, mandala {n}', 'Quitar mi dibujo': 'Remove my painting', '¿Quitar este dibujo?': 'Remove this painting?', 'Sí, quitarlo': 'Yes, remove it', 'No, dejarlo': 'No, keep it',
  '{e}, {n} persona': '{e}, {n} person', '{e}, {n} personas': '{e}, {n} people', 'Cambiar': 'Change', 'Reaccionar': 'React', 'Elige un emoji': 'Choose an emoji', 'O pon otro con tu teclado': 'Or type another one',
  'Eso no es un emoji. Búscalo con la tecla de la carita.': 'That is not an emoji. Look for the smiley key.',
  'Corazón': 'Heart', 'Enamorada': 'In love', 'Aplauso': 'Applause', 'Arcoíris': 'Rainbow', 'Paleta de pintura': 'Paint palette', 'Risa': 'Laughter', 'Sorpresa': 'Surprise', 'Cariño': 'Affection', 'Fuerza': 'Strength', 'Me gusta': 'Like', 'Estrella': 'Star', 'Beso': 'Kiss',
  'Comentarios': 'Comments', 'Quitar': 'Remove', '¿Quitar este comentario?': 'Remove this comment?', 'Escribe un comentario': 'Write a comment', 'Enviar comentario': 'Send comment',
  // Ajustes
  'Ver el tutorial': 'See the tutorial', 'Ver de nuevo la presentación': 'See the introduction again', 'Tamaño de la letra': 'Text size', 'Normal': 'Normal', 'Grande': 'Large', 'Muy grande': 'Very large',
  'Color de la pantalla': 'Screen colour', 'Como el móvil': 'Same as phone', 'Claro': 'Light', 'Oscuro': 'Dark', 'Otras ayudas': 'Other options', 'Más contraste': 'More contrast', 'Quitar animaciones': 'Turn off animations',
  'Elegido': 'Chosen', 'Sí': 'Yes', 'No': 'No', 'Datos de este móvil': 'Data on this phone', 'Tu perfil y los dibujos se guardan solo en este navegador.': 'Your profile and the paintings are saved only in this browser.',
  'Quitar las personas de ejemplo': 'Remove the sample people', '¿Quitar a las personas de ejemplo y sus dibujos?': 'Remove the sample people and their paintings?', 'Sí, quitarlas': 'Yes, remove them', 'Ejemplos quitados.': 'Samples removed.',
  'Borrar todo y empezar de cero': 'Delete everything and start again', 'Se borrarán tu perfil y todos los dibujos de este móvil. ¿Seguro?': 'Your profile and all the paintings on this phone will be deleted. Are you sure?', 'Sí, borrar todo': 'Yes, delete everything',
  // Regalo de bienvenida
  'Ha llegado un regalo': 'A gift has arrived', 'Es para ti y para toda la familia.': 'It is for you and for the whole family.', '¡Felices fiestas, familia!': 'Happy holidays, family!',
  'En estas fechas tan bonitas, lo mejor es estar en familia. Este detalle es para que este año estemos todavía más unidos.': 'At this lovely time of year, the best thing is being with family. This little gift is to bring us even closer this year.',
  'Un dibujo al mes': 'One painting a month', 'Cada mes, la ruleta elige un dibujo de tu libro de mandalas. A toda la familia le sale el mismo.': 'Each month, the wheel picks a drawing from your mandala book. The whole family gets the same one.',
  'Pinta, comparte y comenta': 'Paint, share and comment', 'Hazle una foto a tu dibujo y súbela aquí. Podréis poneros emojis y escribiros algo bonito.': 'Take a photo of your painting and upload it here. You can send each other emojis and kind words.',
  'Querida familia:': 'Dear family,', 'Este año he querido regalaros algo que no se gasta: un ratito juntos cada mes.': 'This year I wanted to give you something that never runs out: a little time together every month.',
  'Da igual si te sales de la línea o si el agua se escapa del dibujo. Lo bonito será ver lo que pinta cada uno y sentir que estamos cerca.': 'It does not matter if you go over the lines or the water runs out of the drawing. The lovely part will be seeing what each of us paints and feeling close.',
  'Feliz Navidad, y que el año nuevo venga lleno de color.': 'Merry Christmas, and may the new year be full of colour.', 'Os quiere,': 'With love,',
  'P. D.: ¿Podéis enviarle el libro a mi tía Urania? Y tía Alba, si puedes, cómpralo tú, que no pude hacer el envío exprés 😅 Y los hombres también estáis invitados a participar.': 'P.S. Could you send the book to my aunt Urania? And Aunt Alba, if you can, please buy it yourself, as I could not do the express delivery 😅 And the men are invited to join in too.',
  'Quitar música': 'Music off', 'Poner música': 'Music on', '¡Qué bonito!': 'How lovely!', 'Abriendo…': 'Opening…', 'Abrir regalo': 'Open gift', 'Pantalla {n} de {total}': 'Screen {n} of {total}',
  'Entrar al club': 'Enter the club', 'Siguiente': 'Next', 'Atrás': 'Back', 'Saltar': 'Skip',
  // Tutorial
  'Gira la ruleta': 'Spin the wheel', 'En «Sorteo», pulsa Girar una vez al mes. A toda la familia le sale el mismo mandala del libro.': 'In “Wheel”, press Spin once a month. The whole family gets the same mandala from the book.',
  'Sube tu dibujo': 'Upload your painting', 'Cuando lo tengas pintado, entra en «Subir», hazle una foto y cuenta algo si te apetece.': 'Once it is painted, go to “Upload”, take a photo and say something if you feel like it.',
  'Pon un emoji': 'Add an emoji', 'Debajo de cada dibujo, pulsa «Reaccionar» y elige un emoji. Si quieres quitarlo, vuelve a tocarlo.': 'Under each painting, press “React” and choose an emoji. To remove it, tap it again.',
  'También debajo del dibujo. Escribe lo que quieras y pulsa «Enviar comentario». Puedes quitar los tuyos.': 'Also under the painting. Write whatever you like and press “Send comment”. You can remove your own.',
  '¡Qué azul más bonito!': 'What a lovely blue!', 'Gracias, me costó un montón': 'Thanks, it took me ages', 'El mío ha salido torcido 😅': 'Mine came out crooked 😅',
  'Mira los perfiles': 'Look at the profiles', 'En «Perfiles», toca un nombre para ver solo sus dibujos. En el tuyo puedes cambiar tu foto y tu apodo.': 'In “Profiles”, tap a name to see only their paintings. In yours you can change your photo and nickname.', 'Tú': 'You', 'Familia': 'Family',
  'Ponla a tu gusto': 'Make it yours', 'En «Ajustes» puedes agrandar la letra, poner la pantalla oscura, cambiar el idioma y volver a ver este tutorial.': 'In “Settings” you can make the text bigger, use a dark screen, change the language and see this tutorial again.', 'Entendido': 'Got it',
  'Instalar en el móvil': 'Install on your phone',
  '¡Lista! Busca «Acuarelas» entre tus aplicaciones y ábrela desde ahí.': 'All set! Look for “Acuarelas” among your apps and open it from there.',
  'En iPhone, abre esta web en Safari, pulsa el botón de compartir y elige «Añadir a pantalla de inicio».': 'On iPhone, open this site in Safari, tap the share button and choose “Add to Home Screen”.',
  'Tu navegador no ofrece instalarla ahora. Mira si «Acuarelas» ya está entre tus aplicaciones. Si no, abre el menú ⋮ del navegador y busca «Instalar» o «Añadir a pantalla de inicio».': 'Your browser is not offering to install it right now. Check whether “Acuarelas” is already among your apps. If not, open your browser’s ⋮ menu and look for “Install” or “Add to Home screen”.'
} as const;
export type Texto = keyof typeof EN;

let idioma: Idioma = 'es';
/** Lo fija App antes de pintar; al cambiarlo se repinta toda la web. */
export const fijarIdioma = (i: Idioma) => { idioma = i; };

export function t(texto: Texto, datos: Record<string, string | number> = {}): string {
  const base: string = idioma === 'en' ? EN[texto] : texto;
  return base.replace(/\{(\w+)\}/g, (_, k) => String(datos[k] ?? ''));
}

const REGION = { es: 'es-ES', en: 'en-GB' };
const unMes = (m: string) => { const [a, n] = m.split('-').map(Number); return new Date(a, n - 1, 1).toLocaleDateString(REGION[idioma], { month: 'long' }); };
/** «marzo», o «diciembre y enero» si el sorteo dura dos meses. */
export const nombreMes = (mes: string) => mesesDe(mes).map(unMes).join(idioma === 'en' ? ' and ' : ' y ');
export const fechaProximo = (mes: string) => (idioma === 'en' ? `1 ${unMes(proximoSorteo(mes))}` : `1 de ${unMes(proximoSorteo(mes))}`);
export const mayus = (x: string) => x.charAt(0).toLocaleUpperCase(idioma) + x.slice(1);
