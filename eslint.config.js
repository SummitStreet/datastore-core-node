import { globalIgnores } from "eslint/config";
import jsdoc from "eslint-plugin-jsdoc";
import simpleImportSort from "eslint-plugin-simple-import-sort";
import eslint from "@eslint/js";
import tseslint from "typescript-eslint";

export default tseslint.config(
  {
    languageOptions: {
      parser: tseslint.parser
    },
    plugins: { tseslint, jsdoc, "simple-import-sort": simpleImportSort },
    extends: [
      eslint.configs.recommended,
      tseslint.configs.recommended,
      tseslint.configs.eslintRecommended,
      jsdoc.configs["flat/contents-typescript-error"]
    ],
    rules: {
      "jsdoc/require-file-overview": "error",
      "jsdoc/require-description": "error",
      "jsdoc/text-escaping": "off",
      "simple-import-sort/imports": "error",
      "simple-import-sort/exports": "error",
      "max-len": [
        "error",
        {
          code: 120,
          comments: 80,
          ignoreRegExpLiterals: true,
          ignoreStrings: true,
          ignoreTemplateLiterals: true,
          ignoreUrls: true
        }
      ]
    },
    files: ["src/**/*.ts", "test/**/*.ts"]
  },
  globalIgnores(["node_modules/**/*", "dist/**/*"])
);
