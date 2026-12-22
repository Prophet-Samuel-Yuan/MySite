import type { MetadataRoute } from "next";
import { getAllNotes } from "@/lib/notes";
import { siteConfig } from "@/config/site";

export const runtime = "edge";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: `${siteConfig.url}/notes`,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${siteConfig.url}/tsubuyaki`,
      changeFrequency: "weekly",
      priority: 0.6,
    },
    ...getAllNotes().map((note) => ({
      url: `${siteConfig.url}/notes/${note.slug}`,
      lastModified: note.date,
    })),
  ];
}
