import { describe, expect, it } from "vitest";
import {
  isModuleContentPath,
  moduleContentPaths,
  shouldPrecacheAllModules,
} from "@/lib/offline-content";

describe("moduleContentPaths", () => {
  const paths = moduleContentPaths();

  it("includes the catalogue, a lesson, a quiz, and a scenario", () => {
    expect(paths).toContain("/");
    expect(paths).toContain("/modules");
    expect(paths).toContain("/modules/phishing");
    expect(paths).toContain("/modules/phishing/lesson/phishing-fake-fees-links");
    expect(paths).toContain("/modules/phishing/quiz");
    expect(paths).toContain("/modules/phishing/scenario");
    expect(paths).toContain("/modules/phishing/scenario/phishing-fees-invoice");
  });

  it("stays on the module routes", () => {
    expect(paths.every((path) => isModuleContentPath(path))).toBe(true);
    expect(isModuleContentPath("/admin")).toBe(false);
    expect(isModuleContentPath("/login")).toBe(false);
    expect(isModuleContentPath("/resources")).toBe(false);
  });
});

describe("shouldPrecacheAllModules", () => {
  it("downloads the course when the link looks fine", () => {
    expect(shouldPrecacheAllModules(undefined)).toBe(true);
    expect(shouldPrecacheAllModules({ effectiveType: "4g" })).toBe(true);
  });

  it("skips the bulk download on data saver or a slow link", () => {
    expect(shouldPrecacheAllModules({ saveData: true, effectiveType: "4g" })).toBe(false);
    expect(shouldPrecacheAllModules({ effectiveType: "2g" })).toBe(false);
    expect(shouldPrecacheAllModules({ effectiveType: "3g" })).toBe(false);
    expect(shouldPrecacheAllModules({ effectiveType: "slow-2g" })).toBe(false);
  });
});
