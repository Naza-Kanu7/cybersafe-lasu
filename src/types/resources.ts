/** A term from the modules, with a short definition. */
export type GlossaryEntry = {
  id: string;
  term: string;
  definition: string;
  /** Module titles where the term is used. */
  modules: readonly string[];
};

/** One action after a student has already been scammed. */
export type ScamStep = {
  id: string;
  title: string;
  body: string;
};

/**
 * A contact line that is not confirmed.
 * `prompt` says what to write after it has been checked.
 */
export type UnverifiedContact = {
  id: string;
  label: string;
  prompt: string;
};

/** An office a student can report to, with unverified contact lines. */
export type ReportAuthority = {
  id: string;
  name: string;
  /** When this office is the right place to report. */
  when: string;
  guidance: string;
  contacts: readonly UnverifiedContact[];
};

export type PrivacySection = {
  id: string;
  title: string;
  paragraphs: readonly string[];
};
