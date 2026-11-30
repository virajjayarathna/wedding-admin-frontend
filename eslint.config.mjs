import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import boundariesPlugin from "eslint-plugin-boundaries";
import securityPlugin from "eslint-plugin-security";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  securityPlugin.configs.recommended,
  {
    plugins: { boundaries: boundariesPlugin },
    settings: {
      "boundaries/elements": [
        { type: "feature", pattern: "src/features/*/**", capture: ["feature"] },
        { type: "app", pattern: "src/app/**" },
        { type: "lib", pattern: "src/lib/**" },
        { type: "components", pattern: "src/components/**" },
      ],
    },
    rules: {
      // One feature folder may not reach into another's internals — only
      // into src/lib, src/components, or its own files. Keeps the
      // feature-folder split from degrading back into a tangle.
      "boundaries/dependencies": [
        "error",
        {
          default: "allow",
          policies: [
            {
              from: [{ element: { type: "feature" } }],
              disallow: [
                {
                  to: { element: { type: "feature", captured: { feature: "!{{from.feature}}" } } },
                  message: "Features may not import each other's internals. Share code via src/lib or src/components.",
                },
              ],
            },
          ],
        },
      ],
    },
  },
  {
    files: ["**/*.test.ts", "**/*.test.tsx", "**/*.spec.ts", "**/*.spec.tsx", "playwright/**", "e2e/**"],
    rules: {
      "security/detect-non-literal-fs-filename": "off",
      "security/detect-object-injection": "off",
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "playwright-report/**",
    "test-results/**",
  ]),
]);

export default eslintConfig;
