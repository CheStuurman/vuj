-- Point each garment's catalogue image_url at the shot the site leads with.
--
-- Apply with: supabase db push  (or via the Supabase dashboard SQL editor)
--
-- The site no longer renders this column for the garments that have a gallery
-- in lib/product-images.ts: the home hero, the product carousel and the bag,
-- cart and checkout thumbnails all resolve the lead shot from the slug now, so
-- they cannot drift apart again. image_url is still what an unmapped product
-- falls back to, and it is what the dashboard and any future tooling display,
-- so it is kept honest here.
--
-- tube-strap-dress carried /AKT_1212.JPG, the shared campaign shot — a
-- different garment. waist-cut-out-dress and asymmetric-cut-out-dress carried
-- the same campaign shot although each has its own render. off-shoulder-dress
-- carried the un-framed studio shot, led with a framed "-cover" copy of it for
-- a while, then went back to the un-framed render; it now leads with a newer
-- pure-white cut-out of the same gown, so the row follows that.
--
-- back-cut-out-dress and back-cut-out-sleeveless-dress now have galleries of
-- their own, so their rows are pointed at those renders too. Every active
-- product therefore leads with its own photography; the campaign shot is left
-- as the fallback for whatever is added next.
--
-- waist-cut-out-dress, back-cut-out-dress and back-cut-out-sleeveless-dress
-- then got newer renders of the same gowns, and the galleries in
-- lib/product-images.ts lead with those, so their rows follow. Nothing points
-- at the renders they replaced.
--
-- The piece below called asymmetric-cut-out-dress has since been renamed "Off
-- Shoulder Cut Out Dress" and its folder renamed with it, so the path here is
-- the new one. The slug is deliberately left alone: this file runs before
-- 20261020000000_rename_asymmetric_cut_out_dress.sql, which renames the row.

update public.products
set image_url = '/Tube Strap Dress/Asymmetric Black Evening Gown.png'
where slug = 'tube-strap-dress';

update public.products
set image_url = '/Waist Cut Out Dress/Sleek Black Cutout Mermaid Gownwhite.png'
where slug = 'waist-cut-out-dress';

update public.products
set image_url = '/Off Shoulder Cut Out Dress/Minimalist Black One-Shoulder Gown.png'
where slug = 'asymmetric-cut-out-dress';

update public.products
set image_url = '/Off Shoulder Dress/Elegant Black One-Shoulder Evening Gown.png'
where slug = 'off-shoulder-dress';

update public.products
set image_url = '/Back Cut Out Dress/Back-View Black Gown Silhouette.png'
where slug = 'back-cut-out-dress';

update public.products
set image_url = '/Back Cut Out Sleeveless Dress/Sculpted Black Asymmetric Evening Gown.png'
where slug = 'back-cut-out-sleeveless-dress';
