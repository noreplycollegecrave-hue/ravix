# RAVIX — Phase 11 UI Design System

**Brand:** RAVIX (Purple Cyber Fox)
**Tagline:** *"Play. Connect. Compete."* (Footer tagline preserved: *"Play Together. Level Up Together."*)
**Creator Credit:** `<@1193141979375210546>` • [Owner's Server](https://discord.gg/7fVgDJy2FU)

## Color Palette (`bot/ui/theme/colors.js`)
- Primary Purple: `#8B5CF6`
- Lavender: `#C4B5FD`
- Cyber Cyan: `#22D3EE`
- Cute Pink: `#F472B6`
- Success Green: `#22C55E`
- Warning Orange: `#F59E0B`
- Error Red: `#EF4444`
- Neutral Grey: `#64748B`

## Reusable Modules (`bot/ui/`)
- **Theme:** `theme/{colors,branding,emojis}.js` (reuses `shared/constants/colors.js`, `shared/constants/emojis.js`, and `bot/utils/embeds.js`)
- **Hard Discord Limits:** `utils/limits.js` (title ≤256, description ≤4096, fields ≤25, field name ≤256, value ≤1024, customId ≤100, select options ≤25, modal title ≤45, modal rows ≤5)
- **Custom IDs:** `components/customId.js` (`ravix:<scope>:<action>:<targetId>`)
- **Buttons:** `components/buttons.js` (`primaryButton`, `secondaryButton`, `successButton`, `dangerButton`, `linkButton`, `brandLinksRow`)
- **Select Menus:** `components/selects.js` (`stringSelect`, `userSelect`, `roleSelect`, `channelSelect`)
- **Modals:** `components/modals.js` (`buildModal`, `buildTextInput`)
- **Navigation:** `components/pagination.js` (`buildPaginationRow`, `buildConfirmationRow`)
- **Security Guards:** `security/interactionGuards.js` (`checkInteractionOwnership`, `checkInteractionPermission`, `checkInteractionNotExpired`)

## Note on Existing Logic
No game calculations, database schemas, or existing commands were replaced — `bot/ui/` extends the existing `bot/utils/{embeds,buttons,animate,response}.js` layer cleanly.
