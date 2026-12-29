// Tabla de API de cada componente, generada a partir de la clase de Lit (sus propiedades reales) y de
// lo que el catálogo añade a mano (valores admitidos y atributos que solo existen en CSS).

const TYPES = new Map([
  [Boolean, 'boolean'],
  [Number, 'number'],
  [Array, 'array'],
  [Object, 'object'],
]);

function typeName(options) {
  // Los booleanos "true salvo false" (converter propio) no llevan type
  if (options.type === undefined) return options.converter ? 'boolean' : 'string';
  return TYPES.get(options.type) ?? 'string';
}

function formatDefault(value) {
  if (value === undefined || value === null) return '—';
  if (value === '') return '""';
  if (typeof value === 'string') return `"${value}"`;
  if (typeof value === 'boolean' || typeof value === 'number') return String(value);
  if (Array.isArray(value)) return value.length ? JSON.stringify(value) : '[]';
  return typeof value;
}

// Filas de la tabla: { name, kind, type, default, values }
export function apiRows(entry) {
  const Ctor = customElements.get(entry.tag);
  if (!Ctor) return [];

  let probe = null;
  try {
    probe = document.createElement(entry.tag); // para leer los valores por defecto
  } catch {
    probe = null;
  }

  const rows = [];
  for (const [property, options] of Ctor.elementProperties ?? []) {
    if (options.state) continue; // estado interno del componente
    const attribute = options.attribute === false ? null : (options.attribute ?? property.toLowerCase());
    rows.push({
      name: attribute ?? `.${property}`,
      kind: attribute ? 'atributo' : 'propiedad',
      type: typeName(options),
      default: probe ? formatDefault(probe[property]) : '—',
      values: entry.values?.[attribute ?? property] ?? '',
    });
  }

  for (const extra of entry.attributes ?? []) {
    rows.push({
      name: extra.name,
      kind: extra.type === 'propiedad' ? 'propiedad' : extra.type === 'atributo HTML' ? 'atributo' : 'atributo',
      type: extra.type === 'propiedad' || extra.type === 'atributo HTML' ? '—' : extra.type,
      default: '—',
      values: [extra.values, extra.description].filter(Boolean).join(' · '),
    });
  }

  return rows;
}
