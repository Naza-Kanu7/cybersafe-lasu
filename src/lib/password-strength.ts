import type { PasswordRequirement } from "@/types/scenario";

/** Shown beside the builder. The check never leaves the page. */
export const PASSWORD_PRIVACY_NOTE =
  "This check runs in your browser. Nothing is stored or sent.";

/**
 * Substrings that make a passphrase easy to guess.
 * Compared without regard to letter case.
 */
export const EASY_GUESSES = [
  "lasu",
  "password",
  "qwerty",
  "123456",
  "123456789",
  "iloveyou",
  "letmein",
  "admin",
  "welcome",
  "football",
  "matric",
  "asdfgh",
] as const;

export type PasswordStrengthLabel = "Nothing typed" | "Weak" | "Fair" | "Good" | "Strong";

export type PasswordStrength = {
  /** 0 when the field is empty, otherwise 1–4. */
  score: 0 | 1 | 2 | 3 | 4;
  label: PasswordStrengthLabel;
  detail: string;
};

export type RequirementCheck = {
  label: string;
  met: boolean;
};

/**
 * Length carries the score. A symbol adds a little. Easy guesses are held down.
 * Runs on whatever string the page already has. It does not keep a copy.
 */
export function measurePasswordStrength(password: string): PasswordStrength {
  const value = password.trim();
  if (value === "") {
    return {
      score: 0,
      label: "Nothing typed",
      detail: "Type a passphrase to see its strength.",
    };
  }

  const length = passphraseLength(value);
  const words = countWords(value);
  const classes = characterClasses(value);
  let score = Math.min(78, length * 4);
  if (words >= 4) {
    score += 16;
  } else if (words === 3) {
    score += 8;
  }
  if (classes > 1) {
    score += Math.min(8, (classes - 1) * 3);
  }

  if (length < 8) {
    score = Math.min(score, 24);
  } else if (length < 12) {
    score = Math.min(score, 48);
  } else if (length < 16) {
    score = Math.min(score, 70);
  }

  const fragment = easyGuess(value);
  const sequence = hasSequence(value);
  const repeat = hasRepeatedRun(value);
  if (fragment) {
    score = Math.min(score, 20);
  } else if (sequence) {
    score = Math.min(score, 36);
  } else if (repeat) {
    score = Math.min(score, 36);
  }

  const rounded = Math.round(Math.max(1, Math.min(100, score)));
  const band = strengthBand(rounded);

  return {
    score: band,
    label: strengthLabel(band),
    detail: strengthDetail({ band, words, fragment, sequence, repeat }),
  };
}

export function checkPasswordRequirements(
  password: string,
  requirements: readonly PasswordRequirement[],
): readonly RequirementCheck[] {
  return requirements.map((requirement) => ({
    label: requirement.label,
    met: requirementMet(password, requirement),
  }));
}

export function assertPasswordStrengthSamples(): void {
  const empty = measurePasswordStrength("");
  if (empty.score !== 0) {
    throw new Error("an empty passphrase should not score");
  }

  assertBand("Lasu@123", 1);
  assertBand("password", 1);
  assertBand("Tr0ub4dor&3", 2);
  assertBand("sun river market pencil", 4);

  const checks = checkPasswordRequirements("sun river market pencil", [
    { type: "min-length", length: 16, label: "At least 16 characters" },
    { type: "min-words", count: 4, label: "At least 4 words" },
    {
      type: "excludes",
      fragments: ["lasu", "password"],
      label: "Leaves out lasu and password",
    },
  ]);
  if (checks.some((check) => !check.met)) {
    throw new Error("the sample passphrase should pass the sample checks");
  }

  const weak = checkPasswordRequirements("Lasu@123", [
    { type: "min-length", length: 16, label: "At least 16 characters" },
    { type: "excludes", fragments: ["lasu"], label: "Leaves out lasu" },
  ]);
  if (weak.some((check) => check.met)) {
    throw new Error("Lasu@123 should fail the sample checks");
  }
}

function assertBand(password: string, band: PasswordStrength["score"]): void {
  const result = measurePasswordStrength(password);
  if (result.score !== band) {
    throw new Error(`"${password}" scored ${result.score}, expected ${band}`);
  }
}

function requirementMet(password: string, requirement: PasswordRequirement): boolean {
  const value = password.trim();
  if (value === "") {
    return false;
  }

  switch (requirement.type) {
    case "min-length":
      return passphraseLength(value) >= requirement.length;
    case "min-words":
      return countWords(value) >= requirement.count;
    case "uppercase":
      return /\p{Lu}/u.test(value);
    case "lowercase":
      return /\p{Ll}/u.test(value);
    case "digit":
      return /\p{Nd}/u.test(value);
    case "symbol":
      return Array.from(value).some((char) => isSymbol(char));
    case "excludes":
      return requirement.fragments.every(
        (fragment) => !value.toLowerCase().includes(fragment.trim().toLowerCase()),
      );
  }
}

function passphraseLength(password: string): number {
  return Array.from(password).length;
}

function countWords(password: string): number {
  if (password.trim() === "") {
    return 0;
  }

  return password
    .trim()
    .split(/\s+/)
    .filter((word) => /\p{L}{2,}/u.test(word)).length;
}

function characterClasses(password: string): number {
  const chars = Array.from(password);
  const present = [
    chars.some((char) => /\p{Ll}/u.test(char)),
    chars.some((char) => /\p{Lu}/u.test(char)),
    chars.some((char) => /\p{Nd}/u.test(char)),
    chars.some((char) => isSymbol(char)),
  ];
  return present.filter(Boolean).length;
}

function isSymbol(char: string): boolean {
  return !/\p{L}/u.test(char) && !/\p{Nd}/u.test(char) && !/\s/u.test(char);
}

function easyGuess(password: string): string | null {
  const haystack = password.toLowerCase();
  const matches = EASY_GUESSES.filter((fragment) => haystack.includes(fragment));
  const longest = matches.sort((left, right) => right.length - left.length)[0];
  return longest ?? null;
}

function hasSequence(password: string): boolean {
  const chars = Array.from(password.toLowerCase());
  let run = 1;
  let direction = 0;

  for (let index = 1; index < chars.length; index += 1) {
    const previous = chars[index - 1] ?? "";
    const current = chars[index] ?? "";
    const previousKind = characterKind(previous);
    const currentKind = characterKind(current);
    const step = current.codePointAt(0)! - previous.codePointAt(0)!;
    const stepping = previousKind !== "other" && previousKind === currentKind && Math.abs(step) === 1;

    if (!stepping) {
      run = 1;
      direction = 0;
      continue;
    }

    if (direction === 0 || direction === step) {
      direction = step;
      run += 1;
      if (run >= 4) {
        return true;
      }
      continue;
    }

    direction = step;
    run = 2;
  }

  return false;
}

function characterKind(char: string): "letter" | "digit" | "other" {
  if (/\p{L}/u.test(char)) {
    return "letter";
  }
  if (/\p{Nd}/u.test(char)) {
    return "digit";
  }
  return "other";
}

function hasRepeatedRun(password: string): boolean {
  return /(.)\1{3,}/u.test(password);
}

function strengthBand(score: number): 1 | 2 | 3 | 4 {
  if (score <= 25) {
    return 1;
  }
  if (score <= 50) {
    return 2;
  }
  if (score <= 75) {
    return 3;
  }
  return 4;
}

function strengthLabel(band: 1 | 2 | 3 | 4): PasswordStrengthLabel {
  if (band === 1) {
    return "Weak";
  }
  if (band === 2) {
    return "Fair";
  }
  if (band === 3) {
    return "Good";
  }
  return "Strong";
}

function strengthDetail(input: {
  band: 1 | 2 | 3 | 4;
  words: number;
  fragment: string | null;
  sequence: boolean;
  repeat: boolean;
}): string {
  if (input.fragment) {
    return `This contains "${input.fragment}", which is easy to guess. Leave it out.`;
  }
  if (input.sequence) {
    return "A run of letters or digits, such as abcd or 1234, is easy to guess.";
  }
  if (input.repeat) {
    return "Repeating the same character does not make this stronger.";
  }
  if (input.band === 1) {
    return "Too short to rely on. Add unrelated words.";
  }
  if (input.band === 2) {
    return "Longer than a short password, and still worth more words.";
  }
  if (input.band === 3) {
    return "Length is helping. Another word makes it stronger.";
  }
  if (input.words < 4) {
    return "This is long. Four or more words are easier to remember than one long string.";
  }
  return "Long enough to be hard to guess. Keep it to one account.";
}
