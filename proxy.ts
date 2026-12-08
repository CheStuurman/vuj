import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { isPublic, previewCredentials } from "@/lib/site-access";

/**
 * The gate that keeps the pre-launch site off the open web.
 *
 * Every request — pages, images, API routes, robots.txt — is answered with 401
 * and a password prompt until correct Basic credentials arrive, and every
 * response carries noindex so nothing that is reached can be collected by a
 * crawler. The switch that lifts all of it is SITE_PUBLIC in lib/site-access.ts.
 *
 * This is a curtain, not an authorisation system: one shared password, held by
 * the people building the site. Real accounts are a separate job, and the
 * checkout API must not rely on this to keep order data safe.
 */

const REALM = "Vuj private preview";

function locked(message: string, status: number, headers?: HeadersInit) {
  return new NextResponse(message, {
    status,
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "no-store",
      "x-robots-tag": "noindex, nofollow, noarchive",
      ...headers,
    },
  });
}

/** Compares without leaking where two strings first differ. */
function sameString(a: string, b: string): boolean {
  if (a.length !== b.length) return false;

  let difference = 0;

  for (let i = 0; i < a.length; i += 1) {
    difference |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }

  return difference === 0;
}

/** Whether the Authorization header carries the preview credentials. */
function holdsCredentials(
  header: string | null,
  user: string,
  password: string
): boolean {
  if (!header?.toLowerCase().startsWith("basic ")) return false;

  let decoded: string;

  try {
    decoded = atob(header.slice(6).trim());
  } catch {
    return false;
  }

  const separator = decoded.indexOf(":");

  if (separator < 0) return false;

  return (
    sameString(decoded.slice(0, separator), user) &&
    sameString(decoded.slice(separator + 1), password)
  );
}

export function proxy(request: NextRequest) {
  if (isPublic()) return NextResponse.next();

  const { user, password } = previewCredentials();

  if (!password) {
    return locked(
      "This site is not public yet, and no preview password is configured.",
      503
    );
  }

  if (!holdsCredentials(request.headers.get("authorization"), user, password)) {
    return locked("This site is not public yet.", 401, {
      "www-authenticate": `Basic realm="${REALM}", charset="UTF-8"`,
    });
  }

  const response = NextResponse.next();

  // Nothing behind the gate may be cached by the host's edge or by a crawler.
  response.headers.set("x-robots-tag", "noindex, nofollow, noarchive");
  response.headers.set("cache-control", "private, no-store");

  return response;
}
