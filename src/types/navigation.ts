export type NavLink = {
  href: string;
  label: string;
  /** Filled button in the signed-out actions. */
  prominent?: boolean;
  /** Moves into the account menu once a student is signed in. */
  account?: boolean;
};

export type FooterGroup = {
  title: string;
  links: readonly NavLink[];
};
