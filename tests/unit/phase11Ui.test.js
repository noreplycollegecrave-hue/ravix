import { describe, it, expect } from 'vitest';
import { ButtonStyle, TextInputStyle } from 'discord.js';
import { UI_COLORS } from '../../bot/ui/theme/colors.js';
import { UI_TAGLINE, BOT_CREATOR_ID, BOT_CREATOR_SERVER } from '../../bot/ui/theme/branding.js';
import { DISCORD_LIMITS, truncateText, sanitizeField, sanitizeEmbedTitle } from '../../bot/ui/utils/limits.js';
import { buildCustomId, parseCustomId } from '../../bot/ui/components/customId.js';
import { primaryButton, secondaryButton, successButton, dangerButton, linkButton } from '../../bot/ui/components/buttons.js';
import { stringSelect, userSelect, roleSelect, channelSelect } from '../../bot/ui/components/selects.js';
import { buildModal, buildTextInput } from '../../bot/ui/components/modals.js';
import { buildPaginationRow, buildConfirmationRow } from '../../bot/ui/components/pagination.js';
import {
  checkInteractionOwnership,
  checkInteractionPermission,
  checkInteractionNotExpired,
} from '../../bot/ui/security/interactionGuards.js';

describe('Phase 11 — RAVIX UI Design System & Interactive Components', () => {
  it('exposes complete RAVIX color palette, tagline, creator ID, and server link', () => {
    expect(UI_COLORS.PRIMARY_PURPLE).toBe(0x8B5CF6);
    expect(UI_COLORS.CYBER_CYAN).toBe(0x22D3EE);
    expect(UI_COLORS.SUCCESS_GREEN).toBe(0x22C55E);
    expect(UI_COLORS.WARNING_ORANGE).toBe(0xF59E0B);
    expect(UI_COLORS.ERROR_RED).toBe(0xEF4444);
    expect(UI_COLORS.NEUTRAL_GREY).toBe(0x64748B);
    expect(UI_TAGLINE).toBe('Play. Connect. Compete.');
    expect(BOT_CREATOR_ID).toBe('1193141979375210546');
    expect(BOT_CREATOR_SERVER).toContain('discord.gg/');
  });

  it('enforces hard Discord embed length limits safely', () => {
    const longTitle = 'A'.repeat(400);
    expect(sanitizeEmbedTitle(longTitle).length).toBe(DISCORD_LIMITS.EMBED_TITLE);

    const field = sanitizeField('N'.repeat(300), 'V'.repeat(1500), true);
    expect(field.name.length).toBe(DISCORD_LIMITS.FIELD_NAME);
    expect(field.value.length).toBe(DISCORD_LIMITS.FIELD_VALUE);
    expect(truncateText('short', 100)).toBe('short');
  });

  it('builds and parses safe customIds and rejects invalid or oversized IDs', () => {
    const id = buildCustomId('profile', 'stats', '123456789');
    expect(id).toBe('ravix:profile:stats:123456789');
    expect(parseCustomId(id)).toEqual({ scope: 'profile', action: 'stats', targetId: '123456789' });

    expect(parseCustomId('forged:a:b:c')).toBeNull();
    expect(parseCustomId('ravix:bad$char:x:1')).toBeNull();
    expect(() => buildCustomId('scope', 'action', 'a'.repeat(100))).toThrow();
  });

  it('builds properly styled Discord buttons within label limits', () => {
    expect(primaryButton({ customId: 'ravix:a:b:1', label: 'Primary' }).data.style).toBe(ButtonStyle.Primary);
    expect(secondaryButton({ customId: 'ravix:a:b:2', label: 'Secondary' }).data.style).toBe(ButtonStyle.Secondary);
    expect(successButton({ customId: 'ravix:a:b:3', label: 'Confirm' }).data.style).toBe(ButtonStyle.Success);
    expect(dangerButton({ customId: 'ravix:a:b:4', label: 'Cancel' }).data.style).toBe(ButtonStyle.Danger);
    expect(linkButton({ label: 'Web', url: 'https://ravix-dashboard.vercel.app' }).data.style).toBe(ButtonStyle.Link);
  });

  it('builds string, user, role, and channel select menus and enforces 25-option cap', () => {
    const many = Array.from({ length: 30 }, (_, i) => ({ label: `Opt ${i}`, value: `v${i}` }));
    const sRow = stringSelect({ customId: 'ravix:help:cat:1', options: many });
    expect(sRow.components[0].options).toHaveLength(25);

    expect(userSelect({ customId: 'ravix:pick:user:1' }).components).toHaveLength(1);
    expect(roleSelect({ customId: 'ravix:pick:role:1' }).components).toHaveLength(1);
    expect(channelSelect({ customId: 'ravix:pick:chan:1' }).components).toHaveLength(1);
  });

  it('builds modals capped at 5 text input rows and 45-char titles', () => {
    const inputs = Array.from({ length: 7 }, (_, i) =>
      buildTextInput({ customId: `f${i}`, label: `Field ${i}`, style: TextInputStyle.Short })
    );
    const modal = buildModal({ customId: 'ravix:modal:test:1', title: 'T'.repeat(80), inputs });
    expect(modal.data.title.length).toBe(45);
    expect(modal.components).toHaveLength(5);
  });

  it('disables pagination boundaries accurately and enforces confirmation row structure', () => {
    const first = buildPaginationRow({ scope: 'lb', sessionId: 's1', page: 1, totalPages: 5 });
    expect(first.components[0].data.disabled).toBe(true); // First
    expect(first.components[1].data.disabled).toBe(true); // Prev
    expect(first.components[2].data.label).toBe('Page 1/5');
    expect(first.components[3].data.disabled).toBe(false); // Next

    const last = buildPaginationRow({ scope: 'lb', sessionId: 's1', page: 5, totalPages: 5 });
    expect(last.components[3].data.disabled).toBe(true);
    expect(last.components[4].data.disabled).toBe(true);

    const confirm = buildConfirmationRow({ actionId: 'reset1' });
    expect(confirm.components).toHaveLength(2);
    expect(confirm.components[0].data.style).toBe(ButtonStyle.Success);
    expect(confirm.components[1].data.style).toBe(ButtonStyle.Danger);
  });

  it('enforces interaction ownership, permissions, and session expiration guards', () => {
    expect(checkInteractionOwnership({ user: { id: '1' } }, '1').allowed).toBe(true);
    expect(checkInteractionOwnership({ user: { id: '2' } }, '1').allowed).toBe(false);

    expect(checkInteractionPermission({ memberPermissions: { has: () => true } }, 8n).allowed).toBe(true);
    expect(checkInteractionPermission({ memberPermissions: { has: () => false } }, 8n).allowed).toBe(false);

    expect(checkInteractionNotExpired(Date.now() + 10_000).allowed).toBe(true);
    expect(checkInteractionNotExpired(Date.now() - 10_000).allowed).toBe(false);
  });
});
