import type { MetadataRoute } from "next";

import { isPublic } from "@/lib/site-access";

/**
 * A pre-launch site has no business in a search index. While the deployment is
 * private the whole domain is disallowed, and publishing lifts it in the same
 * breath as the password gate — see lib/site-access.ts.
 *
 * Read at request time rather than frozen into the build, so lifting the gate
 * does not depend on remembering to redeploy with a different variable.
 */
export const dynamic = "force-dynamic";

export default function robots(): MetadataRoute.Robots {
  if (!isPublic()) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }

  return { rules: { userAgent: "*", allow: "/" } };
}
