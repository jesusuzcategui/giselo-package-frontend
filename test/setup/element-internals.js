// happy-dom no implementa ElementInternals (la API que usan los componentes para
// participar en formularios). Este fake imita lo esencial para poder testearlos:
// guarda el valor y la validez que el componente le comunica.
// En el navegador real se usa la API nativa; este archivo solo se carga en los tests.

const VALIDITY_FLAGS = [
  'valueMissing',
  'typeMismatch',
  'patternMismatch',
  'tooLong',
  'tooShort',
  'rangeUnderflow',
  'rangeOverflow',
  'stepMismatch',
  'badInput',
  'customError',
];

const validityState = (flags = {}) => {
  const copied = Object.fromEntries(VALIDITY_FLAGS.map((flag) => [flag, Boolean(flags[flag])]));
  return { ...copied, valid: !Object.values(copied).some(Boolean) };
};

export class FakeElementInternals {
  #host;

  constructor(host) {
    this.#host = host;
    this.value = null;
    this.validity = validityState(); // todos los flags a false, como antes del primer setValidity
    this.validationMessage = '';
    this.anchor = null; // elemento al que el navegador iría al mostrar el error
  }

  get form() {
    return this.#host.closest('form');
  }

  setFormValue(value) {
    this.value = value;
  }

  // Acepta un objeto de flags o un ValidityState nativo (sus flags son getters).
  // Rechaza lo que el navegador rechaza: un mensaje sin ningún flag, customError sin mensaje
  // y, en un elemento asociado a formulario, la falta del elemento ancla.
  setValidity(flags = {}, message = '', anchor) {
    const validity = validityState(flags);
    if (!validity.valid && !anchor) {
      throw new TypeError('setValidity: falta el elemento ancla (debe ser descendiente del componente)');
    }
    if (validity.valid && message) {
      throw new TypeError('setValidity: hay un mensaje de error pero ningún flag de invalidez');
    }
    if (validity.customError && !message) {
      throw new TypeError('setValidity: customError sin mensaje');
    }

    this.validity = validity;
    this.validationMessage = validity.valid ? '' : message;
    this.anchor = validity.valid ? null : anchor;
  }

  checkValidity() {
    return this.validity.valid;
  }
}

// Los internals de cada elemento, para que los tests puedan leerlos (sin propiedades enumerables en el host)
const internals = new WeakMap();

// Solo en entornos con DOM. Si happy-dom ya trae la API nativa, se envuelve para poder leer sus internals.
if (typeof HTMLElement !== 'undefined') {
  const native = HTMLElement.prototype.attachInternals;

  HTMLElement.prototype.attachInternals = function attachInternals() {
    const instance = native ? native.call(this) : new FakeElementInternals(this);
    internals.set(this, instance);
    return instance;
  };
}

// Permite a los tests leer lo que el componente comunicó al formulario
export function internalsOf(element) {
  return internals.get(element);
}
