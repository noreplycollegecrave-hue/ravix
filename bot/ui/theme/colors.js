// ============================================================
// RAVIX UI — Color Palette (Reuses shared/constants/colors.js)
// ============================================================

import { COLORS as BASE_COLORS } from '../../../shared/constants/colors.js';

export const UI_COLORS = Object.freeze({
  ...BASE_COLORS,
  PRIMARY_PURPLE: BASE_COLORS.PRIMARY,   // #8B5CF6
  LAVENDER: BASE_COLORS.LAVENDER,        // #C4B5FD
  CYBER_CYAN: BASE_COLORS.CYAN,          // #22D3EE
  CUTE_PINK: BASE_COLORS.PINK,           // #F472B6
  SUCCESS_GREEN: 0x22C55E,               // #22C55E
  WARNING_ORANGE: 0xF59E0B,              // #F59E0B
  ERROR_RED: 0xEF4444,                   // #EF4444
  NEUTRAL_GREY: 0x64748B,                // #64748B
});

export default UI_COLORS;
