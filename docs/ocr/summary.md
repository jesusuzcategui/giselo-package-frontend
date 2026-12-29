──────── Project Summary ────────

Project-Level Review Summary

Scope: 180 comments across 54 files. Comments cluster heavily around the form-control suite (src/components/atoms/_, ui-select, ui-radio-group, form-validation.js), the dialog stack (dialog-base.js, modal-service.js, ui-modal.js, ui-navbar.js, ui-drawer.js), and the theme/token pipeline
(src/styles/_, index.html).

---

Top Issues

1. The form-associated custom element contract is implemented piecemeal across every control.
   Several independent failures of the same underlying contract:
   • src/components/atoms/ui-button.js: declares formAssociated = true but has no formDisabledCallback, so <fieldset disabled> never disables it; form.requestSubmit() is called without a submitter, so a submit button can never contribute name/value (a standard failure mode, not a corner case).
   • src/components/atoms/toggle-control.js: checked is only synced on change, while native checkboxes fire input first (composed), so host input listeners observe stale state; formDisabledCallback writes browser-computed disabled back into the reflected property and corrupts state after fieldset
   re-enable; default value is recaptured on every reconnect.
   • src/components/atoms/ui-checkbox.js: formResetCallback restores checked but not indeterminate, diverging from native behavior.
   • src/components/atoms/ui-input.js: error/invalid survives form.reset(); formStateRestoreCallback(state) accepts null/File/FormData verbatim; validity is only refreshed in updated(), so synchronous reads after a programmatic assignment are stale.
   • src/components/molecules/ui-select.js: validity ignores this.disabled (disabled required select reports valueMissing), stale value is still submitted after its option is removed, and an empty selection submits name= where native submits nothing.
   • src/components/molecules/ui-radio-group.js: validation anchor is always the first radio even when disabled (reportValidity() can't focus it), and slotchange re-syncs without triggering an update so validity is not recomputed.
   • src/components/atoms/ui-radio.js: untyped value (2 vs "2") breaks strict equality in the group.
   • src/components/form-validation.js: errorFor derives the list of flags to check from Object.keys(messages), so a partial message map silently disables every other constraint; errors are not refreshed when the failure reason changes while the field remains invalid.
2. Dialog / modal lifecycle leaks state, hangs promises, and misreports close reasons.
   • src/components/organisms/dialog-base.js: state is committed before showModal() and never re-checked after await finished(...); #cleanup() unconditionally releases the scroll lock and decrements the global open-dialog counter even when never acquired (double-decrement in the disconnect/native-
   close path); disconnectedCallback leaves open/#isOpen set and never emits ui-hidden; handleClose hardcodes reason: 'escape' for every native close (including form method="dialog" and the plugin's own dialog.close()).
   • src/components/organisms/modal-service.js: the returned promise hangs forever when a ui-before-show listener calls preventDefault(); buttons: null throws because destructuring defaults don't cover null; result is overwritten on every click until ui-hidden, so a double click resolves with the
   wrong value; dialogs opened without title have role="alertdialog" and no accessible name.
   • src/components/organisms/ui-notification.js: pause is a single boolean shared by hover and focus (first leave resumes); a cancelled ui-before-hide leaves #timer/#remaining corrupted; #resume() during the entrance animation overwrites the pending timeout without clearTimeout;
   #appear()/#disappear() are unawaited async with no catch; position has no default so a bare stack throws on undefined.startsWith.
   • src/components/organisms/ui-drawer.js: push/reveal leave a transform on <body> with fill: 'forwards', making <body> the containing block for all position: fixed descendants — page-level fixed UI breaks while the drawer is open.
3. The theme/contrast guarantee in src/styles/themes.css does not hold for the tokens actually used.
   --ui-text-subtle on --ui-muted (used by disabled .control in src/styles/shared.js, .option.active in ui-select, code blocks, demo boxes) falls below 4.5:1 in most themes (Latte 3.59:1, Dracula…). Related root causes:
   • src/styles/tokens.css: base -hover tokens are declared on :root and computed by mixing fills with hard-coded white, so any theme overriding a fill without its own hover silently inherits a stale value; the "igual en cualquier tema" comment is false because those tokens derive from theme-
   dependent --ui-text/--ui-on-color.
   • src/styles/themes.css: green-clear switches --ui-on-color to a dark neutral while success/warning remain dark fills; green-clear duplicates almost the whole Latte palette verbatim, so any Latte contrast fix must be applied twice; in Nord --ui-text-subtle and --ui-text-muted are identical,
   collapsing the semantic hierarchy.
   • src/styles/tokens.css: --ui-muted is a background colour sitting next to the text token --ui-text-muted; color: var(--ui-muted) yields ~1.4:1.
   • index.html: the pre-paint theme script and applyMeta update data-theme but never meta[name="theme-color"] (emitted statically by src/seo/pages.js).
   • docs/validacion/evidencias/iconos-comparacion.html: claims to demonstrate icons "sobre --ui-background" while hardcoding Catppuccin Mocha, and itself uses #7f849c on #1e1e2e (~4.44:1), violating the project's own test/design-rules.test.js threshold.
4. CSS cascade/specificity bugs where a disabled or stateful control renders wrong.
   • src/components/atoms/ui-checkbox.js: .native:indeterminate + .indicator (0,3,0) is emitted after toggleStyles and beats :host([disabled]) .indicator (0,3,0) — a disabled indeterminate checkbox looks active.
   • src/components/atoms/ui-switch.js: .native:checked + .indicator .thumb (0,4,0) beats :host([disabled]) .thumb (0,3,0); plus translateX(16px) is a magic number coupled to track width, border width and thumb size.
   • src/components/layout/ui-grid.js: columns shortcut and child span have equal specificity with span rules emitted later, so combining them silently breaks; [columns] presence selector means any typo (columns="7") silently collapses to one column.
   • src/components/organisms/ui-carousel.js: :nth-last-child(-n + 5) hides all native markers when items ≤ per-view; and html[data-ui-modal-open] (set by DialogBase) matches carousels inside the open dialog, hiding their only dots.
5. Pervasive null-unsafe DOM/API dereferences.
   Repeated querySelector(...) results used without guards inside handlers and update cycles: src/app-container.js (#app-menu.hide()), src/components/molecules/ui-navbar-item.js (this.#trigger.focus()), src/components/atoms/toggle-control.js (nativeInput.validity inside updated()), src/pages/atomic-
   design-page.js (form, [name=...], #demoDrawer), src/controllers/drag-scroll.js (#getTrack() in onPointerMove/#target/#settle), src/components/form-validation.js (validateForm(null)), src/components/organisms/modal-service.js (buttons: null), src/components/atoms/ui-icon.js (attrs undefined in
   iconMarkup), src/components/organisms/ui-notification.js. Also src/components/layout/ui-container.js does an unguarded customElements.define at module scope, which throws on duplicate evaluation (HMR, double chunks).
6. Unhandled promise rejections in async code paths.
   src/app-container.js lazy() awaits import() with no catch (chunk failure aborts navigation with a silent dead route); src/components/form-validation.js registers an async clear listener whose rejection is discarded; src/components/organisms/ui-notification.js calls #appear()/#disappear() without
   await/catch; src/pages/atomic-design-page.js awaits openModal/show() with no error handling; src/controllers/motion.js increments its lock counter before touching the DOM, permanently corrupting module state if the DOM access throws, and assumes every argument has .finished.
7. Custom-property and inheritance leaks between components.
   • src/components/atoms/ui-icon.js: --_size is inherited, so a <ui-icon> inside <ui-display> (which sets --_size on :host and has a slot) picks up the display size.
   • src/components/organisms/ui-drawer.js: --ui-drawer-width is set on :host, overriding any ancestor :root theming.
   • src/components/atoms/ui-image.js: the overlay overrides --ui-text/--ui-text-muted but not --ui-text-subtle, so slotted <ui-text variant="meta"> stays dark; and when overlay="none" the default slot is never rendered, so children silently vanish.
   • src/components/atoms/ui-skeleton.js: lines="1000000"/"Infinity" throws RangeError or freezes the page (clamped below only); size is unvalidated (width: NaNpx); the 1rem bar height is hardcoded against token-derived line boxes.
8. Build and SEO plugins mishandle real-world inputs.
   • vite.config.js: Vite does not populate process.env from .env while evaluating the config, so VITE_SITE_URL in an env file never reaches the plugin; the value is never validated before new URL(path, siteUrl).
   • vite-plugins/inline-css.js: matches <link> on href only (ignores rel, so a preload link wins), uses non-global replace (first match only), hardcodes a leading / ignoring Vite base, stringifies Uint8Array asset sources into comma-separated bytes, doesn't escape </style> in inlined CSS, and
   silently skips the preload if <title> is absent; caller-supplied fontPattern with /g mutates lastIndex.
   • vite-plugins/seo-pages.js: String.replace(stringReplacement) expands $ patterns in page copy ($&, $', $1), x-forwarded-* header folding and missing host produce invalid origins, Uint8Array asset sources corrupt the HTML, and URL.href is interpolated into sitemap.xml without XML escaping.
   • src/seo/pages.js: prototype-chain lookup on a plain object literal for URL-derived paths; normalizePath collapses '//' to ''.
   • src/seo/meta.js: escape turns null/undefined into "null"/"undefined" (emitted into <meta>), and buildMetaTags throws when called with one argument.
9. The test harness cannot catch the bugs above.
   package.json declares happy-dom but vite.config.js sets no test.environment and no test carries a pragma, so tests run in Node where HTMLElement/document are absent. test/setup/element-internals.js implements a fake ElementInternals that accepts combinations real browsers reject (non-empty message
   with no flag, missing third anchor argument), leaves every validity flag as undefined before the first setValidity, leaks __fakeInternals as an enumerable own property, and silently no-ops when a happy-dom version ships attachInternals natively.

---

Module Hotspots

Area Paths Why
━━━━━━━━━━━━━━ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Form src/components/atoms/ui-button.js, ui-input.js, toggle-control.js, ui-checkbox.js, ui-radio.js, ui-switch.js, src/components/molecules/ui-select.js, Highest comment density; near-universal gaps in formDisabledCallback/formResetCallback/validity synchronization and
controls ui-radio-group.js, src/components/form-validation.js disabled-state CSS specificity.
────────────── ──────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────── ──────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
Dialog stack src/components/organisms/dialog-base.js, modal-service.js, ui-modal.js, ui-notification.js, ui-navbar.js, ui-drawer.js State committed before DOM success, unconditional cleanup/refcounts, promise hangs, timer races, body scroll/transform side
effects.
────────────── ──────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────── ──────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
Theme src/styles/tokens.css, src/styles/themes.css, src/styles/shared.js, index.html Contradicted AA claims, theme-dependent "constant" tokens, palette duplication, theme-color desync, forced-colors focus
pipeline loss.
────────────── ──────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────── ──────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
Carousel / src/components/organisms/ui-carousel.js, src/controllers/drag-scroll.js, src/controllers/scroll-stops.js Observer never re-attached, stale stops, pointer capture outside the track, setTimeout() with implicit 0ms, pointercancel
drag treated as a swipe, uncancelled #settle.
────────────── ──────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────── ──────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
Demo page src/pages/atomic-design-page.js Uncleared setTimeout, null-unsafe queries, per-render re-evaluation of ~100 icon grid entries, unguarded modal awaits.
────────────── ──────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────── ──────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
Build vite-plugins/inline-css.js, vite-plugins/seo-pages.js, vite.config.js String-replacement, byte-source, header and base-path assumptions that break outside the happy path.
tooling
────────────── ──────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────── ──────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
Test infra test/setup/element-internals.js, package.json, vite.config.js Fake diverges from spec; DOM environment never enabled; npm test enters watch mode.

---

Cross-Cutting Concerns

• Optimistic state mutation before DOM success. dialog-base.js (open/#isOpen before showModal()), ui-notification.js (#timer before #appear() completes), controllers/motion.js (locks++ before touching document), ui-carousel.js (_stops before measurement). The same shape of bug: state says "done"
while the browser operation may have thrown.
• Cleanup symmetry is broken. ui-navbar.js removes its ui-shown/ui-hidden listeners from this.getRootNode() after detach (wrong target); #scrollFrame is never reset after cancelAnimationFrame, permanently disabling the scroll handler; ui-carousel.js disconnects its ResizeObserver in
disconnectedCallback but only attaches in firstUpdated(); ui-container.js calls customElements.define unguarded.
• No default guard on public API inputs. ui-heading.js rejects numeric-string level="3" via Number.isInteger; ui-skeleton.js bounds lines only from below; ui-radio.js leaves value untyped; src/icons/registry.js destructures registerIcons(map) without validation and silently overwrites duplicate keys;
src/services/api-service.js passes { error: '' }/structured payloads into ApiError verbatim and drops the original error (no cause); src/services/api-service.js dereferences import.meta.env outside Vite.
• Event-handler over-reach. src/controllers/toggle.js reacts to non-primary and Ctrl/Meta clicks (preventDefault() on an <a href="#"> breaks "open in new tab"); ui-navbar-item.js never closes on mouse click or on window blur; drag-scroll.js suppresses clicks with a racy 0ms timer.
• Accessibility semantics applied inconsistently. ui-skeleton-group.js hardcodes aria-busy="true" and never clears it (the live-region text is never announced) and silently renders nothing for unknown presets; ui-navbar.js hamburger has a static label with no aria-controls/aria-expanded; ui-drawer.
js suppresses the focus ring with no replacement; ui-card.js hover affordance has no :focus-within equivalent; ui-radio.js disabled radios remain focusable; src/styles/shared.js relies on a border-color change for valid-field focus (invisible in forced colors) and hardcodes a 1px error ring instead
of --ui-focus-ring; src/pages/docs-page.js removes list markers without restoring role="list"; src/my-component.js inserts async status without a live region; docs/validacion/evidencias/iconos-comparacion.html lacks <th scope>, has ~100 unlabeled <svg>s, and encodes a key legend marker only in CSS
content.
• Duplication that will drift. escape() verbatim in ui-icon.js and src/seo/meta.js; indicator CSS in toggle-control.js and ui-radio.js; heading tag tables in ui-heading.js and ui-display.js; NAV_LINKS/active-state markup in src/app-container.js (navbar + drawer); the green-clear vs Latte palettes in
src/styles/themes.css; the theme id list in three places (index.html, src/services/theme.js, CSS); route/asset paths hardcoded across app-container.js, docs-page.js, src/seo/pages.js; /health hardcoded in src/my-component.js instead of ApiService.
• Hardcoded magic values bypassing tokens. src/pages/home-page.js, src/styles/shared.js (10px control padding, repeated in ui-select), ui-switch.js (translateX(16px)), ui-skeleton.js (1rem), ui-modal.js (8px/40px close button with no reserved body space; size="full" drops border but not border-
radius).
• Static inline styles and CSP friction. ui-skeleton-group.js / my-component.js emit widths as style="width: 40%" attributes rather than stylesheet rules.
• Leftover/dead artifacts. src/main.js contains only a debug console.log; .gitignore ignores .env.example via .env* and omits coverage/; ui-button.js carries an outdated comment contradicting its own rules; docs/validacion/evidencias/iconos-comparacion.html has unused .missing CSS and a no-op nth-
child rule.

---

Quick Wins

1. Delete the debug console.log in src/main.js and add the real bootstrap path.
2. .gitignore: add !*.env.example-style negation for .env.example/.env.sample, and ignore coverage/.
3. package.json: change the test script to vitest run and add test:watch; set test.environment: 'happy-dom' in vite.config.js so the existing DOM-dependent tests actually run.
4. Guard every querySelector(...) dereference with optional chaining — one mechanical sweep over app-container.js, ui-navbar-item.js, ui-navbar.js, atomic-design-page.js, drag-scroll.js, form-validation.js, modal-service.js.
5. src/components/layout/ui-container.js: wrap customElements.define in a customElements.get(name) guard; fix the flush doc comment (it removes padding, not margins).
6. src/components/molecules/ui-skeleton-group.js: set aria-busy="false" once loaded; validate preset against the already-exported PRESETS.
7. src/components/atoms/ui-skeleton.js: add an upper clamp for lines/count, validate size non-negative/finite.
8. src/components/atoms/ui-input.js: clear this.error = '' in formResetCallback(); coerce/guard formStateRestoreCallback(state) to a string.
9. src/components/organisms/modal-service.js: const buttons = opts.buttons ?? [] and guard Array.isArray; ignore button clicks once result is set.
10. src/components/organisms/dialog-base.js: make #cleanup() idempotent (early-return if not open) before it touches the scroll lock / open-dialog counter, and pass the real close reason instead of hardcoding 'escape'.
11. src/controllers/motion.js: spread options before duration so reduced-motion overrides cannot be bypassed; move the lock-counter increment after the DOM access.
12. src/seo/meta.js: coerce null/undefined to '' in escape; default the second parameter and validate siteUrl; reuse the helper instead of the duplicate copy in ui-icon.js.
13. src/components/atoms/ui-heading.js: accept numeric strings (Number(this.level)) and clamp/reflect the validated value.
14. vite-plugins/*.js: replace String.replace(x, stringReplacement) with a function replacer (kills the $-expansion bug); normalize asset.source with typeof === 'string' ? source : Buffer.from(source).toString(); filter rel="stylesheet" and use a global/new RegExp per call in inline-css.js.
15. src/controllers/scroll-stops.js: clamp stop at 0 from below and early-return for an empty stops array.
16. src/pages/atomic-design-page.js: store and clear the setTimeout in disconnectedCallback, and replace the nested status→variant ternary with a lookup map (also fixes success/warning falling back to default).
