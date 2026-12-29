import { createContext } from '@lit/context';

// Llave con la que se provee y se consume el ApiService en el árbol de componentes
export const apiContext = createContext(Symbol('api-service'));
