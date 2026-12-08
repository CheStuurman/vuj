import { createClient } from "@supabase/supabase-js";
import { Database } from "../types/supabase";

/*
 * Every product, order and shipping read in the app goes through this
 * one client, so a request that never settles stalls the page waiting
 * on it. A deadline turns that into an ordinary, reportable failure
 * instead of a shop that loads forever.
 *
 * This matters because the project behind it is a Free-plan Supabase
 * instance: it pauses itself after a week of low activity, and it is
 * briefly unresponsive while it is being resumed. During that window
 * the endpoint can accept a connection and then answer nothing.
 */
const REQUEST_TIMEOUT_MS = 8000;

/*
 * Supabase attaches its own signal when a caller supplies one, so both
 * are honoured rather than ours replacing theirs. AbortSignal.any is
 * missing on older runtimes, hence the feature check; there the
 * deadline wins, because a hung request is the worse failure.
 */
function combineSignals(
  callerSignal: AbortSignal | null | undefined,
  signal: AbortSignal
): AbortSignal {
  const anySignal = (
    AbortSignal as typeof AbortSignal & {
      any?: (signals: AbortSignal[]) => AbortSignal;
    }
  ).any;

  if (!anySignal || !callerSignal) {
    return signal;
  }

  return anySignal([callerSignal, signal]);
}

const fetchWithDeadline: typeof fetch = async (input, init) => {
  const controller = new AbortController();

  const timer = setTimeout(() => {
    controller.abort();
  }, REQUEST_TIMEOUT_MS);

  try {
    return await fetch(input, {
      ...init,
      signal: combineSignals(init?.signal, controller.signal),
    });
  } finally {
    clearTimeout(timer);
  }
};

export const supabase = createClient<Database>(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  {
    global: {
      fetch: fetchWithDeadline,
    },
  }
);

/*
 * The write client.
 *
 * Orders are created with the public anon key, which is the point of it:
 * a browser may add an order and may read nothing it should not. Row level
 * security then withholds updates from that key entirely — a patch of a row
 * that certainly exists matches zero rows, silently and with a 200 — so
 * marking an order paid never worked. A customer could pay and the order
 * stayed pending, no confirmation email went out, and the shop could not
 * tell the difference between a sale and an abandoned bag.
 *
 * The service-role key bypasses row level security, so it is handled as a
 * server secret: it carries no NEXT_PUBLIC_ prefix, which means Next.js
 * replaces it with undefined in every client bundle and this client falls
 * back to the anon key there rather than shipping the key. Only the two
 * writes that a payment gateway has authorised use it — marking an order
 * paid, and cancelling one — through lib/services/orders.ts.
 *
 * With the key unset this degrades to exactly the old behaviour, and
 * markOrderPaid says so in the log rather than pretending it worked.
 */
export const supabaseAdmin: typeof supabase = process.env
  .SUPABASE_SERVICE_ROLE_KEY
  ? createClient<Database>(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY,
      {
        auth: { persistSession: false },
        global: {
          fetch: fetchWithDeadline,
        },
      }
    )
  : supabase;

/** Whether privileged writes are possible in this deployment. */
export function hasServiceRole(): boolean {
  return Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY);
}
