import DefaultTheme from 'vitepress/theme';
import type { Theme } from 'vitepress';
import Ui from './Ui.vue';
import './custom.css';

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('Ui', Ui);
  },
} satisfies Theme;
