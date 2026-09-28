import type { MetadataRoute } from "next";

// Robots configuration for web crawlers
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/"],
      },
    ],
    sitemap: "https://mohitkumawat.in/sitemap.xml",
    host: "https://mohitkumawat.in",
  };
}
