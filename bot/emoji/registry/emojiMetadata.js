// ============================================================
// RAVIX Smart Emoji Engine — Asset Metadata Registry
// Maps existing real animated GIFs in assets/emojis/ to EMOJIS keys.
// ============================================================

import { EMOJIS } from '../../../shared/constants/emojis.js';

export const EMOJI_ASSETS_DIR = 'assets/emojis';

export const EMOJI_ASSET_METADATA = Object.freeze([
  { key: 'ONLINE', name: 'ravix_online', file: 'assets/emojis/ravix_online.gif', animated: true, fallback: EMOJIS.ONLINE },
  { key: 'MODERATE', name: 'ravix_moderate', file: 'assets/emojis/ravix_moderate.gif', animated: true, fallback: EMOJIS.MODERATE },
  { key: 'HIGH', name: 'ravix_high', file: 'assets/emojis/ravix_high.gif', animated: true, fallback: EMOJIS.HIGH },
  { key: 'TTT_O', name: 'ravix_ttt_o', file: 'assets/emojis/ravix_ttt_o.gif', animated: true, fallback: EMOJIS.TTT_O },
  { key: 'SPARKLES', name: 'ravix_sparkles', file: 'assets/emojis/ravix_sparkles.gif', animated: true, fallback: EMOJIS.SPARKLES },
  { key: 'REFRESH', name: 'ravix_refresh', file: 'assets/emojis/ravix_refresh.gif', animated: true, fallback: EMOJIS.REFRESH },
  { key: 'GEM', name: 'ravix_gem', file: 'assets/emojis/ravix_gem.gif', animated: true, fallback: EMOJIS.GEM },
  { key: 'COIN', name: 'ravix_coin', file: 'assets/emojis/ravix_coin.gif', animated: true, fallback: EMOJIS.COIN },
  { key: 'BOLT', name: 'ravix_bolt', file: 'assets/emojis/ravix_bolt.gif', animated: true, fallback: EMOJIS.BOLT },
  { key: 'SHIELD', name: 'ravix_shield', file: 'assets/emojis/ravix_shield.gif', animated: true, fallback: EMOJIS.SHIELD },
  { key: 'CROWN', name: 'ravix_crown', file: 'assets/emojis/ravix_crown.gif', animated: true, fallback: EMOJIS.CROWN },
  { key: 'SIGNAL', name: 'ravix_signal', file: 'assets/emojis/ravix_signal.gif', animated: true, fallback: EMOJIS.SIGNAL },
  // Batch 2
  { key: 'FOX', name: 'ravix_fox', file: 'assets/emojis/ravix_fox.gif', animated: true, fallback: EMOJIS.FOX },
  { key: 'STAR', name: 'ravix_star', file: 'assets/emojis/ravix_star.gif', animated: true, fallback: EMOJIS.STAR },
  { key: 'SUCCESS', name: 'ravix_success', file: 'assets/emojis/ravix_success.gif', animated: true, fallback: EMOJIS.SUCCESS },
  { key: 'ERROR', name: 'ravix_error', file: 'assets/emojis/ravix_error.gif', animated: true, fallback: EMOJIS.ERROR },
  { key: 'TROPHY', name: 'ravix_trophy', file: 'assets/emojis/ravix_trophy.gif', animated: true, fallback: EMOJIS.TROPHY },
  { key: 'FIRE', name: 'ravix_fire', file: 'assets/emojis/ravix_fire.gif', animated: true, fallback: EMOJIS.FIRE },
  { key: 'GAME', name: 'ravix_game', file: 'assets/emojis/ravix_game.gif', animated: true, fallback: EMOJIS.GAME },
  { key: 'CLOCK', name: 'ravix_clock', file: 'assets/emojis/ravix_clock.gif', animated: true, fallback: EMOJIS.CLOCK },
  { key: 'GEAR', name: 'ravix_gear', file: 'assets/emojis/ravix_gear.gif', animated: true, fallback: EMOJIS.GEAR },
  { key: 'HEART_GREEN', name: 'ravix_heart', file: 'assets/emojis/ravix_heart.gif', animated: true, fallback: EMOJIS.HEART_GREEN },
  { key: 'GLOBE', name: 'ravix_globe', file: 'assets/emojis/ravix_globe.gif', animated: true, fallback: EMOJIS.GLOBE },
  { key: 'LOCK', name: 'ravix_lock', file: 'assets/emojis/ravix_lock.gif', animated: true, fallback: EMOJIS.LOCK },
]);

export function findAssetMetadata(nameOrKey) {
  const target = String(nameOrKey || '').trim().toLowerCase();
  return (
    EMOJI_ASSET_METADATA.find(
      (m) => m.name.toLowerCase() === target || m.key.toLowerCase() === target
    ) ?? null
  );
}
