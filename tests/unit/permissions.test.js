import { describe, it, expect } from 'vitest';
import { PermissionsBitField } from 'discord.js';
import { checkCommandPermissions } from '../../bot/handlers/permissionHandler.js';
import { createMockInteraction } from '../mocks/discord.js';

describe('Permission Handler', () => {
  it('allows an authorized user', () => {
    const interaction = createMockInteraction({
      memberPermissions: [PermissionsBitField.Flags.ManageMessages],
    });
    const command = {
      guildOnly: true,
      permissions: [PermissionsBitField.Flags.ManageMessages],
    };

    const result = checkCommandPermissions(interaction, command);
    expect(result.allowed).toBe(true);
  });

  it('denies an unauthorized user', () => {
    const interaction = createMockInteraction({ memberPermissions: [] });
    const command = {
      guildOnly: true,
      permissions: [PermissionsBitField.Flags.ManageGuild],
    };

    const result = checkCommandPermissions(interaction, command);
    expect(result.allowed).toBe(false);
    expect(result.title).toBe('Missing Permissions');
  });

  it('handles missing bot permissions', () => {
    const interaction = createMockInteraction({
      memberPermissions: [PermissionsBitField.Flags.ManageMessages],
      appPermissions: [PermissionsBitField.Flags.ViewChannel],
    });
    const command = {
      guildOnly: true,
      permissions: [PermissionsBitField.Flags.ManageMessages],
      botPermissions: [PermissionsBitField.Flags.ManageMessages],
    };

    const result = checkCommandPermissions(interaction, command);
    expect(result.allowed).toBe(false);
    expect(result.title).toBe('Missing Bot Permissions');
  });

  it('enforces guild-only restriction in DMs', () => {
    const interaction = createMockInteraction({ guild: null });
    const command = { guildOnly: true };

    const result = checkCommandPermissions(interaction, command);
    expect(result.allowed).toBe(false);
    expect(result.title).toBe('Server Only');
  });

  it('enforces owner-only restriction using configured BOT_OWNER_ID', () => {
    const env = { BOT_OWNER_ID: '777777777777777777' };
    const ownerInteraction = createMockInteraction({ userId: '777777777777777777' });
    const userInteraction = createMockInteraction({ userId: '888888888888888888' });
    const command = { ownerOnly: true };

    expect(checkCommandPermissions(ownerInteraction, command, { env }).allowed).toBe(true);
    expect(checkCommandPermissions(userInteraction, command, { env }).allowed).toBe(false);
  });
});
