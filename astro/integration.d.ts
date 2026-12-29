import type { AstroIntegration } from 'astro';

export interface GiseloOptions {
  /** Inyecta tokens.css y themes.css en todas las páginas. Por defecto, true. */
  styles?: boolean;
  /** Inyecta `import '@jesusuzcategui/giselo-package-frontend'` (registra los componentes). Por defecto, true. */
  script?: boolean;
  /** Inyecta además el conjunto de iconos por defecto (`<ui-icon name="…">`). Por defecto, false. */
  icons?: boolean;
  /** Tema por defecto: inyecta un script inline que lo aplica antes de pintar. Sin valor, no se inyecta nada. */
  theme?: string;
}

export default function giseloPackageFrontend(options?: GiseloOptions): AstroIntegration;
