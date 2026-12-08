// FE4: the raw-text rule for templates, shared by eslint.config.js and check:i18n.
// Text that is only punctuation, numbers or the product name needs no translation.
export const RAW_TEXT_RULE = ['error', {
  ignorePattern: '^[-–#:*,.()&+/|%0-9\\s·→←✓✕…]+$',
  ignoreText: ['EffSync'],
}];

// the development-only component catalog (FE3) is a tool, not part of the app
export const RAW_TEXT_EXEMPT = ['src/views/UiCatalogView.vue'];
