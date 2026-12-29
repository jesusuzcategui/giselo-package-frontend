import { defineConfig } from 'astro/config';
import giseloPackageFrontend from '@jesusuzcategui/giselo-package-frontend/astro';

// La integración inyecta los estilos base (tokens y temas) y, con `theme`, el tema antes de pintar.
// Con `script: false` no registra el paquete entero: cada página importa solo lo que usa
// (index.astro importa la entrada principal; about.astro, solo algunos componentes).
export default defineConfig({
  integrations: [giseloPackageFrontend({ theme: 'latte', script: false })],
});
