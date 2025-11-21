/**
 * @file
 * Jest configuration file.
 */

import type { Config } from "jest";
import { createDefaultEsmPreset, ESM_TS_TRANSFORM_PATTERN } from "ts-jest";

const defaultEsmPreset = createDefaultEsmPreset();
const defaultTsJestTransform = defaultEsmPreset.transform[ESM_TS_TRANSFORM_PATTERN][1];

const config: Config = {
  ...defaultEsmPreset,
  setupFiles: ["<rootDir>/test/config/env-var.ts"],
  testEnvironment: "node",
  transform: {
    [ESM_TS_TRANSFORM_PATTERN]: ["ts-jest", { ...defaultTsJestTransform, tsconfig: "tsconfig.jest.json" }]
  }
};

export default config;
