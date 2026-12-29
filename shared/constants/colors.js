// ============================================================
// RAVIX — Brand & Embed Color Palette
// ============================================================

export const BRAND_COLORS = Object.freeze({
  PRIMARY_PURPLE: 0x8b5cf6,   // #8B5CF6
  NEON_LAVENDER: 0xc4b5fd,    // #C4B5FD
  ELECTRIC_CYAN: 0x22d3ee,    // #22D3EE
  CUTE_PINK: 0xf472b6,        // #F472B6
  DARK_BACKGROUND: 0x11111b,  // #11111B
  CARD_BACKGROUND: 0x1c1b2b,  // #1C1B2B
});

export const COLORS = Object.freeze({
  // Primary brand tokens
  PRIMARY: BRAND_COLORS.PRIMARY_PURPLE,
  LAVENDER: BRAND_COLORS.NEON_LAVENDER,
  CYAN: BRAND_COLORS.ELECTRIC_CYAN,
  PINK: BRAND_COLORS.CUTE_PINK,
  DARK: BRAND_COLORS.DARK_BACKGROUND,
  CARD: BRAND_COLORS.CARD_BACKGROUND,

  // Phase 1 Semantic Embed Colors
  SUCCESS: BRAND_COLORS.ELECTRIC_CYAN,  // #22D3EE
  INFO: BRAND_COLORS.PRIMARY_PURPLE,    // #8B5CF6
  WARNING: BRAND_COLORS.CUTE_PINK,      // #F472B6
  ERROR: 0xef4444,                      // #EF4444
});

export const HEX_COLORS = Object.freeze({
  PRIMARY_PURPLE: '#8B5CF6',
  NEON_LAVENDER: '#C4B5FD',
  ELECTRIC_CYAN: '#22D3EE',
  CUTE_PINK: '#F472B6',
  DARK_BACKGROUND: '#11111B',
  CARD_BACKGROUND: '#1C1B2B',
  SUCCESS: '#22D3EE',
  INFO: '#8B5CF6',
  WARNING: '#F472B6',
  ERROR: '#EF4444',
});

export default COLORS;
