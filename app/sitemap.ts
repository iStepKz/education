import type { MetadataRoute } from "next";
import { publicPaths } from "@/lib/site";
import { alternates } from "@/lib/seo";
import { getPrograms } from "@/lib/catalog";

const lastModified = new Date("2026-12-17");

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [...publicPaths, ...getPrograms("ru").map(({ slug }) => `/courses/${slug}`)];
  return paths.flatMap((path) => {
    const { languages } = alternates(path, "ru");
    return [languages.ru, languages.kk, languages.en].map((url) => ({
      url,
      lastModified,
      changeFrequency: path === "/" ? "weekly" : "monthly",
      priority: path === "/" ? 1 : 0.9,
      alternates: { languages },
    }));
  });
}
