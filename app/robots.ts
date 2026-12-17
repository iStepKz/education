import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

const privatePaths = ["/api/", "/admin", "/dashboard", "/login", "/register", "/reset-password", "/verify-email", "/forgot-password"];

const publicRule = {
  allow: "/",
  disallow: privatePaths,
};

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", ...publicRule },
      {
        userAgent: [
          "Googlebot",
          "Bingbot",
          "Yandex",
          "YandexBot",
          "GPTBot",
          "ChatGPT-User",
          "OAI-SearchBot",
          "ClaudeBot",
          "Claude-SearchBot",
          "Claude-User",
          "anthropic-ai",
          "Google-Extended",
          "PerplexityBot",
          "Applebot",
          "Applebot-Extended",
        ],
        ...publicRule,
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
