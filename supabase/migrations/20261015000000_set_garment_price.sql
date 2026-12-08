/*
 * Headline price: every garment is now R1,299.99.
 *
 * products.price was bigint, so a decimal price could not be stored at all —
 * Postgres rejects the value outright ("invalid input syntax for type
 * bigint: 1299.99") rather than rounding it. Widen the column first.
 *
 * order_items.price and orders.subtotal are already numeric, so the order
 * and payment trail needs no change. Amounts stay in Rands throughout:
 * Paystack converts to cents in toCents() and PayFast formats to 2dp.
 *
 * Apply with: supabase db push, or paste this into the Supabase dashboard
 * SQL editor. The anon key the site runs on cannot write to public.products
 * (an update under RLS matches zero rows), so the app cannot do it itself.
 */

alter table public.products
  alter column price type numeric(10, 2);

update public.products set price = 1299.99 where slug = 'waist-cut-out-dress';

-- Both spellings: the row is called asymmetric-cut-out-dress until
-- 20261020000000 renames it, so this must match whichever name it wears when
-- the price migration is applied.
update public.products set price = 1299.99
 where slug in ('asymmetric-cut-out-dress', 'off-shoulder-cut-out-dress');

update public.products set price = 1299.99 where slug = 'off-shoulder-dress';

update public.products set price = 1299.99 where slug = 'tube-strap-dress';

update public.products set price = 1299.99 where slug = 'back-cut-out-dress';

update public.products set price = 1299.99 where slug = 'back-cut-out-sleeveless-dress';

-- Check after applying:
--   select id, slug, price from public.products order by id;
-- Every active row should read 1299.99.
