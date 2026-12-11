import { describe, expect, it } from "vitest";
import {
  accountPasswordChecks,
  accountPasswordProblem,
  PASSWORD_STRENGTH_LABEL,
} from "@/lib/account-credentials";
import {
  checkPasswordRequirements,
  measurePasswordStrength,
} from "@/lib/password-strength";

describe("measurePasswordStrength", () => {
  it("gives an empty field no score", () => {
    expect(measurePasswordStrength("")).toEqual({
      score: 0,
      label: "Nothing typed",
      detail: "Type a passphrase to see its strength.",
    });
    expect(measurePasswordStrength("   ").score).toBe(0);
  });

  it("holds easy guesses and short passwords at weak", () => {
    expect(measurePasswordStrength("Lasu@123")).toMatchObject({
      score: 1,
      label: "Weak",
      detail: 'This contains "lasu", which is easy to guess. Leave it out.',
    });
    expect(measurePasswordStrength("password")).toMatchObject({ score: 1, label: "Weak" });
    expect(measurePasswordStrength("abcd")).toMatchObject({
      score: 1,
      label: "Weak",
      detail: "A run of letters or digits, such as abcd or 1234, is easy to guess.",
    });
    expect(measurePasswordStrength("aaaa")).toMatchObject({
      score: 1,
      label: "Weak",
      detail: "Repeating the same character does not make this stronger.",
    });
  });

  it("rates a mixed short password as fair", () => {
    expect(measurePasswordStrength("Tr0ub4dor&3")).toMatchObject({
      score: 2,
      label: "Fair",
    });
  });

  it("rates three longer words as good and four as strong", () => {
    expect(measurePasswordStrength("sun river market")).toMatchObject({
      score: 3,
      label: "Good",
      detail: "Length is helping. Another word makes it stronger.",
    });
    expect(measurePasswordStrength("sun river market pencil")).toMatchObject({
      score: 4,
      label: "Strong",
      detail: "Long enough to be hard to guess. Keep it to one account.",
    });
  });

  it("caps a long keyboard run even when the string is lengthy", () => {
    const result = measurePasswordStrength("abcdefghijkl");
    expect(result.score).toBe(2);
    expect(result.detail).toBe("A run of letters or digits, such as abcd or 1234, is easy to guess.");
  });
});

describe("checkPasswordRequirements", () => {
  const rules = [
    { type: "min-length", length: 16, label: "At least 16 characters" },
    { type: "min-words", count: 4, label: "At least 4 words" },
    { type: "uppercase", label: "An uppercase letter" },
    { type: "lowercase", label: "A lowercase letter" },
    { type: "digit", label: "A number" },
    { type: "symbol", label: "A symbol" },
    {
      type: "excludes",
      fragments: ["lasu", "password"],
      label: "Leaves out lasu and password",
    },
  ] as const;

  it("passes a long passphrase that meets every listed rule", () => {
    const checks = checkPasswordRequirements("Sun River Market Pencil7!", rules);
    expect(checks.every((check) => check.met)).toBe(true);
    expect(checks.map((check) => check.label)).toEqual(rules.map((rule) => rule.label));
  });

  it("fails length, word count, and an excluded fragment", () => {
    const checks = checkPasswordRequirements("Lasu@123", rules);
    const unmet = checks.filter((check) => !check.met).map((check) => check.label);

    expect(unmet).toEqual([
      "At least 16 characters",
      "At least 4 words",
      "Leaves out lasu and password",
    ]);
  });

  it("treats a blank field as failing every rule", () => {
    const checks = checkPasswordRequirements("  ", rules);
    expect(checks.every((check) => !check.met)).toBe(true);
  });

  it("ignores letter case when excluding a fragment", () => {
    const checks = checkPasswordRequirements("LASU river market pencil extra", [
      { type: "excludes", fragments: ["lasu"], label: "Leaves out lasu" },
    ]);
    expect(checks[0]?.met).toBe(false);
  });

  it("does not count a one-letter token as a word", () => {
    const checks = checkPasswordRequirements("a b c d e f", [
      { type: "min-words", count: 4, label: "At least 4 words" },
    ]);
    expect(checks[0]?.met).toBe(false);
  });
});

describe("account password strength", () => {
  const matric = "19009876543";

  it("accepts a passphrase that is good or strong and meets the account rules", () => {
    const password = "Sun River Market7";
    const checks = accountPasswordChecks(password, matric);

    expect(checks.find((check) => check.label === PASSWORD_STRENGTH_LABEL)?.met).toBe(true);
    expect(accountPasswordProblem(password, matric)).toBeNull();
  });

  it("rejects a password that contains the matric number or stays weak", () => {
    expect(accountPasswordProblem("SunRiver19009876543", matric)).toMatch(/matric number/i);
    expect(accountPasswordProblem("Lasu@12345678", matric)).toMatch(/password needs/i);
  });
});
