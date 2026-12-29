# Usage guides

## `exports` subpaths

| Subpath | What it exposes |
|---|---|
| `@jesusuzcategui/giselo-package-frontend` | Every component and the public API (`src/index.js`) |
| `@jesusuzcategui/giselo-package-frontend/components/*` | A single component (e.g. `components/atoms/ui-button.js`) |
| `@jesusuzcategui/giselo-package-frontend/styles/*` | `tokens.css`, `themes.css`, `shared.js`, `breakpoints.js` |
| `@jesusuzcategui/giselo-package-frontend/icons` | Registers the default icon set (41 Lucide icons) |
| `@jesusuzcategui/giselo-package-frontend/icons/registry` and `/icons/lucide` | `registerIcons` and individual Lucide icons |
| `@jesusuzcategui/giselo-package-frontend/services/*`, `/controllers/*`, `/utils/*` | Themes, `ApiService`, controllers and utilities |

Loading a single component (`import '@jesusuzcategui/giselo-package-frontend/components/atoms/ui-button.js'`) registers only that custom
element: lighter than importing the whole package.

## Themes

Eight themes: `mocha` (dark, the default), `latte`, `dracula`, `gruvbox`, `everforest`, `nord`, `tokyo-night` and
`green-clear`. They only change the semantic `--ui-*` tokens.

```js
import { setTheme, getTheme, THEMES } from '@jesusuzcategui/giselo-package-frontend';

setTheme('nord');   // applies the theme, saves it in localStorage and emits `ui-theme-change` on window
getTheme();         // id of the applied theme
```

```html
<!-- no JavaScript, before painting -->
<html data-theme="latte">
```

To avoid a flash of the default theme, apply the saved theme in an inline `<script>` in the `<head>`.

## Forms and validation

`ui-input`, `ui-select`, `ui-checkbox`, `ui-switch` and `ui-radio-group` take part in the form like their native
counterparts: they submit their value with `name`, honor `required` and `disabled` (also through an ancestor
`<fieldset disabled>`) and are cleared by `form.reset()`. They emit `change` (bubbles).

```html
<form novalidate @submit=${onSubmit}>
  <ui-input label="Email" name="email" type="email" required help="We will write to you here"></ui-input>
  <ui-select label="Country" name="country" searchable .options=${countries}></ui-select>
  <ui-checkbox name="terms" required>I accept the terms</ui-checkbox>
  <ui-button type="submit" variant="primary">Send</ui-button>
</form>
```

```js
import { validateForm, clearErrorsOnInput } from '@jesusuzcategui/giselo-package-frontend';

function onSubmit(event) {
  event.preventDefault();
  if (validateForm(event.target)) send();
}

clearErrorsOnInput(form); // clears the error of a field as soon as it is fixed
```

Every field accepts `help` (or rich content with `slot="help"`) and `error` (message; while it has text, the field is
invalid). `hide-label` hides the label visually and keeps it for screen readers.

## Icons

```js
import '@jesusuzcategui/giselo-package-frontend/icons'; // default set: <ui-icon name="search">

import { registerIcons } from '@jesusuzcategui/giselo-package-frontend';
import { Search } from '@jesusuzcategui/giselo-package-frontend/icons/lucide';
registerIcons({ search: Search });
```

```html
<ui-icon name="search"></ui-icon>                  <!-- decorative -->
<ui-icon name="trash-2" label="Delete"></ui-icon>  <!-- accessible image -->
<ui-icon .icon=${Search} size="24"></ui-icon>      <!-- by property -->
```

## Modals, drawers and notifications

```html
<ui-button data-ui-toggle="notice" variant="primary">Open</ui-button>
<ui-modal id="notice" size="large">
  <ui-heading slot="header" level="2">Title</ui-heading>
  Content
  <div slot="footer"><ui-button data-ui-toggle="notice">Close</ui-button></div>
</ui-modal>
```

```js
import { openModal, confirmModal, alertModal, notify, closeAll } from '@jesusuzcategui/giselo-package-frontend';

if (await confirmModal({ title: 'Delete', message: 'Are you sure?', danger: true })) {
  const notice = notify({ message: 'Deleted', status: 'success' }); // status: default | primary | success | warning | danger
  notice.closed.then((reason) => console.log('closed by', reason));  // timeout | button | escape | api
}

await alertModal({ title: 'Saved', message: 'Your changes were saved.' });
const value = await openModal({ title: '…', message: '…', buttons: [{ label: 'Yes', value: 'yes' }] });
await closeAll('group'); // closes the notifications of a group
```

`ui-modal` and `ui-drawer` API: `show()`, `hide(reason?)` and `toggle()` return a promise (`false` when a
`ui-before-show` / `ui-before-hide` event cancelled the operation). The text of `message` is inserted as text, never as
HTML.

## Toasts

`notify()` creates the `ui-notification-stack` it needs (`position`: `top-left`, `top-center`, `top-right`,
`bottom-left`, `bottom-center`, `bottom-right`). The timer pauses with the mouse over it or with the focus inside.

## ApiService (optional utility)

```js
import { ApiService, ApiError, apiContext } from '@jesusuzcategui/giselo-package-frontend';

const api = new ApiService({ baseURL: 'https://api.example.com' }); // default: VITE_API_URL or '/api'
const user = await api.get('/users/1');
await api.post('/users', { name: 'Ana' });
```

`ApiError` carries `status` (0 when there was no response or the request was cancelled) and `cause` with the original
error. `apiContext` is the `@lit/context` key used to share one instance through the component tree.

## Code blocks

```js
import { html } from 'lit';

html`<ui-code-block language="html" .code=${'<ui-button>Save</ui-button>'}></ui-code-block>`;
```

The code is shown as text and is never interpreted as HTML. It can also be written inside the tag
(`<ui-code-block language="html">&lt;ui-button&gt;…&lt;/ui-button&gt;</ui-code-block>`): there is no slot, so it is not
painted twice. It emits `ui-copy` (with `detail.code`) after copying. Labels are configurable: `copy-label`,
`copied-label` and `code-label`.

## Layout

```html
<ui-container size="large">
  <ui-grid columns="1" columns-m="2" columns-l="4" gap="small">
    <ui-card>…</ui-card>
  </ui-grid>
</ui-container>
```

`ui-container`: `size` `xsmall | small | default | large | xlarge | full`, `flush`. `ui-grid`: the `columns` shortcut
(1–6) for equal children or `span` (1–12) on each child; both with `-s`, `-m`, `-l`, `-xl` variants (breakpoints 640,
960, 1200 and 1600 px).

## Accessibility and design

- Every theme meets WCAG 2.1 AA (text ≥ 4.5:1, field borders ≥ 3:1), checked by tests.
- The visible focus uses `--ui-focus-ring`; do not remove it with `outline: none`.
- `ui-skeleton` is decorative: to announce loading, group the pieces in `ui-skeleton-group` or mark the container with
  `aria-busy`.
- `ui-carousel` needs a `label` (accessible name).
- Respect `prefers-reduced-motion`: the motion controllers (`play`, `finished`) take it into account.

## Astro

```js
// astro.config.mjs
import { defineConfig } from 'astro/config';
import giseloPackageFrontend from '@jesusuzcategui/giselo-package-frontend/astro';

export default defineConfig({
  integrations: [giseloPackageFrontend({ theme: 'latte', icons: true })],
});
```

The integration injects into every page the base styles (`tokens.css` and `themes.css`, as a `<style>` in the
`<head>`), the package module and, with `theme`, a script that applies the theme before painting. `icons: true` also
registers the icons by name.

With `script: false` the integration registers nothing: each page imports only what it uses, with deep paths
(`@jesusuzcategui/giselo-package-frontend/components/atoms/ui-button.js`). Each file registers its own custom element and pulls in what
it needs; the package entry registers all 24. For a single icon, `registerIcons({ search: Search })` is better than
`icons: true`.

```ts
// src/env.d.ts
/// <reference types="@jesusuzcategui/giselo-package-frontend/astro/types" />
```

Astro only writes attributes, so:

- properties that carry data go as JSON in the attribute with the same name: `options='[{"value":"ve","label":"Venezuela"}]'`
  (`ui-select`) and `icon='[["path",{"d":"…"}]]'` (`ui-icon`); `code` is already an attribute on `ui-code-block`.
- events are listened to from a `<script>`: Astro does not bind events in templates. `data-ui-toggle="id"` still opens
  modals and drawers with no JavaScript.
- named slots work as in HTML (`slot="header"`).
- Astro writes the children of the tags in the HTML (good for SEO); the internal shadow DOM is created in the browser.

Full example in the repository: `astro/example/` (`npm install && npm run dev`).

## Common mistakes

| Symptom | Cause |
|---|---|
| Components with no color or spacing | `styles/tokens.css` and `styles/themes.css` are missing |
| `<ui-icon name="…">` paints nothing | The icon is not registered (`icons` or `registerIcons`) |
| Empty `ui-select` | Options are assigned by property: `.options = [{ value, label }]` |
| Two Lits in the app (odd render errors) | Duplicated `lit`: the package declares it as a *peer* |
| The modal does not open with `data-ui-toggle` | The `id` does not exist or the button is in another tree (document or shadow root) |
| Installing the package does not build | The consuming project needs a bundler that resolves `lit` and the CSS files |
