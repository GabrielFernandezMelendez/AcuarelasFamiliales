import type { Club } from '../dominio/club';

export type Tema = 'auto' | 'claro' | 'oscuro';
export type Idioma = 'es' | 'en';
export interface Ajustes { idioma: Idioma; tema: Tema; letra: 0 | 1 | 2; contraste: boolean; quieto: boolean }
export const ajustesIniciales: Ajustes = { idioma: 'es', tema: 'auto', letra: 0, contraste: false, quieto: false };

/**
 * Dónde viven las listas del club. Hoy es este navegador; si un día se quieren
 * compartir entre móviles, basta con otro adaptador que cumpla este contrato.
 */
export interface AlmacenClub { leer(): Promise<Club | null>; guardar(c: Club): Promise<void>; borrar(): Promise<void> }

/** Quién soy en este navegador y cómo quiero ver la web. */
export interface AlmacenPerfil {
  miId(): string | null; ponerMiId(id: string | null): void;
  regaloAbierto(): boolean; ponerRegaloAbierto(v: boolean): void;
  ajustes(): Ajustes; ponerAjustes(a: Ajustes): void;
}
