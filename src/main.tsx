import { createRoot } from 'react-dom/client';
import '@fontsource/atkinson-hyperlegible/latin-400.css';
import '@fontsource/atkinson-hyperlegible/latin-700.css';
import '@fontsource/averia-serif-libre/latin-700.css';
import '@fontsource/parisienne/latin-400.css';
import './estilos.css';
import './bienvenida.css';
import App from './App';

createRoot(document.getElementById('raiz')!).render(<App />);
