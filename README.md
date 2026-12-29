# Lit element - Components prebuild

**English** · [Español](README.es.md)

> **Branch `only-frontend`:** the frontend only, without the server: no `api/`, no `server/` and nothing from Firebase.
> `ApiService` stays, ready to call any backend set in `VITE_API_URL`. It is meant to reuse the architecture in other
> platforms (for example a Tauri desktop app or a mobile app) and is kept in sync with
> [`main`](https://github.com/jesusuzcategui/basic-vite/tree/main), which has the full project.

A flat, accessible **design system of Web Components** built with [Lit](https://lit.dev), inspired by
[UIKit 3](https://getuikit.com) and themed with [Catppuccin](https://catppuccin.com) plus seven more palettes. It ships
with a living catalog (`/docs/atomic-design`), a small single-page app shell and an HTTP service (`ApiService`) ready to
talk to any backend.

It is also a practice project: every component is tested, verified in real browsers (Chromium and Firefox) and audited
with Lighthouse on the production build.

- **24 components** organized with atomic design (11 atoms, 5 molecules, 6 organisms, 2 layout), plus form, motion and
  theming helpers.
- **8 color themes** (dark and light), all meeting **WCAG 2.1 AA** contrast, checked by automated tests.
- **Lighthouse 100 / 100 / 100 / 100** (performance, accessibility, best practices, SEO) on every page, mobile and desktop.
- **1103 automated tests** with Vitest.
- **Flat design rules enforced by tests:** no rounded corners, and components only use design tokens.

---

## Table of contents

- [Install as a package](#install-as-a-package)
- [Lighthouse](#lighthouse)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Scripts](#scripts)
- [Project structure](#project-structure)
- [Design system](#design-system)
- [Themes](#themes)
- [Forms and validation](#forms-and-validation)
- [Accessibility](#accessibility)
- [Performance and SEO](#performance-and-seo)
- [API service](#api-service)
- [Testing](#testing)
- [Deployment](#deployment)
- [Roadmap](#roadmap)
- [Author](#author)
- [More documentation](#more-documentation)

---

## Install as a package

This repository is a **development package** published to **GitHub Packages** (GitHub's npm registry): it is
installed with `npm install` from the registry or, with no registry, from git or from a local folder. It is public and
open source (MIT license).

- Repository: <https://github.com/jesusuzcategui/giselo-package-frontend> · License: [MIT](LICENSE)
- Project page (GitHub Pages): <https://jesusuzcategui.github.io/giselo-package-frontend/> — in English by default and in Spanish at <https://jesusuzcategui.github.io/giselo-package-frontend/es.html>

The components are inspired by [UIKit 3](https://getuikit.com); they are an original implementation in Web Components
with Lit, not a copy or a fork.

### Installation

From GitHub Packages (a token with `read:packages` is needed in the `.npmrc`, even for public packages):

```bash
# .npmrc of the consuming project
@jesusuzcategui:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}

npm install @jesusuzcategui/giselo-package-frontend
```

With no registry and no token (the repository is public):

```bash
# Over HTTPS
npm install github:jesusuzcategui/giselo-package-frontend

# Or over SSH, pinning a branch, tag or commit
npm install git+ssh://git@github.com/jesusuzcategui/giselo-package-frontend.git#main

# Or from a local folder (npm creates a symlink: changes show up immediately)
npm install ../giselo-package-frontend
```

`lit` and `@lit/context` are *peer* dependencies: they are installed in the project that consumes the package, so the
app has a single Lit instance.

```bash
npm install lit @lit/context
```

### Usage

```js
import '@jesusuzcategui/giselo-package-frontend';                     // registers the 24 components
import '@jesusuzcategui/giselo-package-frontend/styles/tokens.css';   // design tokens
import '@jesusuzcategui/giselo-package-frontend/styles/themes.css';   // the 8 themes
import '@jesusuzcategui/giselo-package-frontend/icons';               // icons by name (optional)
```

```html
<ui-button variant="primary">Save</ui-button>
```

You can also load a single component, or use the API from JavaScript:

```js
import '@jesusuzcategui/giselo-package-frontend/components/atoms/ui-button.js'; // only <ui-button>
import { notify, setTheme, openModal, ApiService } from '@jesusuzcategui/giselo-package-frontend';
```

| Subpath | What it exposes |
|---|---|
| `@jesusuzcategui/giselo-package-frontend` | Every component and the public API (`src/index.js`) |
| `@jesusuzcategui/giselo-package-frontend/components/*` | A single component (e.g. `components/atoms/ui-button.js`) |
| `@jesusuzcategui/giselo-package-frontend/styles/*` | `tokens.css`, `themes.css`, `shared.js` and `breakpoints.js` |
| `@jesusuzcategui/giselo-package-frontend/icons` | Registers the default icon set (41 Lucide icons) |
| `@jesusuzcategui/giselo-package-frontend/icons/registry` and `/icons/lucide` | `registerIcons` and individual Lucide icons |
| `@jesusuzcategui/giselo-package-frontend/services/*`, `/controllers/*`, `/utils/*` | Themes, `ApiService`, controllers and utilities |

Keep in mind:

- The package ships as **ESM source code**: the consuming project needs a bundler (Vite) that resolves `lit` and the CSS files.
- The system typeface is optional: install it in your project (`npm install @fontsource-variable/geist`) and import it.
- The documentation app (`index.html`, `src/app-container.js`, `src/pages/`, `src/seo/`) is not part of the public API: it is the catalog used to develop the package.
- There is an agent skill in `.agents/skills/giselo-package-frontend/` (installation, per-component API and guides), with the reference generated from the code (`npm run skill:reference`).

### Astro

```js
// astro.config.mjs
import giseloPackageFrontend from '@jesusuzcategui/giselo-package-frontend/astro';

export default defineConfig({
  integrations: [giseloPackageFrontend({ theme: 'latte', icons: true })],
});
```

The integration injects into every page the base styles, the package module and, with `theme`, the theme before
painting. The types of the `ui-*` tags are enabled with `/// <reference types="@jesusuzcategui/giselo-package-frontend/astro/types" />`
in `src/env.d.ts`. Since Astro only writes attributes, properties that carry data go as JSON in the attribute with the
same name (`options` on `ui-select`, `icon` on `ui-icon`) and events are listened to from a `<script>`.

If you only want some components, pass `script: false` and import in each page what it uses:

```astro
<script>
  import '@jesusuzcategui/giselo-package-frontend/components/atoms/ui-button.js';
  import '@jesusuzcategui/giselo-package-frontend/components/organisms/ui-modal.js';
</script>
```

Each file registers its own custom element and pulls in what it needs; the package entry (`@jesusuzcategui/giselo-package-frontend`)
registers all 24. The example in the repository has both pages: `index.astro` (whole package) and `about.astro`
(selective imports, which checks with `customElements.get()` what got registered).

Full example in the repository: `astro/example/` (`npm install && npm run dev`).

---

## Lighthouse

Audited on the **production build** (`npm run build && npm run preview`).

| Page | Performance | Accessibility | Best practices | SEO |
|---|---|---|---|---|
| `/` (mobile and desktop) | 100 | 100 | 100 | 100 |
| `/docs` (mobile and desktop) | 100 | 100 | 100 | 100 |
| `/docs/atomic-design` (mobile and desktop) | 100 | 100 | 100 | 100 |

Accessibility is 100 in **all 8 themes** of the catalog.

### How to reproduce

```bash
npm run build
npm run preview          # http://localhost:4173
# then run Lighthouse on http://localhost:4173 (Chrome DevTools → Lighthouse, or the CLI)
```

> **Do not audit the development server** (`npm run dev` or `vercel dev`). It serves unminified, unbundled modules plus
> the Vite DevTools (several MB) and gives misleading scores. A theme can be audited with `?theme=<id>`, for example
> `http://localhost:4173/docs/atomic-design?theme=nord`.

---

## Tech stack

| Area | Technology |
|---|---|
| Components | [Lit 3](https://lit.dev) (Web Components, Shadow DOM, no decorators) |
| State and DI | [`@lit/task`](https://lit.dev/docs/data/task/) (async states), [`@lit/context`](https://lit.dev/docs/data/context/) (dependency injection) |
| Routing | [`@lit-labs/router`](https://www.npmjs.com/package/@lit-labs/router) |
| Icons | [Lucide](https://lucide.dev) (imported icon by icon) |
| Font | [Geist](https://vercel.com/font) variable (`@fontsource-variable/geist`) |
| HTTP | [axios](https://axios-http.com) behind an `ApiService` |
| Build | [Vite 8](https://vite.dev) + two small custom plugins (`vite-plugins/`) |
| Styles | Plain CSS with custom properties (design tokens). No CSS framework |
| Testing | [Vitest 5](https://vitest.dev) + [happy-dom](https://github.com/capricorn86/happy-dom) |

---

## Getting started

### Requirements

- **Node.js 24 or newer** (developed with Node 26) and npm. The example app's router uses `URLPattern`, which Node 22 does not have.

### Install and run

```bash
npm install
npm run dev              # http://localhost:5173
```

The catalog lives at `/docs/atomic-design`. Without a backend, the home page shows the API as "not available", which is
expected.

### Connecting to a backend

`ApiService` calls `/api` on the same origin by default. To use another backend, set its URL in `.env.local`
(git-ignored) or in the environment of your build:

```bash
VITE_API_URL=https://api.example.com
```

| Variable | Used by | Description |
|---|---|---|
| `VITE_API_URL` | `ApiService` | Optional. Base URL of the backend. Default: `/api` |
| `VITE_SITE_URL` | Build | Optional. Public URL used for canonical, Open Graph and sitemap. On Vercel it is taken from `VERCEL_PROJECT_PRODUCTION_URL` automatically |

---

## Scripts

| Script | What it does |
|---|---|
| `npm run dev` | Vite development server |
| `npm run build` | Production build into `dist/` (one HTML per route, sitemap and robots included) |
| `npm run preview` | Serves `dist/` at `http://localhost:4173` |
| `npm test` | All the tests, once (same as `npm run test:unit`) |
| `npm run test:watch` | Vitest in watch mode |
| `npm run test:unit` | All the tests, once |
| `npm run site:dev` | Development server of the project page (`site/`) |
| `npm run site:build` | Page build into `site/dist/` (what GitHub Pages publishes) |
| `npm run site:preview` | Serves `site/dist/` |
| `npm run skill:reference` | Regenerates the component reference of the agent skill (`.agents/skills/`) |
| `npm run astro:types` | Regenerates `astro/types.d.ts` (attributes of the `ui-*` tags for Astro) |
| `npm run astro:example:dev` | Development server of the Astro example (`astro/example/`) |
| `npm run astro:example:build` | Build of the Astro example |
| `npm run astro:example:check` | Type-checks the templates of the example (`astro check`) |

---

## Project structure

```
.
├── src/
│   ├── main.js               Entry point: imports app-container
│   ├── index.js              Public API of the package (registers the components and exports them)
│   ├── app-container.js      App shell: navbar, mobile drawer, router, ApiService, route metadata
│   ├── pages/                home-page, docs-page, atomic-design-page (the catalog)
│   ├── components/
│   │   ├── atoms/            ui-heading, ui-text, ui-display, ui-icon, ui-button, ui-input,
│   │   │                     ui-checkbox, ui-switch, ui-radio, ui-image, ui-skeleton
│   │   ├── molecules/        ui-select, ui-radio-group, ui-navbar-item, ui-skeleton-group, ui-code-block
│   │   ├── organisms/        ui-card, ui-carousel, ui-drawer, ui-modal, ui-navbar, ui-notification,
│   │   │                     dialog-base (shared by drawer and modal), modal-service (JS modals)
│   │   ├── layout/           ui-container, ui-grid
│   │   ├── field.js          Required mark, help and error for form fields
│   │   └── form-validation.js validateForm, clearErrorsOnInput
│   ├── controllers/          drag-scroll, scroll-stops, motion, toggle (data-ui-toggle)
│   ├── services/             api-service (+ api-error, api-context), theme
│   ├── icons/                lucide.js (icon by icon), registry, index (icons available by name)
│   ├── seo/                  pages.js (metadata per route), meta.js (tags)
│   ├── utils/                escape.js (text for HTML/XML attributes)
│   ├── styles/               tokens.css, themes.css, shared.js, breakpoints.js
│   └── style.css             Global entry (font, tokens, themes, base)
├── site/                     Project page (GitHub Pages): presentation, catalog and documentation
├── .agents/skills/           Agent skill: how to use the package (SKILL.md + generated references)
├── astro/                    Astro layer: integration, generated types and a minimal example
├── scripts/                  generate-reference.mjs (skill), generate-astro-types.mjs (Astro types)
├── vite-plugins/             inline-css.js, seo-pages.js
├── public/                   og-image.png, sample images
├── test/                     Mirrors src/ (plus design rules, SEO, build plugins, Vercel config)
├── index.html                Entry HTML (applies the saved theme before painting)
├── vite.config.js
└── vercel.json               Rewrites per route + SPA fallback
```

---

## Design system

### Principles

- **Flat and square.** Inspired by UIKit 3: solid colors, 1px borders, no shadows and **no rounded corners**
  (`--ui-radius: 0`). The only round shapes are clip-paths (circular images and avatar skeletons).
- **Design tokens.** Components only use semantic tokens (`--ui-primary`, `--ui-text`, `--ui-surface`…), never palette
  colors directly. Themes redefine those tokens.
- **Atomic design.** Atoms → molecules → organisms, plus layout primitives.
- **Native platform first.** `<dialog>` for overlays, form-associated custom elements (`ElementInternals`) for form
  fields, CSS scroll-snap and `::scroll-button` / `::scroll-marker` for the carousel.
- **Thin icons.** Lucide with a fixed 1px stroke that does not grow with the icon size, and square line caps.

### Components

**Atoms**

| Component | What it is | Main API |
|---|---|---|
| `ui-heading` | Semantic heading h1–h6 | `level` |
| `ui-text` | Paragraph | `variant`: default, lead, meta, small, muted |
| `ui-display` | Large, light headline (UIKit `uk-heading-*`) | `size`: small…2xlarge (responsive), `level` |
| `ui-icon` | Lucide icon | `name`, `.icon` or `icon` (JSON), `size`, `label` |
| `ui-button` | Button | `variant`: default, primary, secondary, danger, text · `size` · `text-case` · `type`: submit/reset · `label` · `data-ui-toggle` |
| `ui-input` | Text field (form-associated) | `label`, `type`, `required`, `help`, `error`, `hide-label` |
| `ui-checkbox`, `ui-switch` | On/off controls (form-associated) | `checked`, `value`, `required`, `indeterminate` (checkbox), `help`, `error` |
| `ui-radio` | Radio option (inside `ui-radio-group`) | `value`, `disabled` |
| `ui-image` | Image | `ratio`, `fit`, `shape` (circle, diamond, hexagon, triangle), `overlay` (dark, gradient), caption slot, lazy loading |
| `ui-skeleton` | Loading placeholder | `variant`: text, heading, image, circle, button, input · `lines` · `ratio` · `size` |

**Molecules**

| Component | What it is | Main API |
|---|---|---|
| `ui-select` | Custom select with optional search (no native `<select>`) | `.options` or `options` (JSON), `searchable`, `required`, `help`, `error` |
| `ui-radio-group` | Group of radios (form-associated) | `name`, `value`, `label`, `inline`, `required` |
| `ui-navbar-item` | Navbar link, action or dropdown | `href`, `active`, children with `slot="dropdown"` |
| `ui-skeleton-group` | Ready-made skeletons, announced once | `preset`: card, form, media, list · `count` · `label` |
| `ui-code-block` | Code block with a copy button (documentation) | `.code`, `language`, `copy-label`, `copied-label`, `code-label` · `ui-copy` event |

**Organisms**

| Component | What it is | Main API |
|---|---|---|
| `ui-card` | Card | `variant`: default, primary, secondary · `size` · `hover` · slots media, header, footer |
| `ui-carousel` | Carousel, slideshow or "one and a peek" | `per-view` (1–6, responsive), `peek`, `navigation`, `gap` |
| `ui-drawer` | Off-canvas panel (UIKit offcanvas) | `mode`: slide, push, reveal, none · `flip` · `overlay` · `show()`, `hide()`, `toggle()` |
| `ui-modal` | Modal dialog | `size`: default (600px), large (1200px), full · `alert` · `show()`, `hide()`, `toggle()` |
| `ui-navbar` | Navigation bar | slots logo, left, center, right · `transparent`: light, dark · `sticky` · `drawer` (mobile menu) |
| `ui-notification` | Toast | created with `notify()`; `closeAll()` |

**Layout**

| Component | What it is | Main API |
|---|---|---|
| `ui-container` | Centered container (UIKit sizes) | `size`: xsmall…xlarge, full · `flush` |
| `ui-grid` | Responsive 12-column grid | `columns` (1–6) and `span` (1–12) on children, both with `-s`, `-m`, `-l`, `-xl` breakpoints · `gap` |

Drawer and modal share the same API and events through `DialogBase`: `ui-before-show` (cancelable), `ui-shown`,
`ui-before-hide` (cancelable, with `detail.reason`) and `ui-hidden`.

### Examples

```html
<!-- Open a modal from any button, with no JavaScript -->
<ui-button variant="primary" data-ui-toggle="welcome">Open</ui-button>

<ui-modal id="welcome" size="large">
  <ui-heading slot="header" level="2">Welcome</ui-heading>
  <ui-text>Content</ui-text>
  <div slot="footer"><ui-button data-ui-toggle="welcome">Close</ui-button></div>
</ui-modal>
```

```js
import { confirmModal } from './src/components/organisms/modal-service.js';
import { notify } from './src/components/organisms/ui-notification.js';

if (await confirmModal({ title: 'Delete', message: 'Are you sure?', danger: true })) {
  const toast = notify({ message: 'Deleted', status: 'success' });
  toast.closed.then((reason) => console.log('closed by', reason)); // timeout | button | escape | api
}
```

Every component, with its variants and code, is in the catalog at **`/docs/atomic-design`**.

---

## Themes

| Theme | Type | Accent |
|---|---|---|
| Catppuccin Mocha (default) | dark | blue |
| Catppuccin Latte | light | blue |
| Dracula | dark | purple |
| Gruvbox | dark | yellow |
| Everforest | dark | green |
| Nord | dark | frost blue |
| Tokyo Night | dark | blue |
| green-clear | light | Mocha green, on Latte neutrals |

- **Switch it** with the selector at the top of the catalog, from code with `setTheme('nord')`
  (`src/services/theme.js`), or with `?theme=nord` in the URL.
- **Persisted** in `localStorage` and applied **before the first paint** by a tiny script in `index.html` (no flash).
- **Only colors change.** Each theme is a block in `src/styles/themes.css` that redefines the semantic tokens.
- **Light themes stay accessible:** accents have a fill version (`--ui-primary`) and a text version
  (`--ui-primary-text`), and every fill has its own readable text color (`--ui-on-primary`…).

**Adding a theme:** add a block to `src/styles/themes.css`, an entry to `THEMES` in `src/services/theme.js` and its id to
the list in `index.html`. Tests fail if the three lists differ, if a token is missing or if any color combination is
below WCAG AA.

---

## Forms and validation

- Fields are **form-associated custom elements**: they submit their value with `name`, honor `required`, reset with
  `form.reset()` and work inside a native `<form>`.
- **Required** fields show a visual `*`, hidden from screen readers. The field itself is announced as required.
- **`help`** (or `slot="help"` for rich content) adds help text below the field, linked with `aria-describedby`.
- **`error`** shows a message with an icon and a red border, sets `aria-invalid` and is announced through an
  `aria-live` region.
- **`validateForm(form)`** writes a message next to each invalid field from its validity state, focuses the first one
  and returns whether the form is valid. **`clearErrorsOnInput(form)`** removes each error as soon as the field is fixed.

```html
<form novalidate>
  <ui-input name="email" label="Email" type="email" required help="We will only use it for account updates."></ui-input>
  <ui-select name="country" label="Country" searchable required></ui-select>
  <ui-button type="submit" variant="primary">Send</ui-button>
</form>
```

```js
import { validateForm, clearErrorsOnInput } from './src/components/form-validation.js';

clearErrorsOnInput(form);
form.addEventListener('submit', (event) => {
  event.preventDefault();
  if (validateForm(form)) send(new FormData(form));
});
```

---

## Accessibility

Accessibility is checked by **tests** and verified in **real browsers**.

- **Contrast, WCAG 2.1 AA, in all 8 themes.** Tests compute the real colors of every theme: text ≥ 4.5:1 on backgrounds,
  surfaces and muted areas; text on every color fill ≥ 4.5:1, also on hover; form field borders ≥ 3:1 (1.4.11).
- **Visible focus** everywhere, including fields with errors (2.4.7).
- **Keyboard support:** select (arrows, Home/End, Enter, Space, Escape, type-ahead), radio group (arrows with roving
  tabindex), navbar dropdowns, carousel, drawer and modal (focus trap, Escape, focus returns to the opener).
- **Correct roles and names:** `dialog` / `alertdialog`, `combobox` + `listbox`, `radiogroup`, `switch`, `status` /
  `alert` for notifications, labelled fields.
- **Decorative pieces are hidden** from screen readers (icons without `label`, skeletons). Loading is announced once.
- **Reduced motion** is respected by every animation.
- **`lang="es"`** on the document, matching the content.
- **Workaround for a Chromium bug:** the native carousel dots (`::scroll-marker`) could receive focus behind an open
  modal. They are hidden while a modal or drawer is open.

---

## Performance and SEO

- **No render-blocking CSS:** the global CSS is inlined into the HTML at build time, and the main font is preloaded
  (`vite-plugins/inline-css.js`).
- **Lazy routes:** the docs pages are separate chunks.
- **Progressive catalog:** `/docs/atomic-design` renders two sections first and the rest in idle time. Total blocking
  time is 0 ms on mobile.
- **No layout shift** (CLS 0). Skeletons have the same size as the content they replace.
- **Icons imported one by one**, so only the icons that are used end up in the bundle.
- **Metadata per route in the HTML** (`vite-plugins/seo-pages.js`): title, description, canonical, Open Graph and
  Twitter cards. Social crawlers do not run JavaScript, so the tags are written at build time, and the router updates
  them while navigating. `sitemap.xml` and `robots.txt` are generated too.
- **Open Graph image:** `public/og-image.png` (1200×630).

Route metadata lives in a single file: `src/seo/pages.js`.

---

## API service

`ApiService` (`src/services/api-service.js`) wraps axios with async/await and is injected in the whole app with
`@lit/context`.

- **Base URL:** the `baseURL` option, otherwise `VITE_API_URL`, otherwise `/api`.
- **Methods:** `get`, `post`, `put` and `delete`. They resolve with the response data and accept an axios config as the
  last argument (for example `{ signal }` to cancel).
- **Errors:** every error becomes an `ApiError` with `message` and `status` (0 for network errors and cancellations).

```js
const api = new ApiService({ baseURL: 'https://api.example.com' });
const tasks = await api.get('/tasks', { signal });
```

---

## Testing

```bash
npm run test:unit          # 1103 tests, no network
```

| Area | Tests |
|---|---|
| Design rules and accessibility (radius, tokens, contrast in 8 themes, icon imports) | 286 |
| Atoms | 138 |
| Organisms | 115 |
| Molecules | 87 |
| Fields and form validation | 56 |
| SEO, build plugins and Vercel config | 55 |
| Controllers (drag, scroll stops, motion) | 41 |
| Services (API, theme) | 27 |
| App shell, pages and example component | 25 |
| Layout | 13 |
| Test setup (the `ElementInternals` fake) | 4 |
| Package (`exports`, registered components) | 42 |
| Project page (`site/`: two-language catalog, generated API, themes) | 125 |
| Agent skill (two languages, documented components, up-to-date references) | 54 |
| Astro layer (generated types, integration, example) | 35 |
| **Total** | **1103** |

How the code is tested:

- **Unit tests in happy-dom.** happy-dom does not implement `ElementInternals`, so `test/setup/element-internals.js`
  provides a fake one to test form participation. It rejects what a browser rejects (a message with no failing flag,
  `customError` without a message, a missing anchor).
- **Mutation testing, done by hand.** Key logic was broken on purpose (focus, keyboard, contrast, timers, routing…) to
  check that a test fails each time.
- **Real-browser checks.** Behavior that happy-dom cannot reproduce (layout, top layer, focus, scroll-snap, CSS
  carousel, swipe and drag) was verified in Chromium and Firefox with `puppeteer-core`. Those scripts are not part of
  the repository.
- **Lighthouse** on the production build, in every theme for accessibility.

---

## Deployment

The frontend is a static site. It is ready for **Vercel**:

- `vercel.json` rewrites each documented route to its HTML (`/docs` → `/docs.html`), so every URL gets its own metadata,
  and sends any other route to the SPA. `/api/*` is excluded. `trailingSlash: false` redirects `/docs/` to `/docs`.
- `cleanUrls` is **not** used on purpose: it also redirects Vite's internal `.html` requests and breaks `vercel dev`
  (a test guards this).
- If the backend lives on another domain, set `VITE_API_URL` in the Vercel project.

---

## Roadmap

- This branch is updated by merging `main` whenever the components change (`git merge main`).
- Building the actual application on top of the design system.

---

## Author

**Jesus Uzcategui** — <https://jesusuzcategui.com>

- TikTok: [@seniorjesusuzcategui](https://www.tiktok.com/@seniorjesusuzcategui)
- Instagram: [@seniorjesusuzcategui](https://www.instagram.com/seniorjesusuzcategui)
- Facebook: [facebook.com/seniorjesusuzcategui](https://www.facebook.com/seniorjesusuzcategui)
- YouTube: [@seniorjesusuzcategui](https://www.youtube.com/@seniorjesusuzcategui)

---

## More documentation

- The living catalog: `/docs/atomic-design`.
