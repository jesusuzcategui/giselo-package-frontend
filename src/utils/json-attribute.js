// src/utils/json-attribute.js
// Conversor de atributo para las propiedades que normalmente se pasan como propiedad (arrays de objetos).
// Astro, y cualquier framework que solo escriba atributos, pueden pasar el valor como JSON en el atributo:
//   <ui-select options='[{"value":"ve","label":"Venezuela"}]'></ui-select>
//   <ui-icon icon='[["path",{"d":"M18 6 6 18"}]]'></ui-icon>
// La propiedad (el.options = [...]) sigue funcionando igual; el atributo solo se lee, no se refleja.
export function jsonAttribute({ name, fallback = [], validate = Array.isArray }) {
  return {
    json: true, // site/api.js lo reconoce y lo documenta como JSON
    fromAttribute(value) {
      if (value === null || value === '') return fallback;
      try {
        const parsed = JSON.parse(value);
        if (validate(parsed)) return parsed;
        console.warn(`<${name}>: el atributo ${name} no tiene el formato esperado`);
      } catch (error) {
        console.warn(`<${name}>: el atributo ${name} no es un JSON válido`, error);
      }
      return fallback;
    },
    toAttribute(value) {
      return value === undefined || value === null ? null : JSON.stringify(value);
    },
  };
}
