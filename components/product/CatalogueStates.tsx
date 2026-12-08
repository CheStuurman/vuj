/*
 * The two catalogue states, lifted out of app/shop/page.tsx so the home
 * page's catalogue block and the shop's hero list can share them
 * instead of each carrying a copy.
 */

/*
 * Shown when the catalogue could not be read. The project behind it is a
 * Free-plan Supabase instance, which pauses itself after a week of low
 * activity, so this state is reachable in normal operation: the page says
 * what happened and offers a retry instead of showing an empty room.
 */
export function CatalogUnavailable({
  retrying,
  onRetry,
}: {
  retrying: boolean;
  onRetry: () => void;
}) {
  return (
    <section
      className="
        flex
        flex-col
        items-center
        gap-5
        border-t
        border-black
        px-5
        py-20
        text-center
      "
    >
      <p className="text-[13px]">The shop is temporarily unavailable</p>

      <p className="max-w-md text-[13px] text-neutral-500">
        We could not load the collection. Please try again.
      </p>

      <button
        type="button"
        onClick={onRetry}
        disabled={retrying}
        className="
          border
          border-black
          px-8
          py-2
          text-[13px]

          text-black
          transition

          hover:bg-black
          hover:text-white

          disabled:cursor-default
          disabled:opacity-60
        "
      >
        {retrying ? "Retrying…" : "Try again"}
      </button>
    </section>
  );
}

/*
 * Shown when the catalogue loaded but holds no active products, so a
 * genuinely empty shop never looks like a broken page.
 */
export function EmptyCollection() {
  return (
    <section
      className="
        flex
        flex-col
        items-center
        gap-5
        border-t
        border-black
        px-5
        py-20
        text-center
      "
    >
      <p className="text-[13px]">The collection is not available yet</p>

      <p className="max-w-md text-[13px] text-neutral-500">
        New pieces are on their way. Please check back soon.
      </p>
    </section>
  );
}
