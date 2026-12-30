import { describe, it, expect, vi } from 'vitest';
import { ButtonStyle } from 'discord.js';
import {
  buildHelpHomeEmbed,
  buildCategoryEmbed,
  buildHelpComponents,
  getVisibleCategories,
  handleHelpInteraction,
} from '../../bot/commands/utility/help.js';
import { BOT_CREATOR_ID } from '../../bot/utils/embeds.js';

function mockClient() {
  const entries = [
    ['ping', { category: 'utility', cooldown: 3, permissions: [], data: { name: 'ping', description: 'Check latency' } }],
    ['rps', { category: 'gaming', cooldown: 5, permissions: [], data: { name: 'rps', description: 'Play RPS' } }],
    ['ban', { category: 'moderation', cooldown: 5, permissions: [4n], data: { name: 'ban', description: 'Ban member' } }],
    ['tournament', { category: 'arena', cooldown: 5, permissions: [], data: { name: 'tournament', description: 'Tournaments' } }],
    ['balance', { category: 'economy', cooldown: 3, permissions: [], data: { name: 'balance', description: 'Check coins' } }],
    ['ticket', { category: 'community', cooldown: 5, permissions: [], data: { name: 'ticket', description: 'Support tickets' } }],
    ['ai', { category: 'ai', cooldown: 5, permissions: [], data: { name: 'ai', description: 'AI companion' } }],
    ['reload', { category: 'owner', ownerOnly: true, cooldown: 5, permissions: [], data: { name: 'reload', description: 'Reload cmd' } }],
  ];
  return {
    commands: new Map(entries),
    ws: { ping: 42 },
    user: { displayAvatarURL: () => 'https://example.com/fox.png' },
  };
}

describe('RAVIX — Minimal Premium Help Center', () => {
  it('renders minimalist 2-column home embed with dynamic stats and owner gating', () => {
    const client = mockClient();
    const regularHome = buildHelpHomeEmbed(client, '123456789');
    const json = regularHome.toJSON();
    expect(json.title).toBe('Welcome to RAVIX');
    expect(json.author.name).toBe('RAVIX · HELP CENTER');
    expect(json.description).toContain('Your gaming and server companion.');
    expect(json.description).toContain('7 commands');
    expect(json.description).toContain('7 categories');
    expect(json.description).toContain('42ms');
    expect(json.footer.text).toBe('RAVIX • Play Together. Level Up Together.');
    expect(json.fields).toHaveLength(3); // left col + right col + subtle creator line
    expect(getVisibleCategories('123456789').some((c) => c.key === 'owner')).toBe(false);

    const ownerHome = buildHelpHomeEmbed(client, BOT_CREATOR_ID);
    expect(ownerHome.toJSON().description).toContain('8 commands');
    expect(ownerHome.toJSON().description).toContain('8 categories');
    expect(getVisibleCategories(BOT_CREATOR_ID)).toHaveLength(8);
  });

  it('builds category detail embeds with syntax, permissions, cooldown, and hides owner from non-owners', () => {
    const client = mockClient();
    const modEmbed = buildCategoryEmbed('moderation', client, '123456789');
    expect(modEmbed).not.toBeNull();
    expect(modEmbed.toJSON().description).toContain('/ban');
    expect(modEmbed.toJSON().description).toContain('5s');

    expect(buildCategoryEmbed('owner', client, '123456789')).toBeNull();
    expect(buildCategoryEmbed('owner', client, BOT_CREATOR_ID)).not.toBeNull();
  });

  it('renders compact Select Menu + single 5-button row (Home, Prev, Next, Invite, Dashboard)', () => {
    const rows = buildHelpComponents('123456789', 'gaming');
    expect(rows).toHaveLength(2);
    expect(rows[0].toJSON().components[0].placeholder).toBe('Explore RAVIX commands...');

    const buttons = rows[1].toJSON().components;
    expect(buttons).toHaveLength(5);
    expect(buttons.map((b) => b.label)).toEqual(['Home', 'Previous', 'Next', 'Invite RAVIX', 'Dashboard']);
    expect(buttons[0].style).toBe(ButtonStyle.Primary);
    expect(buttons[1].style).toBe(ButtonStyle.Secondary);
    expect(buttons[2].style).toBe(ButtonStyle.Primary);
    expect(buttons[3].style).toBe(ButtonStyle.Link);
    expect(buttons[4].style).toBe(ButtonStyle.Link);
  });

  it('routes select menu and nav buttons via centralized handleHelpInteraction', async () => {
    const client = mockClient();
    const update = vi.fn().mockResolvedValue(undefined);
    const reply = vi.fn().mockResolvedValue(undefined);

    await handleHelpInteraction(
      { isStringSelectMenu: () => true, customId: 'help_category_select', values: ['gaming'], user: { id: '111' }, update, reply },
      client
    );
    expect(update).toHaveBeenCalledTimes(1);

    await handleHelpInteraction(
      { isStringSelectMenu: () => true, customId: 'help_category_select', values: ['owner'], user: { id: '111' }, update, reply },
      client
    );
    expect(reply).toHaveBeenCalledTimes(1);

    await handleHelpInteraction(
      { isButton: () => true, customId: 'help_nav_home', user: { id: '111' }, update, reply },
      client
    );
    expect(update).toHaveBeenCalledTimes(2);
  });
});
