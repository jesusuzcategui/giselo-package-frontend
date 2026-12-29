// src/pages/home-page.js
import { LitElement, html, css } from 'lit';
import { baseStyles } from '../styles/shared.js';
import '../my-component.js';

// Página de inicio: el contenido que antes vivía directamente en <app-container>
export class HomePage extends LitElement {
  static styles = [
    baseStyles,
    css`
      :host {
        display: block;
        padding: var(--ui-space-xl);
        border: var(--ui-border-width) solid var(--ui-success);
        border-radius: var(--ui-radius);
        background-color: var(--ui-surface);
      }
      h2 {
        margin: 0 0 var(--ui-space-sm);
        color: var(--ui-success);
      }
      p {
        margin: 0 0 var(--ui-space-md);
        color: var(--ui-text-muted);
      }
    `,
  ];

  render() {
    return html`
      <h2>Contenedor Principal (App)</h2>
      <p>Este contenedor recibe y utiliza componentes hijos:</p>
      <my-component></my-component>
    `;
  }
}

customElements.define('home-page', HomePage);
