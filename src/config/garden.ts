// Both values are public by design: the key only allows what the database's
// row-level security allows, which is reading the garden tables.
export const gardenConfig = {
  url: "https://qsmtdftlimokzpppqlyl.supabase.co",
  publishableKey: "sb_publishable_g_RGIUtkCzYDOTtf6snAEQ_obYN2Kwy",
  spriteBucket: "garden-sprites",
} as const;
