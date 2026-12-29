// Component catalog in English (the default language of the page).
// The attribute table is generated live from each class (see api.js); this file only holds what the code
// cannot tell: description, example, allowed values, slots, events and methods.

export const CATALOG = [
  {
    id: 'atoms',
    title: 'Atoms',
    components: [
      {
        tag: 'ui-heading',
        description: 'Semantic h1–h6 heading with the typographic scale of the system.',
        code: '<ui-heading level="2">Section title</ui-heading>',
        values: { level: '1–6' },
        slots: ['(default): heading text'],
      },
      {
        tag: 'ui-text',
        description: 'Paragraph with typographic variants.',
        code: '<ui-text variant="lead">An introduction to the design system.</ui-text>\n<ui-text variant="muted">Muted text.</ui-text>',
        values: { variant: 'default | lead | meta | small | muted' },
        slots: ['(default): paragraph text'],
      },
      {
        tag: 'ui-display',
        description: 'Large, light headline for covers; sizes grow at the m and l breakpoints.',
        code: '<ui-display size="xlarge" level="1">Build fast</ui-display>',
        values: { size: 'small | medium | large | xlarge | 2xlarge', level: '1–6 (optional; without level it is a decorative paragraph)' },
        slots: ['(default): headline text'],
      },
      {
        tag: 'ui-icon',
        description: 'Lucide icon with a thin, fixed stroke that does not get thicker when enlarged.',
        code: '<ui-icon name="search"></ui-icon>\n<ui-icon name="trash-2" label="Delete"></ui-icon>',
        values: {
          size: 'px (default: --ui-icon-size, 20px)',
          icon: 'JSON with the Lucide node: [["path",{"d":"…"}]]',
        },
        attributes: [
          { name: '.icon', type: 'propiedad', values: 'an icon imported from Lucide', description: 'Alternative to name: the icon is passed as a property' },
        ],
        notes: [
          'Without label it is decorative (aria-hidden); with label it is announced as an image.',
          "Icons by name must be registered: import '@jesusuzcategui/giselo-package-frontend/icons' or registerIcons({ … }).",
        ],
      },
      {
        tag: 'ui-button',
        description: 'Flat button that takes part in forms like a native <button> (submit / reset).',
        code: '<ui-button variant="primary">Save</ui-button>\n<ui-button variant="danger" size="small">Delete</ui-button>\n<ui-button variant="text" label="Close"><ui-icon name="x"></ui-icon></ui-button>',
        values: {
          variant: 'default | primary | secondary | danger | text',
          size: 'small | default | large',
          'text-case': 'upper | none | lower | capitalize',
          type: 'button | submit | reset',
        },
        attributes: [
          { name: 'data-ui-toggle', type: 'atributo HTML', values: 'id of a ui-modal or ui-drawer', description: 'Opens and closes the dialog with that id, with no JavaScript' },
        ],
        slots: ['(default): button content'],
        notes: ['label is required when the button only contains an icon.'],
      },
      {
        tag: 'ui-input',
        description: 'Text field associated with forms: submits its value with name, honors required and is cleared by form.reset().',
        code: '<ui-input label="Email" name="email" type="email" required help="We will write to you here"></ui-input>\n<ui-input label="Password" name="password" type="password" error="Wrong password"></ui-input>',
        values: { type: 'text | email | password | number | search | tel | url' },
        slots: ['help: rich help content (alternative to the help attribute)'],
        events: ['change: when the value changes (bubbles)'],
        notes: ['error marks the field as invalid while it has text; hide-label hides the label visually and keeps it for screen readers.'],
      },
      {
        tag: 'ui-checkbox',
        description: 'Flat checkbox that works in forms like a native checkbox.',
        code: '<ui-checkbox name="terms" required>I accept the terms</ui-checkbox>\n<ui-checkbox name="all" indeterminate>All</ui-checkbox>',
        slots: ['(default): label', 'help: rich help content'],
        events: ['change: when checked or unchecked (bubbles)'],
        notes: ['indeterminate: the "half" state; it is cleared on interaction.'],
      },
      {
        tag: 'ui-switch',
        description: 'On/off switch for settings that apply immediately. It takes part in forms.',
        code: '<ui-switch name="notifications" checked>Notifications</ui-switch>',
        slots: ['(default): label', 'help: rich help content'],
        events: ['change: when it changes (bubbles)'],
      },
      {
        tag: 'ui-radio',
        description: 'Option of a ui-radio-group. It does not work alone: the group decides which one is checked and handles the keyboard.',
        code: '<ui-radio-group name="plan" label="Plan" inline>\n  <ui-radio value="free">Free</ui-radio>\n  <ui-radio value="pro">Pro</ui-radio>\n</ui-radio-group>',
        slots: ['(default): label'],
      },
      {
        tag: 'ui-image',
        description: 'Image with ratio, crop, shape and optional darkening to place content on top.',
        code: '<ui-image src="mountains.jpg" alt="Mountains" ratio="16:9" overlay="gradient">\n  <ui-heading level="3">Text over the image</ui-heading>\n  <span slot="caption">Caption</span>\n</ui-image>',
        values: {
          ratio: 'width:height (1:1, 4:3, 16:9, 21:9…)',
          fit: 'cover | contain',
          shape: 'none | circle | diamond | hexagon | triangle',
          overlay: 'none | dark | gradient',
          loading: 'lazy | eager',
        },
        slots: ['(default): content over the image', 'caption: caption'],
      },
      {
        tag: 'ui-skeleton',
        description: 'Animated grey silhouette that imitates content while it loads. It is decorative (aria-hidden).',
        code: '<ui-skeleton lines="3"></ui-skeleton>\n<ui-skeleton variant="heading"></ui-skeleton>\n<ui-skeleton variant="image" ratio="4:3"></ui-skeleton>\n<ui-skeleton variant="circle" size="64"></ui-skeleton>\n<ui-skeleton variant="button"></ui-skeleton>',
        values: {
          variant: 'text | heading | image | circle | button | input',
          lines: '1–50',
          ratio: 'width:height (image; 16:9 by default)',
          size: 'px (circle; 48 by default)',
        },
        notes: ['To announce the loading, group the pieces in ui-skeleton-group or mark the container with aria-busy.'],
      },
    ],
  },
  {
    id: 'molecules',
    title: 'Molecules',
    components: [
      {
        tag: 'ui-select',
        description: 'Custom select (no native <select>), with optional search. It follows the ARIA combobox + listbox pattern and takes part in forms.',
        codes: [
          { language: 'html', code: '<ui-select label="Country" name="country" searchable></ui-select>' },
          { language: 'js', code: "select.options = [\n  { value: 've', label: 'Venezuela' },\n  { value: 'ar', label: 'Argentina' },\n];" },
        ],
        values: {
          placeholder: 'text when nothing is selected',
          'empty-text': 'text when the search finds nothing',
          options: 'JSON with the options: [{"value":"ve","label":"Venezuela"}]',
        },
        attributes: [
          { name: '.options', type: 'propiedad', values: 'array of { value, label }', description: 'Alternative to the JSON attribute' },
        ],
        slots: ['help: rich help content'],
        events: ['change: when an option is chosen (bubbles)'],
        notes: ['Keyboard: ↑ ↓ move · Enter choose · Escape close · Tab leave.'],
      },
      {
        tag: 'ui-radio-group',
        description: 'Group of radios: only one checked, arrow keys to move (like native radios) and a single value for the form.',
        code: '<ui-radio-group name="plan" label="Plan" value="free" inline>\n  <ui-radio value="free">Free</ui-radio>\n  <ui-radio value="pro">Pro</ui-radio>\n</ui-radio-group>',
        slots: ['(default): ui-radio options', 'help: rich help content'],
        events: ['change: when the checked option changes (bubbles)'],
      },
      {
        tag: 'ui-navbar-item',
        description: 'Item of ui-navbar: a link (href), an action (no href) or a dropdown when it contains children with slot="dropdown".',
        code: '<ui-navbar-item href="#components" active>Components</ui-navbar-item>\n<ui-navbar-item>\n  Documentation\n  <ui-navbar-item slot="dropdown" href="#themes">Themes</ui-navbar-item>\n</ui-navbar-item>',
        slots: ['(default): link content', 'dropdown: dropdown items'],
      },
      {
        tag: 'ui-skeleton-group',
        description: 'Ready-made skeleton compositions, announced once as loading.',
        code: '<ui-skeleton-group preset="card" label="Loading…"></ui-skeleton-group>\n<ui-skeleton-group preset="form" count="4" label="Loading…"></ui-skeleton-group>\n<ui-skeleton-group preset="list" count="3" label="Loading…"></ui-skeleton-group>',
        values: { preset: 'card | form | media | list', count: 'number of pieces (1 or more)', label: 'text announced as loading' },
        slots: ['(default): your own pieces (without preset)'],
      },
      {
        tag: 'ui-code-block',
        description: 'Code block with a copy button, for documentation and examples. The code is shown as text and is never interpreted as HTML.',
        codes: [
          { language: 'js', code: "import { html } from 'lit';\n\nhtml`<ui-code-block language=\"html\" .code=\${'<ui-button>Save</ui-button>'}></ui-code-block>`" },
          { language: 'html', code: '<ui-code-block language="html">&lt;ui-button&gt;Save&lt;/ui-button&gt;</ui-code-block>' },
        ],
        values: {
          language: 'header label (html, js, bash…)',
          'copy-label': 'button text before copying',
          'copied-label': 'button text after copying',
          'code-label': 'accessible name of the code block',
        },
        events: ['ui-copy: after copying, with detail.code'],
        notes: ['The code can come from the code property or as text inside the tag (there is no slot: it is not painted twice).'],
      },
    ],
  },
  {
    id: 'organisms',
    title: 'Organisms',
    components: [
      {
        tag: 'ui-card',
        description: 'Flat card (no shadow): it stands out from the background with border and color.',
        code: '<ui-card variant="primary" hover>\n  <ui-heading slot="header" level="3">Title</ui-heading>\n  Body content\n  <div slot="footer"><ui-button size="small">Action</ui-button></div>\n</ui-card>',
        values: { variant: 'default | primary | secondary', size: 'small | default | large' },
        slots: ['media: image or video', 'header: title', '(default): body', 'footer: actions'],
      },
      {
        tag: 'ui-carousel',
        description: 'Carousel, slideshow or "one and part of the next", with arrows and dots.',
        code: '<ui-carousel per-view="1" per-view-m="2" per-view-l="3" peek label="Featured">\n  <ui-card>…</ui-card>\n  <ui-card>…</ui-card>\n</ui-carousel>',
        values: { navigation: 'both | arrows | dots | none', gap: 'small | medium | large' },
        attributes: [
          { name: 'per-view', type: 'number', values: '1–6', description: 'Visible items; also per-view-s, per-view-m, per-view-l and per-view-xl' },
        ],
        slots: ['(default): carousel items'],
      },
      {
        tag: 'ui-drawer',
        description: 'Side panel on a native <dialog>: it sits above everything, traps the focus and blocks the rest of the page.',
        code: '<ui-button data-ui-toggle="menu-demo">Open panel</ui-button>\n<ui-drawer id="menu-demo" label="Menu" overlay>\n  <nav>…</nav>\n</ui-drawer>',
        values: { mode: 'slide | push | reveal | none', 'bg-close': 'false to not close on outside click', 'esc-close': 'false to not close with Escape', 'close-button': 'false to hide the close button' },
        methods: ['show(): Promise<boolean>', 'hide(reason?): Promise<boolean>', 'toggle(): Promise<boolean>'],
        events: ['ui-before-show (cancelable)', 'ui-shown', 'ui-before-hide (cancelable, detail.reason)', 'ui-hidden (detail.reason)'],
        slots: ['(default): panel content'],
      },
      {
        tag: 'ui-modal',
        description: 'Modal window on a native <dialog>: top layer, trapped focus and inert page.',
        code: '<ui-button data-ui-toggle="notice-demo" variant="primary">Open modal</ui-button>\n<ui-modal id="notice-demo" size="large">\n  <ui-heading slot="header" level="2">Title</ui-heading>\n  Content\n  <div slot="footer"><ui-button data-ui-toggle="notice-demo">Close</ui-button></div>\n</ui-modal>',
        values: { size: 'default (600px) | large (1200px) | full', 'bg-close': 'false to not close on outside click', 'esc-close': 'false to not close with Escape', 'close-button': 'false to hide the close button' },
        methods: ['show(): Promise<boolean>', 'hide(reason?): Promise<boolean>', 'toggle(): Promise<boolean>'],
        events: ['ui-before-show (cancelable)', 'ui-shown', 'ui-before-hide (cancelable, detail.reason)', 'ui-hidden (detail.reason)'],
        slots: ['header: title', '(default): content', 'footer: actions'],
        notes: ['alert: role "alertdialog", for confirmations that require an answer.'],
      },
      {
        tag: 'ui-navbar',
        description: 'Navigation bar with logo / left / center / right zones and a mobile menu.',
        code: '<ui-navbar label="Main" sticky>\n  <a slot="logo" href="/">Brand</a>\n  <ui-navbar-item slot="left" href="/">Home</ui-navbar-item>\n  <ui-navbar-item slot="right" href="/docs">Docs</ui-navbar-item>\n</ui-navbar>',
        values: { transparent: 'light | dark', drawer: 'id of a ui-drawer opened by the menu button on mobile' },
        slots: ['logo: brand', 'left: links on the left', 'center: centered links', 'right: links on the right'],
      },
      {
        tag: 'ui-notification',
        description: 'Notification (toast). It is usually created with notify(), which returns the element as a control.',
        codes: [
          { language: 'js', code: "import { notify } from '@jesusuzcategui/giselo-package-frontend';\n\nconst n = notify({ message: 'Saved', status: 'success' });\nn.closed.then((reason) => console.log('closed by', reason)); // timeout | button | escape | api" },
        ],
        values: { status: 'default | primary | success | warning | danger', timeout: 'ms until it closes itself (0 = it never closes itself)', group: 'group to close them together with closeAll(group)' },
        methods: ['close(reason?): Promise', 'closed: Promise<reason>'],
        events: ['ui-shown', 'ui-before-hide (cancelable, detail.reason)', 'ui-hidden (detail.reason)'],
        slots: ['(default): message (text, never HTML)'],
        notes: ['The timer pauses with the mouse over it or with the focus inside.'],
      },
    ],
  },
  {
    id: 'layout',
    title: 'Layout',
    components: [
      {
        tag: 'ui-container',
        description: 'Centered container with a max width and responsive side margins.',
        code: '<ui-container size="small">…</ui-container>',
        values: { size: 'xsmall | small | default | large | xlarge | full' },
        slots: ['(default): content'],
      },
      {
        tag: 'ui-grid',
        description: 'Responsive 12-column grid: a shortcut for equal children (columns) or fine control per child (span).',
        code: '<ui-grid columns="1" columns-m="2" columns-l="4" gap="small">\n  <div>1</div>\n  <div>2</div>\n</ui-grid>\n\n<ui-grid>\n  <div span="12" span-m="8">Main</div>\n  <div span="12" span-m="4">Side</div>\n</ui-grid>',
        values: { gap: 'small | medium | large | collapse' },
        attributes: [
          { name: 'columns', type: 'number', values: '1–6', description: 'Equal children per row; also columns-s, columns-m, columns-l and columns-xl' },
          { name: 'span', type: 'number', values: '1–12', description: 'On each child: columns it takes; also span-s, span-m, span-l and span-xl' },
        ],
        slots: ['(default): cells'],
      },
    ],
  },
];
