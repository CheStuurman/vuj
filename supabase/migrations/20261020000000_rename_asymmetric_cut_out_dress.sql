-- Rename "Asymmetric Cut Out Dress" to "Off Shoulder Cut Out Dress".
--
-- Apply with: supabase db push  (or via the Supabase dashboard SQL editor)
--
-- The gown's neckline is off-shoulder — the cut-outs are at the waist and
-- back — so "asymmetric" described it wrongly. The catalogue name and the
-- slug that becomes the public URL (/shop/<slug>) now both say so, and the
-- photograph moves with the folder it was renamed to in public/.
--
-- The rename has to land in the same migration as the slug: lib/product-images.ts
-- keys its galleries by slug, and productImageFor() falls back to image_url for
-- anything it does not recognise. A row carrying the new slug while the folder
-- is called something else would show the campaign shot on the hero, the
-- carousel and the bag. Code and row move together, and next.config.ts
-- redirects the old URL while links to it are still in circulation.
--
-- This runs after 20261015000000_set_garment_price.sql, which matches the old
-- slug on purpose — that row is still called that when it runs. Nothing points
-- at asymmetric-cut-out-dress once this has applied.

update public.products
set name = 'Off Shoulder Cut Out Dress',
    slug = 'off-shoulder-cut-out-dress',
    image_url = '/Off Shoulder Cut Out Dress/Minimalist Black One-Shoulder Gown.png'
where slug = 'asymmetric-cut-out-dress';

-- If the row was renamed by hand before this ran, only the photograph can be
-- stale. Harmless no-op otherwise.
update public.products
set image_url = '/Off Shoulder Cut Out Dress/Minimalist Black One-Shoulder Gown.png'
where slug = 'off-shoulder-cut-out-dress'
  and image_url = '/Asymmetric Cut Out Dress/Minimalist Black One-Shoulder Gown.png';

-- Check after applying:
--   select id, name, slug, price, image_url from public.products order by id;
-- The row that read "Asymmetric Cut Out Dress" should now read "Off Shoulder
-- Cut Out Dress" and answer at /shop/off-shoulder-cut-out-dress.
