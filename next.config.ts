import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,

  /*
   * There is no redirect for /shop/asymmetric-cut-out-dress.
   *
   * One lived here: "Asymmetric Cut Out Dress" was going to be renamed
   * "Off Shoulder Cut Out Dress", so the old URL was pointed at the new
   * slug. The rename was never applied to the catalogue — the row still
   * carries `asymmetric-cut-out-dress` — so the redirect sent every click
   * on that product to a slug that does not exist, and the piece lost its
   * page entirely.
   *
   * If the rename is ever run in Supabase
   * (supabase/migrations/20261020000000_rename_asymmetric_cut_out_dress.sql),
   * add the redirect back at the same time:
   *
   *   source:      "/shop/asymmetric-cut-out-dress"
   *   destination: "/shop/off-shoulder-cut-out-dress"
   *   permanent:   true
   */
};

export default nextConfig;
