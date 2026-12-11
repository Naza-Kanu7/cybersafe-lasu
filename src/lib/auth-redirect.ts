const LEARNER_PREFIXES = ["/dashboard", "/modules", "/consent", "/assessment"] as const;
const ACCOUNT_PREFIXES = ["/profile"] as const;
const ADMIN_PREFIXES = ["/admin"] as const;

function isSafeInternal(value: string): boolean {
  return value.startsWith("/") && !value.startsWith("//") && !value.includes("\\");
}

function pathOnly(value: string): string {
  return value.split(/[?#]/, 1)[0] ?? "";
}

function matches(path: string, prefixes: readonly string[]): boolean {
  return prefixes.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));
}

/** Keeps post-login navigation on learner pages, profile, and admin. Anything else goes to the dashboard. */
export function safeNextPath(value: string | null): string {
  if (!value || !isSafeInternal(value)) {
    return "/dashboard";
  }

  const path = pathOnly(value);
  if (
    matches(path, LEARNER_PREFIXES) ||
    matches(path, ACCOUNT_PREFIXES) ||
    matches(path, ADMIN_PREFIXES)
  ) {
    return value;
  }

  return "/dashboard";
}

/**
 * Guest continue opens learner pages.
 * An account page, such as profile, sends the guest to the modules list.
 */
export function safeGuestNextPath(value: string | null): string {
  if (!value || !isSafeInternal(value)) {
    return "/dashboard";
  }

  const path = pathOnly(value);
  if (matches(path, ACCOUNT_PREFIXES)) {
    return "/modules";
  }
  if (matches(path, LEARNER_PREFIXES)) {
    return value;
  }

  return "/dashboard";
}
