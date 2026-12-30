// ============================================================
// RAVIX UI — Hard Discord Embed & Component Limit Guards
// ============================================================

export const DISCORD_LIMITS = Object.freeze({
  EMBED_TITLE: 256,
  EMBED_DESCRIPTION: 4096,
  EMBED_FIELDS: 25,
  FIELD_NAME: 256,
  FIELD_VALUE: 1024,
  FOOTER_TEXT: 2048,
  EMBEDS_PER_MESSAGE: 10,
  CUSTOM_ID: 100,
  BUTTON_LABEL: 80,
  SELECT_OPTIONS: 25,
  SELECT_PLACEHOLDER: 150,
  MODAL_TITLE: 45,
});

export function truncateText(input, maxLength) {
  const str = String(input ?? '');
  if (str.length <= maxLength) return str;
  if (maxLength <= 1) return str.slice(0, maxLength);
  return `${str.slice(0, maxLength - 1)}…`;
}

export function sanitizeField(name, value, inline = false) {
  return {
    name: truncateText(name || '\u200b', DISCORD_LIMITS.FIELD_NAME),
    value: truncateText(value || '\u200b', DISCORD_LIMITS.FIELD_VALUE),
    inline: Boolean(inline),
  };
}

export function sanitizeEmbedTitle(title) {
  return truncateText(title, DISCORD_LIMITS.EMBED_TITLE);
}

export function sanitizeEmbedDescription(description) {
  return truncateText(description, DISCORD_LIMITS.EMBED_DESCRIPTION);
}

export function enforceFieldLimit(fields = []) {
  return fields.slice(0, DISCORD_LIMITS.EMBEDS_PER_MESSAGE ? DISCORD_LIMITS.EMBED_FIELDS : 25);
}
