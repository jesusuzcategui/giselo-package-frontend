---
name: giselo-package-frontend
description: "Cómo construir interfaces con el paquete @jesusuzcategui/giselo-package-frontend (Web Components con Lit): instalación, imports, API de los 24 componentes ui-*, temas, formularios, iconos, modales, notificaciones y bloques de código. Úsala al crear o modificar UI con este paquete, al escribir ejemplos de su uso o al responder dudas sobre sus componentes. Versión en inglés: SKILL.md."
---

# giselo-package-frontend

Paquete de Web Components hechos con Lit 3: 24 componentes `ui-*` (átomos, moléculas, organismos y layout), 8 temas
de color que cumplen WCAG 2.1 AA y utilidades de formularios, iconos, animación y HTTP. Se instala desde git o desde
una carpeta local. Se publica en GitHub Packages (scope `@jesusuzcategui`), así que instalarlo pide un token con
`read:packages`; el repositorio es público y con licencia MIT, así que `npm install github:jesusuzcategui/giselo-package-frontend`
funciona sin credenciales.

Catálogo en vivo y documentación: <https://jesusuzcategui.github.io/giselo-package-frontend/>
Repositorio: <https://github.com/jesusuzcategui/giselo-package-frontend>

## Idioma

Esta skill está en inglés por defecto. La versión en español vive junto a ella, con la misma estructura:

| Inglés (por defecto) | Español |
|---|---|
| `SKILL.md` | `SKILL.es.md` |
| `references/components.md` | `references/components.es.md` |
| `references/guides.md` | `references/guides.es.md` |

Lee los archivos en el idioma de la petición del usuario (los archivos en español cuando el usuario escriba en español).

## Antes de escribir código

- `references/components.es.md`: API de cada componente (atributos, tipos, valores por defecto, slots, eventos y
  métodos). Está generada a partir del código: lo que no aparece ahí, no existe.
- `references/guides.es.md`: instalación, subrutas de `exports`, temas, formularios, iconos, modales, notificaciones,
  `ApiService` y bloques de código.

Lee solo la parte que necesites; no cargues los dos archivos completos si la tarea es concreta.

## Instalación

```bash
# .npmrc del proyecto que lo consume (token con read:packages):
#   @jesusuzcategui:registry=https://npm.pkg.github.com
#   //npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}
npm install @jesusuzcategui/giselo-package-frontend
npm install lit @lit/context   # peer: una sola instancia de Lit en la app

# sin registro ni token (el repositorio es público):
# npm install github:jesusuzcategui/giselo-package-frontend
```

```js
import '@jesusuzcategui/giselo-package-frontend';                     // registra los 24 componentes
import '@jesusuzcategui/giselo-package-frontend/styles/tokens.css';   // tokens de diseño
import '@jesusuzcategui/giselo-package-frontend/styles/themes.css';   // los 8 temas
import '@jesusuzcategui/giselo-package-frontend/icons';               // iconos por nombre (opcional)
```

```html
<ui-button variant="primary">Guardar</ui-button>
```

El paquete se distribuye como código fuente ESM: la app necesita un bundler (Vite) que resuelva `lit` y los CSS.

## Reglas que no se deben romper

1. **Estilos base aparte.** Sin `styles/tokens.css` y `styles/themes.css` los componentes no tienen color ni espaciado.
2. **Un solo Lit.** `lit` y `@lit/context` son dependencias *peer*; no las dupliques ni las fijes dentro del paquete.
3. **Flat.** Sin bordes redondeados: `border-radius: var(--ui-radius)` (vale 0). En tu CSS usa tokens `--ui-*`, nunca
   la paleta cruda (`--color-mocha-*`).
4. **Booleanos.** Se activan poniéndolos (`disabled`, `required`). Los que son `true` por defecto se apagan con
   `="false"`: `bg-close`, `esc-close`, `close-button`, `closable`.
5. **Propiedades, no atributos.** `.options` (`ui-select`), `.icon` (`ui-icon`) y `.code` (`ui-code-block`) se asignan
   como propiedad: `element.options = [...]`.
6. **Iconos.** `<ui-icon name="…">` solo funciona si el icono está registrado (`import '@jesusuzcategui/giselo-package-frontend/icons'`
   o `registerIcons`). Nunca importes `lucide` entero: usa `@jesusuzcategui/giselo-package-frontend/icons/lucide`.
7. **Accesibilidad.** Los campos llevan `label` (`hide-label` lo oculta a la vista); `error` marca el campo como
   inválido; un botón con solo icono necesita `label`; un `ui-icon` con `label` se anuncia como imagen y sin él es
   decorativo.
8. **Diálogos.** `ui-modal` y `ui-drawer` se abren con un botón `data-ui-toggle="id"`, con `show()` / `toggle()` o,
   sin escribir HTML, con `openModal` / `confirmModal` / `alertModal`. Eventos: `ui-before-show`, `ui-shown`,
   `ui-before-hide`, `ui-hidden`.
9. **Tema.** El del paquete por defecto es `mocha` (oscuro). Se cambia con `setTheme(id)` o con
   `<html data-theme="id">`; los ids están en `THEMES`.
10. **Idioma.** Escribe los ejemplos y las explicaciones en el idioma que esté usando el usuario.

## Mantener la skill al día

Si cambias un componente o `site/catalog.*.js`, regenera las referencias (en los dos idiomas):

```bash
npm run skill:reference
```

Un test (`test/skill.test.js`) falla si `references/components.md` o `references/components.es.md` no coinciden con el
código.
