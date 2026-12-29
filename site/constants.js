// Datos que no cambian con el idioma.
export const REPO = 'jesusuzcategui/giselo-package-frontend';
export const REPO_URL = `https://github.com/${REPO}`;
export const SITE_URL = 'https://jesusuzcategui.github.io/giselo-package-frontend/';
export const INSPIRATION_URL = 'https://getuikit.com/';

export const AUTHOR = { name: 'Jesus Uzcategui', url: 'https://jesusuzcategui.com' };

export const SOCIALS = [
  { name: 'TikTok', url: 'https://www.tiktok.com/@seniorjesusuzcategui' },
  { name: 'Instagram', url: 'https://www.instagram.com/seniorjesusuzcategui' },
  { name: 'Facebook', url: 'https://www.facebook.com/seniorjesusuzcategui' },
  { name: 'YouTube', url: 'https://www.youtube.com/@seniorjesusuzcategui' },
];

// La página en inglés es la de por defecto (/); la española vive en /es.html
export const PAGES = {
  en: { lang: 'en', href: './', html: 'index.html' },
  es: { lang: 'es', href: './es.html', html: 'es.html' },
};

export const DEFAULT_THEME = 'latte';

export const INSTALL = `npm install git+ssh://git@github.com/${REPO}.git#main`;
export const INSTALL_LOCAL = 'npm install ../giselo-package-frontend';
export const INSTALL_NPM = 'npm install @jesusuzcategui/giselo-package-frontend';
export const NPMRC = '@jesusuzcategui:registry=https://npm.pkg.github.com\n//npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}';
export const INSTALL_PUBLIC = `npm install github:${REPO}`;
export const PEERS = 'npm install lit @lit/context';
