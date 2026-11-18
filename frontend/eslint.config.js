import js from "@eslint/js";
import globals from "globals";
import pluginVue from "eslint-plugin-vue";
import pluginCypress from "eslint-plugin-cypress";
import vueI18n from "@intlify/eslint-plugin-vue-i18n";
import { readFileSync } from "node:fs";
import { RAW_TEXT_RULE, RAW_TEXT_EXEMPT } from "./scripts/i18n-lint.mjs";

// FE4: the .vue files that still have raw text; check:i18n makes the list shrink
const i18nBaseline = JSON.parse(readFileSync(new URL("./scripts/check-i18n.baseline.json", import.meta.url), "utf8"));
import { defineConfig, globalIgnores } from "eslint/config";

export default defineConfig([
  globalIgnores(["dist/**", "coverage/**"]),
  { files: ["**/*.{js,mjs,cjs,vue}"], plugins: { js }, extends: ["js/recommended"], languageOptions: { globals: globals.browser } },
  pluginVue.configs["flat/essential"],
  {
    // Vitest runs with globals: true (vite.config.js)
    files: ["**/*.{spec,test}.js", "tests/**/*.js", "vitest.setup.js"],
    languageOptions: { globals: globals.vitest },
  },
  {
    // M25 (T79, T80, decision Q19): views and components only render; their
    // data comes through the stores, which use the api/ layer
    files: ["src/views/**/*.{js,vue}", "src/components/**/*.{js,vue}"],
    ignores: ["**/*.{spec,test}.js"],
    rules: {
      "no-restricted-imports": ["error", {
        // review M25: the HTTP client itself (axios) as well
        patterns: [{
          group: ["@/api", "@/api/*", "**/api/*", "axios"],
          message: "Views and components get their data through a store (decision Q19).",
        }],
      }],
      "no-restricted-globals": ["error", {
        name: "fetch",
        message: "Views and components get their data through a store (decision Q19).",
      }],
      "no-restricted-properties": ["error", {
        object: "window",
        property: "fetch",
        message: "Views and components get their data through a store (decision Q19).",
      }],
    },
  },
  {
    // FE4 (decisions L1-L3): every UI text comes from src/locales; templates of
    // files off the baseline may not hold raw text
    files: ["src/**/*.vue"],
    ignores: [...i18nBaseline.map((file) => `src/${file}`), ...RAW_TEXT_EXEMPT],
    plugins: { "@intlify/vue-i18n": vueI18n },
    rules: { "@intlify/vue-i18n/no-raw-text": RAW_TEXT_RULE },
  },
  {
    // FE1: the check and screenshot scripts run in Node
    files: ["scripts/**/*.mjs"],
    languageOptions: { globals: globals.node },
  },
  {
    files: ["cypress/**/*.js", "cypress.config.js"],
    extends: [pluginCypress.configs.globals],
  },
]);
