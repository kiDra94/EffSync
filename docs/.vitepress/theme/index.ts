import DefaultTheme from 'vitepress/theme';
import type { Theme } from 'vitepress';
import { h } from 'vue';
import RunbookMeta from './RunbookMeta.vue';
import Ui from './Ui.vue';
import './custom.css';

export default {
  extends: DefaultTheme,
  // #180: owner and last check above every runbook (front matter `owner`)
  Layout: () => h(DefaultTheme.Layout, null, { 'doc-before': () => h(RunbookMeta) }),
  enhanceApp({ app }) {
    app.component('Ui', Ui);
  },
} satisfies Theme;
