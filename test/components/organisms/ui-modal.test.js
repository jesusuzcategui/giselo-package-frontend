// @vitest-environment happy-dom
// La lógica de abrir/cerrar (eventos, cola, Escape, clic fuera, foco, scroll) es la de DialogBase,
// probada con ui-drawer. Aquí: lo propio del modal, el disparador declarativo y los modales lanzados por JS.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { UiModal, SIZES } from '../../../src/components/organisms/ui-modal.js';
import { MODAL_OPEN_ATTRIBUTE } from '../../../src/components/organisms/dialog-base.js';
import { openModal, confirmModal, alertModal } from '../../../src/components/organisms/modal-service.js';
import { findToggleTarget, installToggleTriggers } from '../../../src/controllers/toggle.js';
import '../../../src/components/organisms/ui-drawer.js';

async function mount(markup) {
  document.body.innerHTML = markup;
  const el = document.querySelector('ui-modal');
  await el.updateComplete;
  return el;
}

const dialogOf = (el) => el.shadowRoot.querySelector('dialog');
const dynamicModal = () => document.querySelector('body > ui-modal');
const settle = () => new Promise((resolve) => setTimeout(resolve));

describe('<ui-modal>', () => {
  beforeEach(() => vi.stubGlobal('matchMedia', () => ({ matches: true })));

  afterEach(() => {
    vi.unstubAllGlobals();
    document.body.innerHTML = '';
    document.documentElement.removeAttribute(MODAL_OPEN_ATTRIBUTE);
  });

  it('has the three UIKit sizes, default by default', async () => {
    const el = await mount('<ui-modal></ui-modal>');

    expect(SIZES).toEqual(['default', 'large', 'full']);
    expect(el.getAttribute('size')).toBe('default');
    expect(UiModal.styles.map((s) => s.cssText).join('\n')).toContain(":host([size='large'])");
  });

  it('is named by its header, or by label without header', async () => {
    const titled = await mount('<ui-modal label="ignorado"><h2 slot="header">Título</h2></ui-modal>');
    expect(dialogOf(titled).getAttribute('aria-labelledby')).toBe('title');
    expect(dialogOf(titled).hasAttribute('aria-label')).toBe(false);

    const labelled = await mount('<ui-modal label="Aviso">Contenido</ui-modal>');
    expect(dialogOf(labelled).getAttribute('aria-label')).toBe('Aviso');
  });

  it('uses the alertdialog role with alert', async () => {
    const el = await mount('<ui-modal alert></ui-modal>');

    expect(dialogOf(el).getAttribute('role')).toBe('alertdialog');
  });

  it('puts the close button in the header, or floating without header', async () => {
    const titled = await mount('<ui-modal><h2 slot="header">T</h2></ui-modal>');
    expect(titled.shadowRoot.querySelector('.header .close')).not.toBeNull();

    const plain = await mount('<ui-modal>Contenido</ui-modal>');
    expect(plain.shadowRoot.querySelector('.header').hidden).toBe(true);
    expect(plain.shadowRoot.querySelector('.floating-close .close')).not.toBeNull();

    const none = await mount('<ui-modal close-button="false">Contenido</ui-modal>');
    expect(none.shadowRoot.querySelector('.close')).toBeNull();
  });

  it('reserves space under the floating close button and keeps a focus ring on the panel', () => {
    const css = UiModal.styles.map((style) => style.cssText).join('\n');

    expect(css).toMatch(/\.floating-close \+ \.body \{\s*padding-top: calc\(var\(--ui-space-sm\) \+ var\(--_close-size/);
    expect(css).toMatch(/\.panel:focus-visible \{\s*outline: var\(--ui-focus-ring\)/);
  });

  it('shows the footer only with content', async () => {
    const without = await mount('<ui-modal>Contenido</ui-modal>');
    expect(without.shadowRoot.querySelector('.footer').hidden).toBe(true);

    const withFooter = await mount('<ui-modal><div slot="footer">Acciones</div></ui-modal>');
    expect(withFooter.shadowRoot.querySelector('.footer').hidden).toBe(false);
  });

  it('focuses the element with autofocus when it opens', async () => {
    const el = await mount('<ui-modal><input id="a"><input id="b" autofocus></ui-modal>');

    await el.show();

    expect(document.activeElement.id).toBe('b');
  });

  it('marks <html> while any dialog is open (workaround for a Chromium focus bug)', async () => {
    const el = await mount('<ui-modal></ui-modal><ui-drawer></ui-drawer>');
    const drawer = document.querySelector('ui-drawer');
    const marked = () => document.documentElement.hasAttribute(MODAL_OPEN_ATTRIBUTE);

    await el.show();
    await drawer.show();
    expect(marked()).toBe(true);

    await el.hide();
    expect(marked()).toBe(true); // el drawer sigue abierto

    await drawer.hide();
    expect(marked()).toBe(false);
  });
});

describe('data-ui-toggle', () => {
  beforeEach(() => vi.stubGlobal('matchMedia', () => ({ matches: true })));

  afterEach(() => {
    vi.unstubAllGlobals();
    document.body.innerHTML = '';
  });

  it('opens and closes the target from any button', async () => {
    const el = await mount('<button data-ui-toggle="m">Abrir</button><ui-modal id="m"></ui-modal>');
    const button = document.querySelector('[data-ui-toggle]');

    button.click();
    await vi.waitFor(() => expect(el.open).toBe(true));

    button.click();
    await vi.waitFor(() => expect(el.open).toBe(false));
  });

  it('works from inside a component (composedPath) and finds the target in the same shadow root', async () => {
    const host = document.createElement('div');
    document.body.append(host);
    host.attachShadow({ mode: 'open' }).innerHTML = '<ui-button data-ui-toggle="m">Abrir</ui-button><ui-modal id="m"></ui-modal>';
    const modal = host.shadowRoot.querySelector('ui-modal');
    const button = host.shadowRoot.querySelector('ui-button');
    await button.updateComplete;

    expect(findToggleTarget(button)).toBe(modal);
    button.shadowRoot.querySelector('button').click();

    await vi.waitFor(() => expect(modal.open).toBe(true));
  });

  it('prevents the navigation of links used as triggers', async () => {
    await mount('<a href="#otra" data-ui-toggle="m">Abrir</a><ui-modal id="m"></ui-modal>');
    const click = new MouseEvent('click', { bubbles: true, cancelable: true, composed: true });

    document.querySelector('a').dispatchEvent(click);

    expect(click.defaultPrevented).toBe(true);
  });

  it('ignores triggers whose target does not exist', async () => {
    document.body.innerHTML = '<a href="#otra" data-ui-toggle="no-existe">Abrir</a>';
    const click = new MouseEvent('click', { bubbles: true, cancelable: true, composed: true });

    document.querySelector('a').dispatchEvent(click);

    expect(click.defaultPrevented).toBe(false);
  });

  // Ctrl/Cmd+clic debe abrir el enlace en otra pestaña, no prevented
  it('ignores modified clicks and non-primary buttons', async () => {
    const el = await mount('<a href="#otra" data-ui-toggle="m">Abrir</a><ui-modal id="m"></ui-modal>');
    const link = document.querySelector('a');

    for (const options of [{ ctrlKey: true }, { metaKey: true }, { shiftKey: true }, { altKey: true }, { button: 1 }]) {
      const click = new MouseEvent('click', { bubbles: true, cancelable: true, composed: true, ...options });
      link.dispatchEvent(click);
      expect(click.defaultPrevented, JSON.stringify(options)).toBe(false);
    }

    await el.updateComplete;
    expect(el.open).toBe(false);
  });

  it('installs a single listener per document', () => {
    const doc = new EventTarget();
    const add = vi.spyOn(doc, 'addEventListener');

    installToggleTriggers(doc);
    installToggleTriggers(doc);

    expect(add).toHaveBeenCalledOnce();
  });

  it('announces ui-button triggers as opening a dialog', async () => {
    document.body.innerHTML = '<ui-button data-ui-toggle="m">Abrir</ui-button>';
    const button = document.querySelector('ui-button');
    await button.updateComplete;

    expect(button.shadowRoot.querySelector('button').getAttribute('aria-haspopup')).toBe('dialog');
  });
});

describe('modales lanzados por JS', () => {
  beforeEach(() => vi.stubGlobal('matchMedia', () => ({ matches: true })));

  afterEach(() => {
    vi.unstubAllGlobals();
    document.body.innerHTML = '';
  });

  async function opened() {
    await vi.waitFor(() => expect(dialogOf(dynamicModal())?.open).toBe(true));
    return dynamicModal();
  }

  const buttonByText = (modal, text) => [...modal.querySelectorAll('ui-button')].find((b) => b.textContent === text);

  it('openModal resolves with the value of the clicked button and removes the modal', async () => {
    const result = openModal({
      title: 'Plan',
      message: 'Elige',
      size: 'large',
      buttons: [{ label: 'Gratis', value: 'free' }, { label: 'Pro', value: 'pro', variant: 'primary' }],
    });
    const modal = await opened();
    expect(modal.size).toBe('large');
    expect(modal.querySelector('[slot="header"]').textContent).toBe('Plan');

    buttonByText(modal, 'Pro').click();

    await expect(result).resolves.toBe('pro');
    expect(dynamicModal()).toBeNull();
  });

  it('openModal resolves null when closed another way', async () => {
    const result = openModal({ title: 'X' });
    const modal = await opened();

    modal.hide('escape');

    await expect(result).resolves.toBeNull();
  });

  it('inserts title and message as text, never as HTML', async () => {
    openModal({ title: '<img src=x onerror=alert(1)>', message: '<b>hola</b>' });
    const modal = await opened();

    expect(modal.querySelector('img, b')).toBeNull();
    expect(modal.querySelector('ui-text').textContent).toBe('<b>hola</b>');
  });

  it('accepts custom content as a node', async () => {
    const content = document.createElement('form');
    openModal({ title: 'Formulario', content, buttons: [] });
    const modal = await opened();

    expect(modal.contains(content)).toBe(true);
    expect(modal.querySelector('[slot="footer"]')).toBeNull();
  });

  it('confirmModal is an alertdialog that starts on "Cancelar" and resolves true or false', async () => {
    const yes = confirmModal({ title: 'Eliminar', message: '¿Seguro?', confirmText: 'Eliminar', danger: true });
    let modal = await opened();
    expect(dialogOf(modal).getAttribute('role')).toBe('alertdialog');
    expect(buttonByText(modal, 'Cancelar').hasAttribute('autofocus')).toBe(true);
    expect(buttonByText(modal, 'Eliminar').variant).toBe('danger');
    buttonByText(modal, 'Eliminar').click();
    await expect(yes).resolves.toBe(true);

    const no = confirmModal({ message: '¿Seguro?' });
    modal = await opened();
    modal.hide('escape');
    await expect(no).resolves.toBe(false);
  });

  it('alertModal resolves when closed', async () => {
    const done = alertModal({ title: 'Guardado', message: 'Listo' });
    const modal = await opened();

    buttonByText(modal, 'Aceptar').click();
    await settle();

    await expect(done).resolves.toBeUndefined();
  });

  // Si ui-before-show se cancela, no habrá ui-hidden: la promesa no puede quedarse colgada
  it('resolves null and removes the modal when ui-before-show is cancelled', async () => {
    const result = openModal({ title: 'X' });
    const modal = dynamicModal();
    modal.addEventListener('ui-before-show', (event) => event.preventDefault());

    await expect(result).resolves.toBeNull();
    expect(dynamicModal()).toBeNull();
  });

  it('accepts buttons: null as no buttons', async () => {
    const result = openModal({ title: 'X', buttons: null });
    const modal = await opened();

    expect(modal.querySelector('[slot="footer"]')).toBeNull();
    modal.hide();
    await expect(result).resolves.toBeNull();
  });

  it('keeps the first answer on a double click', async () => {
    const result = openModal({
      title: 'X',
      buttons: [{ label: 'A', value: 'a' }, { label: 'B', value: 'b' }],
    });
    const modal = await opened();

    buttonByText(modal, 'A').click();
    buttonByText(modal, 'B').click();

    await expect(result).resolves.toBe('a');
  });

  // Un alertdialog (o un dialog) sin nombre accesible no es válido
  it('names the dialog even without a title', async () => {
    openModal({ message: 'Sin título', alert: true });
    const modal = await opened();

    expect(dialogOf(modal).getAttribute('role')).toBe('alertdialog');
    expect(dialogOf(modal).getAttribute('aria-label')).toBe('Aviso');
  });
});
