import type { MetadataRoute } from "next";

export const dynamic = "force-static";

/** Private preview: ask every crawler to stay out (exported as out/robots.txt). Change only at approved launch. */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", disallow: "/" } };
}
