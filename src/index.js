// Punto de entrada del paquete: registra todos los componentes y expone la API pública.
//
//   import '@jesusuzcategui/giselo-package-frontend';                    // registra los 24 componentes
//   import { UiButton, notify, setTheme } from '@jesusuzcategui/giselo-package-frontend';
//   import '@jesusuzcategui/giselo-package-frontend/components/atoms/ui-button.js'; // solo uno (más ligero)
//
// Los estilos base (tokens y temas) se importan aparte, porque son CSS:
//   import '@jesusuzcategui/giselo-package-frontend/styles/tokens.css';
//   import '@jesusuzcategui/giselo-package-frontend/styles/themes.css';
//
// Los iconos por nombre tampoco se registran aquí (son ~46 iconos): se cargan a propósito con
//   import '@jesusuzcategui/giselo-package-frontend/icons';              // conjunto por defecto
//   import { registerIcons } from '@jesusuzcategui/giselo-package-frontend'; // o solo los que use la app

// Átomos
export { UiButton } from './components/atoms/ui-button.js';
export { UiCheckbox } from './components/atoms/ui-checkbox.js';
export { UiDisplay } from './components/atoms/ui-display.js';
export { UiHeading } from './components/atoms/ui-heading.js';
export { UiIcon, iconMarkup } from './components/atoms/ui-icon.js';
export { UiImage, toAspectRatio } from './components/atoms/ui-image.js';
export { UiInput } from './components/atoms/ui-input.js';
export { UiRadio } from './components/atoms/ui-radio.js';
export { UiSkeleton } from './components/atoms/ui-skeleton.js';
export { UiSwitch } from './components/atoms/ui-switch.js';
export { UiText } from './components/atoms/ui-text.js';
export { ToggleControl, toggleStyles } from './components/atoms/toggle-control.js';
export { TAGS, tagFor } from './components/atoms/heading-tags.js';

// Layout
export { UiContainer } from './components/layout/ui-container.js';
export { UiGrid, MAX_COLUMNS, TOTAL_SPANS } from './components/layout/ui-grid.js';

// Moléculas
export { UiCodeBlock } from './components/molecules/ui-code-block.js';
export { UiNavbarItem } from './components/molecules/ui-navbar-item.js';
export { UiRadioGroup } from './components/molecules/ui-radio-group.js';
export { UiSelect } from './components/molecules/ui-select.js';
export { UiSkeletonGroup } from './components/molecules/ui-skeleton-group.js';

// Organismos
export { UiCard } from './components/organisms/ui-card.js';
export { UiCarousel } from './components/organisms/ui-carousel.js';
export { UiDrawer } from './components/organisms/ui-drawer.js';
export { UiModal } from './components/organisms/ui-modal.js';
export { UiNavbar } from './components/organisms/ui-navbar.js';
export { UiNotification, UiNotificationStack, notify, closeAll } from './components/organisms/ui-notification.js';
export { DialogBase, trueUnlessFalse, closeButtonStyles, MODAL_OPEN_ATTRIBUTE } from './components/organisms/dialog-base.js';
export { openModal, confirmModal, alertModal } from './components/organisms/modal-service.js';

// Formularios: utilidades de campo y validación
export {
  fieldProperties,
  fieldStyles,
  fieldMessages,
  describedBy,
  hasHelp,
  isInvalid,
  labelClass,
  requiredMark,
} from './components/field.js';
export { FIELD_SELECTOR, MESSAGES, errorFor, validateForm, clearErrorsOnInput } from './components/form-validation.js';

// Estilos compartidos y breakpoints
export { baseStyles, controlStyles } from './styles/shared.js';
export { BREAKPOINTS, responsiveCss } from './styles/breakpoints.js';

// Temas
export { THEMES, DEFAULT_THEME, STORAGE_KEY, THEME_CHANGE_EVENT, isTheme, getTheme, setTheme, syncThemeColor } from './services/theme.js';

// Iconos: registro por nombre (el conjunto por defecto vive en '@jesusuzcategui/giselo-package-frontend/icons')
export { registerIcons, getIcon, iconNames } from './icons/registry.js';

// Controllers
export { DragScroll } from './controllers/drag-scroll.js';
export { DURATION, EASING, prefersReducedMotion, play, finished, lockScroll, unlockScroll, deepActiveElement } from './controllers/motion.js';
export { scrollStops, nearestStop } from './controllers/scroll-stops.js';
export { TOGGLE_ATTRIBUTE, findToggleTarget, installToggleTriggers } from './controllers/toggle.js';

// Utilidades
export { escape } from './utils/escape.js';
export { ApiService } from './services/api-service.js';
export { ApiError } from './services/api-error.js';
export { apiContext } from './services/api-context.js';
