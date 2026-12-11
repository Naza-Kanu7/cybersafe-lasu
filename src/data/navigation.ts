import { resourcesPrivacyHref } from "@/data/resources";
import type { NavLink } from "@/types/navigation";

export const mainNavLinks: readonly NavLink[] = [
  { href: "/modules", label: "Modules" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/resources", label: "Resources" },
  { href: "/register", label: "Register" },
  { href: "/login", label: "Login", prominent: true },
];

export const adminNavLink: NavLink = { href: "/admin", label: "Admin" };

export const footerLinks: readonly NavLink[] = [
  { href: "/resources", label: "Resources" },
  { href: resourcesPrivacyHref, label: "Privacy notice" },
];
