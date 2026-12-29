// src/my-component.js
import { LitElement, html, css } from 'lit';
import { ContextConsumer } from '@lit/context';
import { Task } from '@lit/task';
import { apiContext } from './services/api-context.js';
import './components/atoms/ui-skeleton.js';

export class MyComponent extends LitElement {
  static styles = css`
    :host {
      display: block;
      margin: var(--ui-space-sm) 0;
      padding: var(--ui-space-md);
      border: var(--ui-border-width) solid var(--ui-primary);
      border-radius: var(--ui-radius);
      background-color: var(--ui-background); /* los colores de estado (éxito/error) se garantizan sobre fondo y superficie */
    }
    h3 {
      margin: 0 0 var(--ui-space-sm);
      color: var(--ui-primary-text);
    }
    p {
      margin: 0;
      color: var(--ui-text-muted);
    }
    .status {
      margin-top: var(--ui-space-sm);
      margin-bottom: 0; /* el skeleton ocupa exactamente la línea del estado: no salta al cargar */
    }
    ui-skeleton.status {
      width: 40%;
    }
    .status.ok {
      color: var(--ui-success);
    }
    .status.error {
      color: var(--ui-danger);
    }
  `;

  // Recibe el ApiService que provee <app-container>
  #api = new ContextConsumer(this, { context: apiContext });

  // Ejecuta la petición una vez al cargar y lleva su estado: pending → complete / error.
  // `signal` cancela la petición si la tarea se vuelve a ejecutar antes de terminar.
  // Solo cuenta como conectada si responde `{ ok: true }`: sin backend, el servidor de Vite
  // responde a /api/health con el HTML de la app (200), y eso no es la API.
  #healthTask = new Task(this, {
    task: async (_args, { signal }) => {
      const data = await this.#api.value.get('/health', { signal });
      if (data?.ok !== true) throw new Error('respuesta inesperada');
      return data;
    },
    args: () => [],
  });

  #renderSkeleton() {
    return html`<ui-skeleton class="status"></ui-skeleton>`;
  }

  render() {
    return html`
      <h3>Componente Hijo</h3>
      <p>Soy un componente encapsulado con Lit Element.</p>
      <!-- role="status": el estado llega después de la petición y debe anunciarse -->
      <div role="status">
        ${this.#healthTask.render({
          initial: () => this.#renderSkeleton(),
          pending: () => this.#renderSkeleton(),
          complete: () => html`<p class="status ok">API conectada ✅</p>`,
          error: (error) => html`<p class="status error">API no disponible: ${error.message}</p>`,
        })}
      </div>
    `;
  }
}

customElements.define('my-component', MyComponent);
