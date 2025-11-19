/**
 * @file
 * Jest configuration file.
 */

import type { Config } from "jest";
import { createDefaultEsmPreset } from "ts-jest";

const config: Config = {
  ...createDefaultEsmPreset(),
  testEnvironment: "node",
  setupFiles: ["<rootDir>/test/config/env-var.ts"],
  transform: {
    "^.+\\.(js|jsx|ts|tsx)$": [
      "ts-jest",
      {
        tsconfig: "tsconfig.jest.json"
      }
    ]
  }
};

export default config;
