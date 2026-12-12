import { MetadataRoute } from "next"

// Hardcoded canonical URL — never depends on environment variables
const CANONICAL_BASE_URL = "https://www.kinghousemanagement.com"

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // /login and /stay/* are noindex: Google must be able to fetch them to see that, so they are not blocked here.
        disallow: [
          "/dashboard",
          "/dashboard/*",
          "/api/*",
        ],
      },
      {
        userAgent: "Googlebot",
        allow: "/",
        // /login and /stay/* are noindex: Google must be able to fetch them to see that, so they are not blocked here.
        disallow: [
          "/dashboard",
          "/dashboard/*",
          "/api/*",
        ],
      },
    ],
    sitemap: `${CANONICAL_BASE_URL}/sitemap.xml`,
    host: CANONICAL_BASE_URL,
  }
}
