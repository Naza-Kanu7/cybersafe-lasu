export const siteName = "CyberSafe LASU";

export const siteDescription =
  "Self-paced cybersecurity awareness training for Lagos State University students. Lessons, quizzes, and scenarios on phishing, passwords, and scams.";

/**
 * Absolute origin for metadata, robots.txt, and the sitemap.
 * Defaults to the local dev server when NEXT_PUBLIC_SITE_URL is unset.
 */
export function siteUrl(): URL {
  const configured = process.env.NEXT_PUBLIC_SITE_URL;
  if (!configured) {
    return new URL("http://localhost:3000");
  }

  return new URL(configured);
}
