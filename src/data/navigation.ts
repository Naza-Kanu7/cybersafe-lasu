import { landingAnchors } from "@/data/landing";
import { resourcesPrivacyHref } from "@/data/resources";
import type { FooterGroup, NavLink } from "@/types/navigation";

export const mainNavLinks: readonly NavLink[] = [
  { href: "/modules", label: "Modules" },
  { href: "/dashboard", label: "Dashboard", account: true },
  { href: "/resources", label: "Resources" },
];

export const authNavLinks: readonly NavLink[] = [
  { href: "/register", label: "Register" },
  { href: "/login", label: "Login", prominent: true },
];

export const accountMenuLinks: readonly NavLink[] = [
  { href: "/profile", label: "Profile" },
  { href: "/dashboard", label: "Dashboard" },
];

export const adminNavLink: NavLink = { href: "/admin", label: "Admin" };

export const footerBlurb =
  "Self-paced cybersecurity training for Lagos State University students.";

export const footerColumns: readonly FooterGroup[] = [
  {
    title: "Learn",
    links: [
      { href: "/modules", label: "Modules" },
      { href: `/#${landingAnchors.learn}`, label: "What you'll learn" },
      { href: `/#${landingAnchors.how}`, label: "How it works" },
      { href: "/resources", label: "Resources" },
    ],
  },
  {
    title: "Account",
    links: [
      { href: "/login", label: "Login" },
      { href: "/register", label: "Register" },
      { href: "/dashboard", label: "Dashboard" },
    ],
  },
  {
    title: "Study",
    links: [
      { href: "/consent", label: "Consent" },
      { href: resourcesPrivacyHref, label: "Privacy notice" },
    ],
  },
];
