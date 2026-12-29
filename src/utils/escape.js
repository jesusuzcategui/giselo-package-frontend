// Escapa un valor para incrustarlo como texto o atributo en HTML/XML (&, <, > y ").
// null y undefined se tratan como cadena vacía (nunca se escribe "null" ni "undefined").
export function escape(value) {
  return String(value ?? '').replace(/[&<>"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[char]);
}
