// src/icons/lucide.js
// Único punto de entrada a Lucide: cada icono se importa desde su propio archivo.
// Importar desde 'lucide' (el paquete entero) hace que en desarrollo Vite cargue los 2.524 iconos
// (3.8 MB sin minificar). En producción el tree-shaking lo evitaría, pero así es ligero en ambos.
// Para usar un icono nuevo: añádelo aquí con su archivo (búscalo en node_modules/lucide/dist/esm/lucide.mjs;
// algunos nombres son alias, p. ej. CircleAlert vive en circle-exclamation-point.mjs) y, para usarlo
// por nombre en <ui-icon name="…">, regístralo en src/icons/index.js.
export { default as ArrowLeft } from 'lucide/dist/esm/icons/arrow-left.mjs';
export { default as ArrowRight } from 'lucide/dist/esm/icons/arrow-right.mjs';
export { default as Bell } from 'lucide/dist/esm/icons/bell.mjs';
export { default as Calendar } from 'lucide/dist/esm/icons/calendar.mjs';
export { default as Check } from 'lucide/dist/esm/icons/check.mjs';
export { default as ChevronDown } from 'lucide/dist/esm/icons/chevron-down.mjs';
export { default as ChevronLeft } from 'lucide/dist/esm/icons/chevron-left.mjs';
export { default as ChevronRight } from 'lucide/dist/esm/icons/chevron-right.mjs';
export { default as ChevronUp } from 'lucide/dist/esm/icons/chevron-up.mjs';
export { default as CircleAlert } from 'lucide/dist/esm/icons/circle-exclamation-point.mjs';
export { default as CircleCheck } from 'lucide/dist/esm/icons/circle-check.mjs';
export { default as Copy } from 'lucide/dist/esm/icons/copy.mjs';
export { default as Download } from 'lucide/dist/esm/icons/download.mjs';
export { default as ExternalLink } from 'lucide/dist/esm/icons/external-link.mjs';
export { default as Eye } from 'lucide/dist/esm/icons/eye.mjs';
export { default as EyeOff } from 'lucide/dist/esm/icons/eye-off.mjs';
export { default as FileText } from 'lucide/dist/esm/icons/file-text.mjs';
export { default as Filter } from 'lucide/dist/esm/icons/funnel.mjs';
export { default as Folder } from 'lucide/dist/esm/icons/folder.mjs';
export { default as Heart } from 'lucide/dist/esm/icons/heart.mjs';
export { default as House } from 'lucide/dist/esm/icons/house.mjs';
export { default as Image } from 'lucide/dist/esm/icons/image.mjs';
export { default as Info } from 'lucide/dist/esm/icons/info.mjs';
export { default as Lock } from 'lucide/dist/esm/icons/lock.mjs';
export { default as LogIn } from 'lucide/dist/esm/icons/log-in.mjs';
export { default as LogOut } from 'lucide/dist/esm/icons/log-out.mjs';
export { default as Mail } from 'lucide/dist/esm/icons/mail.mjs';
export { default as MapPin } from 'lucide/dist/esm/icons/map-pin.mjs';
export { default as Menu } from 'lucide/dist/esm/icons/menu.mjs';
export { default as Minus } from 'lucide/dist/esm/icons/minus.mjs';
export { default as Pencil } from 'lucide/dist/esm/icons/pencil.mjs';
export { default as Phone } from 'lucide/dist/esm/icons/phone.mjs';
export { default as Plus } from 'lucide/dist/esm/icons/plus.mjs';
export { default as Search } from 'lucide/dist/esm/icons/search.mjs';
export { default as Settings } from 'lucide/dist/esm/icons/settings.mjs';
export { default as ShoppingCart } from 'lucide/dist/esm/icons/shopping-cart.mjs';
export { default as Star } from 'lucide/dist/esm/icons/star.mjs';
export { default as Trash2 } from 'lucide/dist/esm/icons/trash.mjs';
export { default as TriangleAlert } from 'lucide/dist/esm/icons/triangle-exclamation-point.mjs';
export { default as Upload } from 'lucide/dist/esm/icons/upload.mjs';
export { default as User } from 'lucide/dist/esm/icons/user.mjs';
export { default as X } from 'lucide/dist/esm/icons/x.mjs';
