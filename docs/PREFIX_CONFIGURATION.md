# RAVIX — Prefix Configuration & Discord Intents

Prefix commands (`!ping`, `?help`, etc.) read incoming message text, which requires Discord's privileged **Message Content Intent**.

## Enable Prefix Commands
1. Open the [Discord Developer Portal](https://discord.com/developers/applications) → select your RAVIX app → **Bot**.
2. Enable **Message Content Intent** under **Privileged Gateway Intents** and click **Save Changes**.
3. Set in `.env`:
   ```env
   ENABLE_PREFIX_COMMANDS=true
   ENABLE_MESSAGE_CONTENT_INTENT=true
   ```
4. Restart the bot (`npm start`).

## Fallback When Disabled
When `ENABLE_PREFIX_COMMANDS=false` (the default least-privilege setting), RAVIX does **not** request `MessageContent`, and all commands remain fully available via Discord slash commands (`/ping`, `/help`, `/prefix`, etc.).
