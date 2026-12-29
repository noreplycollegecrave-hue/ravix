import { describe, it, expect, vi } from 'vitest';
import { getSafeErrorMessage, handleSlashCommand } from '../../bot/core/interactionHandler.js';
import { CooldownManager } from '../../bot/handlers/cooldownHandler.js';
import { safeReply } from '../../bot/utils/response.js';
import { createMockClient, createMockInteraction } from '../mocks/discord.js';

describe('Error Handling & Safe Responses', () => {
  it('maps Discord API errors to safe user-facing messages', () => {
    expect(getSafeErrorMessage({ code: 50013 })).toMatch(/permissions/i);
    expect(getSafeErrorMessage({ code: 50001 })).toMatch(/access/i);
    expect(getSafeErrorMessage({ code: 10062 })).toMatch(/expired/i);
    expect(getSafeErrorMessage(new Error('DB secret leak'))).not.toContain('DB secret leak');
  });

  it('prevents double reply when command throws after replying', async () => {
    const client = createMockClient();
    client.commands.set('boom', {
      cooldown: 0,
      data: { name: 'boom', toJSON: () => ({}) },
      async execute(interaction) {
        await interaction.reply({ content: 'started' });
        throw new Error('Unexpected failure');
      },
    });

    const interaction = createMockInteraction({ commandName: 'boom' });
    await handleSlashCommand(interaction, client, { cooldowns: new CooldownManager() });

    expect(interaction.reply).toHaveBeenCalledTimes(1);
    expect(interaction.followUp).toHaveBeenCalledTimes(1);
  });

  it('uses editReply when interaction is deferred and not yet replied', async () => {
    const interaction = createMockInteraction({ deferred: true, replied: false });
    await safeReply(interaction, { content: 'Done!' });

    expect(interaction.editReply).toHaveBeenCalledTimes(1);
    expect(interaction.reply).not.toHaveBeenCalled();
  });

  it('swallows secondary reply errors gracefully', async () => {
    const interaction = createMockInteraction();
    interaction.reply = vi.fn().mockRejectedValue(Object.assign(new Error('Unknown'), { code: 10062 }));

    const result = await safeReply(interaction, 'hello');
    expect(result).toBeNull();
  });
});
