import type { MetadataRoute } from "next";

// Sitemap configuration for search engine indexing
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: "https://mohitkumawat.in",
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
  ];
}
