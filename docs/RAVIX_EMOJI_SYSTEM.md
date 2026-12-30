# RAVIX — Phase 12 Smart Emoji System

## Architecture
- **Model:** `database/models/GuildEmoji.js` (metadata & asset paths only, unique index `{ guildId, name }`; binary GIFs are never stored in MongoDB)
- **Registry:** `bot/emoji/registry/emojiMetadata.js` (maps all 12 real animated Cyber Fox GIFs in `assets/emojis/` to `shared/constants/emojis.js` keys)
- **Validator:** `bot/emoji/manager/emojiValidator.js` (path-traversal guard, `.gif/.png/.webp` allowlist, 256 KB Discord limit, name regex, tier capacity math)
- **Uploader:** `bot/emoji/manager/emojiUploader.js` (bot `ManageGuildExpressions` check, capacity check, never deletes existing emojis, never fabricates IDs)
- **Service & Fallback:** `bot/emoji/services/emojiService.js` (`getFormatted`, `getFallback`, `getAsset`, `sync`, `findMissing`)
- **Command:** `bot/commands/utility/emoji.js` (Admin-only: `/emoji status`, `/emoji missing`, `/emoji sync`, `/emoji preview`, `/emoji upload` with **Approve & Upload** / **Cancel** buttons)

## Note
Existing `/emoji-list` and `shared/constants/emojis.js` remain untouched and preserved.
