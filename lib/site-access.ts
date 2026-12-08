/**
 * Whether this deployment may be seen by the public.
 *
 * vujlabel.com went live before it was ready: the whole shop was browsable,
 * checkout and all, and the build that was serving it answered a GET on
 * /api/test-brevo — a route that mailed a real order confirmation. So the
 * switch now fails closed. A deployment is private until publishing is stated
 * as an explicit act:
 *
 *   nothing set        → private. Every request needs the preview password and
 *                        no response may be indexed.
 *   SITE_PUBLIC=1      → public. The launch state; the gate and the noindex
 *                        both lift.
 *
 * The password is SITE_ACCESS_PASSWORD and the username SITE_ACCESS_USER
 * (default "vuj"). With the site private and no password set, nothing is
 * served at all — a locked door rather than an open one.
 *
 * .env.local carries SITE_PUBLIC=1 so the gate stays out of local work.
 */

const PUBLIC_VALUES = new Set(["1", "true", "yes", "on", "public"]);

/** Whether this deployment is allowed to be seen by the public. */
export function isPublic(): boolean {
  const flag = (process.env.SITE_PUBLIC ?? "").trim().toLowerCase();

  return PUBLIC_VALUES.has(flag);
}

/** The credentials the preview asks for while the site is not public. */
export function previewCredentials(): { user: string; password: string } {
  return {
    user: (process.env.SITE_ACCESS_USER ?? "").trim() || "vuj",
    password: process.env.SITE_ACCESS_PASSWORD ?? "",
  };
}
