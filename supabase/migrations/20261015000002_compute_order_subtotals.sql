/*
 * An order's subtotal is written by the database, not by whoever
 * inserted the row.
 *
 * Orders are inserted with the public anon key — the same key the
 * shop's own API uses, and the same key that ships inside the browser
 * bundle — so anything the shop can insert, a hand-written request can
 * insert too. Until now that included the subtotal, which is the
 * number the payment routes charge (lib/services/charge.ts), so an
 * order row claiming R1.00 could have been paid for at R1.00 and
 * shipped.
 *
 * The API already prices every line against the catalogue before it
 * writes anything (lib/services/orders.ts). This makes the stored
 * subtotal agree with those lines in the database rather than on
 * trust: whenever a line is added to an order, the subtotal is
 * recomputed from the catalogue's own prices, so a line that was not
 * priced from the catalogue cannot lower the total. Lines whose
 * garment no longer exists do not count at all; if no line counts,
 * the stored subtotal is left as it is.
 *
 * Existing rows are deliberately left alone. Recomputing history
 * against today's prices would rewrite what customers were quoted,
 * and this migration is applied at the same time as the R1,299.99
 * price change.
 *
 * Apply with: supabase db push, or paste this into the Supabase
 * dashboard SQL editor.
 */

create or replace function public.recompute_order_subtotal()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  /*
   * security definer so the update runs as the function's owner:
   * the anon key cannot update public.orders (no update policy), and
   * this is the shop's own arithmetic, not the caller's.
   */
  update public.orders as o
     set subtotal = (
           select coalesce(sum(p.price * oi.quantity), o.subtotal)
             from public.order_items as oi
             join public.products as p on p.id = oi.product_id
            where oi.order_id = new.order_id
         )
   where o.id = new.order_id;

  return null;
end;
$$;

drop trigger if exists order_items_recompute_subtotal on public.order_items;

create trigger order_items_recompute_subtotal
  after insert on public.order_items
  for each row
  execute function public.recompute_order_subtotal();

-- Check after applying:
--   select o.id, o.subtotal, sum(p.price * oi.quantity) as lines_total
--     from public.orders o
--     join public.order_items oi on oi.order_id = o.id
--     join public.products p on p.id = oi.product_id
--    group by o.id, o.subtotal;
-- An order placed after this migration should read subtotal = lines_total.
