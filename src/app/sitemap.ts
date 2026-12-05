import type { MetadataRoute } from "next";

const ROUTES = ["", "/about", "/activities", "/packages", "/dining", "/gallery", "/contact", "/booking"];

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const now = new Date();
  return ROUTES.map((route) => ({
    url: `${base}${route || "/"}`,
    lastModified: now,
    changeFrequency: route === "" ? "daily" : "weekly",
    priority: route === "" ? 1 : route === "/booking" ? 0.9 : 0.8,
  }));
}
