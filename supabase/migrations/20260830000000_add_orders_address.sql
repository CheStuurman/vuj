-- Add delivery address columns to the orders table.
--
-- Apply with: supabase db push  (or via the Supabase dashboard SQL editor)
-- Once applied, the checkout address fields can be persisted on each order.

alter table public.orders
  add column customer_address text,
  add column customer_city text,
  add column customer_province text,
  add column customer_postal_code text,
  add column customer_country text;
