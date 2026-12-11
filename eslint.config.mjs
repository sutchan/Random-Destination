// eslint.config.mjs v3.6.0
// eslint-config-next@16 为原生 flat config（不再依赖 @rushstack/eslint-patch，
// 后者在 ESLint 9.39 下无法定位内部锚点文件而崩溃）。
import { defineConfig } from "eslint/config";
import next from "eslint-config-next";

export default defineConfig([
  ...next,
  {
    ignores: [".next/**", "out/**", "build/**", "node_modules/**", ".tmp/**", "public/sw.js", "public/workbox-*.js"],
  },
]);
