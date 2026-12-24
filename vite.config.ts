import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Rutas relativas: funciona en usuario.github.io/AcuarelasFamiliales sin configurar nada más
export default defineConfig({ base: './', plugins: [react()] });
