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