import type { MetadataRoute } from "next";
import { moduleContentPaths } from "@/lib/offline-content";
import { siteUrl } from "@/lib/site";

const publicPaths = [
  "/",
  "/modules",
  "/resources",
  "/login",
  "/register",
  "/forgot-password",
  "/consent",
  "/dashboard",
  "/assessment/pre",
  "/assessment/post",
  "/feedback",
  "/certificate",
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = siteUrl();
  const paths = new Set<string>([...publicPaths, ...moduleContentPaths()]);

  return [...paths].map((path) => ({
    url: new URL(path, origin).toString(),
  }));
}
