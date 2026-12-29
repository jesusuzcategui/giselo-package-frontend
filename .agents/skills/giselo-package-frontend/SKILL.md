---
name: giselo-package-frontend
description: "How to build interfaces with the @jesusuzcategui/giselo-package-frontend package (Web Components with Lit): installation, imports, the API of the 24 ui-* components, themes, forms, icons, modals, notifications and code blocks. Use it when creating or changing UI with this package, when writing usage examples, or when answering questions about its components. Spanish version: SKILL.es.md."
---

# giselo-package-frontend

A package of Web Components built with Lit 3: 24 `ui-*` components (atoms, molecules, organisms and layout), 8 color
themes that meet WCAG 2.1 AA, and form, icon, motion and HTTP utilities. It is installed from git or from a local
folder. It is published to GitHub Packages (scope `@jesusuzcategui`), so installing it needs a token with
`read:packages`; the repository is public and MIT licensed, so `npm install github:jesusuzcategui/giselo-package-frontend`
works with no credentials.

Live catalog and documentation: <https://jesusuzcategui.github.io/giselo-package-frontend/>
Repository: <https://github.com/jesusuzcategui/giselo-package-frontend>

## Language

This skill is in English by default. The Spanish version lives next to it, with the same structure:

| English (default) | Spanish |
|---|---|
| `SKILL.md` | `SKILL.es.md` |
| `references/components.md` | `references/components.es.md` |
| `references/guides.md` | `references/guides.es.md` |

Read the files in the language of the user's request (Spanish files when the user writes in Spanish).

## Before writing code

- `references/components.md`: the API of every component (attributes, types, defaults, slots, events and methods). It is
  generated from the code: what is not there does not exist.
- `references/guides.md`: installation, `exports` subpaths, themes, forms, icons, modals, notifications, `ApiService`
  and code blocks.

Read only the part you need; do not load both files in full if the task is specific.

## Installation

```bash
# .npmrc of the consuming project (token with read:packages):
#   @jesusuzcategui:registry=https://npm.pkg.github.com
#   //npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}
npm install @jesusuzcategui/giselo-package-frontend
npm install lit @lit/context   # peers: a single Lit instance in the app

# with no registry and no token (the repository is public):
# npm install github:jesusuzcategui/giselo-package-frontend
```

```js
import '@jesusuzcategui/giselo-package-frontend';                     // registers the 24 components
import '@jesusuzcategui/giselo-package-frontend/styles/tokens.css';   // design tokens
import '@jesusuzcategui/giselo-package-frontend/styles/themes.css';   // the 8 themes
import '@jesusuzcategui/giselo-package-frontend/icons';               // icons by name (optional)
```

```html
<ui-button variant="primary">Save</ui-button>
```

The package ships as ESM source code: the app needs a bundler (Vite) that resolves `lit` and the CSS files.

## Rules that must not be broken

1. **Base styles are separate.** Without `styles/tokens.css` and `styles/themes.css` the components have no color or
   spacing.
2. **A single Lit.** `lit` and `@lit/context` are *peer* dependencies; do not duplicate them or pin them inside the
   package.
3. **Flat.** No rounded corners: `border-radius: var(--ui-radius)` (which is 0). In your CSS use `--ui-*` tokens, never
   the raw palette (`--color-mocha-*`).
4. **Booleans.** They are enabled by setting them (`disabled`, `required`). Those that default to `true` are turned off
   with `="false"`: `bg-close`, `esc-close`, `close-button`, `closable`.
5. **Properties, not attributes.** `.options` (`ui-select`), `.icon` (`ui-icon`) and `.code` (`ui-code-block`) are
   assigned as properties: `element.options = [...]`.
6. **Icons.** `<ui-icon name="…">` only works if the icon is registered (`import '@jesusuzcategui/giselo-package-frontend/icons'` or
   `registerIcons`). Never import the whole `lucide` package: use `@jesusuzcategui/giselo-package-frontend/icons/lucide`.
7. **Accessibility.** Fields carry a `label` (`hide-label` hides it visually); `error` marks the field as invalid; a
   button with only an icon needs `label`; a `ui-icon` with `label` is announced as an image and without it is
   decorative.
8. **Dialogs.** `ui-modal` and `ui-drawer` open with a `data-ui-toggle="id"` button, with `show()` / `toggle()` or,
   without writing HTML, with `openModal` / `confirmModal` / `alertModal`. Events: `ui-before-show`, `ui-shown`,
   `ui-before-hide`, `ui-hidden`.
9. **Theme.** The package default is `mocha` (dark). Change it with `setTheme(id)` or `<html data-theme="id">`; the ids
   are in `THEMES`.
10. **Language of the docs.** Write examples and explanations in the language the user is using.

## Keeping the skill up to date

If you change a component or `site/catalog.*.js`, regenerate the references (both languages):

```bash
npm run skill:reference
```

A test (`test/skill.test.js`) fails if `references/components.md` or `references/components.es.md` does not match the
code.
