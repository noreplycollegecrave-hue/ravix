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

describe('RAVIX — Premium Help Center V2', () => {
  it('computes dynamic command counts & status on Home embed and hides owner from regular users', () => {
    const client = mockClient();
    const regularHome = buildHelpHomeEmbed(client, '123456789');
    const json = regularHome.toJSON();
    expect(json.title).toContain('Help Center');
    expect(json.fields.find((f) => f.name.includes('Commands')).value).toContain('7 active');
    expect(json.fields.find((f) => f.name.includes('Categories')).value).toContain('7');
    expect(json.fields.find((f) => f.name.includes('Status')).value).toContain('42ms');
    expect(getVisibleCategories('123456789').some((c) => c.key === 'owner')).toBe(false);

    const ownerHome = buildHelpHomeEmbed(client, BOT_CREATOR_ID);
    expect(ownerHome.toJSON().fields.find((f) => f.name.includes('Commands')).value).toContain('8 active');
    expect(getVisibleCategories(BOT_CREATOR_ID)).toHaveLength(8);
  });

  it('builds category detail embeds with syntax, permissions, cooldown, and hides owner from non-owners', () => {
    const client = mockClient();
    const modEmbed = buildCategoryEmbed('moderation', client, '123456789');
    expect(modEmbed).not.toBeNull();
    expect(modEmbed.toJSON().description).toContain('/ban');
    expect(modEmbed.toJSON().description).toContain('5s cd');

    expect(buildCategoryEmbed('owner', client, '123456789')).toBeNull();
    expect(buildCategoryEmbed('owner', client, BOT_CREATOR_ID)).not.toBeNull();
  });

  it('renders Select Menu, Home(Primary)/Prev(Secondary)/Next(Primary), and 3 Link buttons', () => {
    const rows = buildHelpComponents('123456789', 'gaming');
    expect(rows).toHaveLength(3);
    const navButtons = rows[1].toJSON().components;
    expect(navButtons[0].label).toBe('Home');
    expect(navButtons[0].style).toBe(ButtonStyle.Primary);
    expect(navButtons[1].label).toBe('Previous');
    expect(navButtons[1].style).toBe(ButtonStyle.Secondary);
    expect(navButtons[2].label).toBe('Next');
    expect(navButtons[2].style).toBe(ButtonStyle.Primary);

    const links = rows[2].toJSON().components;
    expect(links.map((b) => b.label)).toEqual(['Invite RAVIX', 'Dashboard', 'Support Server']);
    expect(links.every((b) => b.style === ButtonStyle.Link)).toBe(true);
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
