// ESLint flat config.
//
// Uses only packages that officially support ESLint 10 (no peer-dependency warnings):
//   @eslint/js, typescript-eslint, @next/eslint-plugin-next, eslint-plugin-react-hooks.
// `eslint-config-next` is NOT used: three plugins it bundles (eslint-plugin-react,
// eslint-plugin-import, eslint-plugin-jsx-a11y) declare support only up to ESLint 9.
// Accessibility is covered by the Playwright keyboard tests until a supported
// jsx-a11y release exists. See README.md, "Dependency versions".
import js from "@eslint/js";
import nextPlugin from "@next/eslint-plugin-next";
import reactHooks from "eslint-plugin-react-hooks";
import { defineConfig, globalIgnores } from "eslint/config";
import tseslint from "typescript-eslint";

const nodeGlobals = {
  process: "readonly",
  console: "readonly",
  URL: "readonly",
  Buffer: "readonly",
};

export default defineConfig([
  globalIgnores([".next/**", "out/**", "node_modules/**", "next-env.d.ts", "playwright-report/**", "test-results/**", "preview-snapshot/**", "tests/reference/**", "scripts/services-3d/**"]),
  js.configs.recommended,
  ...tseslint.configs.recommended,
  nextPlugin.configs["core-web-vitals"],
  reactHooks.configs.flat["recommended-latest"],
  {
    files: ["scripts/**/*.mjs", "*.mjs"],
    languageOptions: { globals: nodeGlobals },
  },
]);
