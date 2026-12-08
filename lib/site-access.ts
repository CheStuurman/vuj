/**
 * Whether this deployment may be seen by the public.
 *
 * vujlabel.com went live before it was ready: the whole shop was browsable,
 * checkout and all, and the build that was serving it answered a GET on
 * /api/test-brevo — a route that mailed a real order confirmation. So the
 * switch was made to fail closed: nothing was served without the preview
 * password, and SITE_PUBLIC had to be stated.
 *
 * That held the launch up. Vercel's production environment had no SITE_PUBLIC
 * at all, so after the shop was pushed and built the domain answered 503 to
 * every request — the live site refusing to be a live site, waiting for a
 * variable that someone had to remember to type into a dashboard. A switch
 * that is only thrown from a browser tab is not a launch switch.
 *
 * It now reads both ways off the same variable, and the unset case is decided
 * by where the deployment is running:
 *
 *   SITE_PUBLIC=1                  → public. Explicitly open, anywhere.
 *   SITE_PUBLIC=0                  → private. The kill switch, on any host.
 *   unset, VERCEL_ENV=production   → public. The shop at vujlabel.com, and the
 *                                    only place this is true.
 *   unset, anywhere else           → private. Previews, branch builds, and
 *                                    this machine keep the password gate.
 *
 * The safety the old rule was protecting is kept where it was actually
 * needed: every preview build still fails closed, so nothing unfinished can
 * be reached from a shared link, and /api/test-brevo refuses outright when
 * NODE_ENV is production — the hazard that started this is gated by its own
 * check now, not by the curtain. Taking the live shop down again is
 * SITE_PUBLIC=0 followed by a redeploy, because Vercel hands a deployment the
 * variables it was built with.
 *
 * The password is SITE_ACCESS_PASSWORD and the username SITE_ACCESS_USER
 * (default "vuj"). With a deployment private and no password set, nothing is
 * served at all — a locked door rather than an open one.
 *
 * .env.local carries SITE_PUBLIC=1 so the gate stays out of local work.
 */

const PUBLIC_VALUES = new Set(["1", "true", "yes", "on", "public"]);
const PRIVATE_VALUES = new Set(["0", "false", "no", "off", "private"]);

/** Whether this deployment is allowed to be seen by the public. */
export function isPublic(): boolean {
  const flag = (process.env.SITE_PUBLIC ?? "").trim().toLowerCase();

  if (PUBLIC_VALUES.has(flag)) return true;
  if (PRIVATE_VALUES.has(flag)) return false;

  /* Unset: only the production shop is open by default. */
  return process.env.VERCEL_ENV === "production";
}


/** The credentials the preview asks for while the site is not public. */
export function previewCredentials(): { user: string; password: string } {
  return {
    user: (process.env.SITE_ACCESS_USER ?? "").trim() || "vuj",
    password: process.env.SITE_ACCESS_PASSWORD ?? "",
  };
}
