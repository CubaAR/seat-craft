import globals from "globals";
import { baseConfig } from "./base.mjs";

export const nodeConfig = [
  ...baseConfig,
  {
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: "module",
      globals: {
        ...globals.node,
      },
    },
  },
];
