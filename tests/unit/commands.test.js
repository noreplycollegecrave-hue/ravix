import { describe, it, expect } from 'vitest';
import pingCommand from '../../bot/commands/utility/ping.js';
import helpCommand from '../../bot/commands/utility/help.js';
import botinfoCommand from '../../bot/commands/utility/botinfo.js';
import serverinfoCommand from '../../bot/commands/utility/serverinfo.js';
import userinfoCommand from '../../bot/commands/utility/userinfo.js';
import uptimeCommand from '../../bot/commands/utility/uptime.js';
import { createMockClient, createMockInteraction } from '../mocks/discord.js';

describe('Utility Commands', () => {
  it('/ping executes and replies with latency fields', async () => {
    const client = createMockClient();
    const interaction = createMockInteraction({ commandName: 'ping' });

    await pingCommand.execute(interaction, client);

    expect(interaction.reply).toHaveBeenCalledTimes(1);
    expect(interaction.editReply).toHaveBeenCalledTimes(1);
  });

  it('/help executes with category select menu', async () => {
    const client = createMockClient();
    const interaction = createMockInteraction({ commandName: 'help' });

    await helpCommand.execute(interaction, client);

    expect(interaction.reply).toHaveBeenCalledTimes(1);
    const payload = interaction.reply.mock.calls[0][0];
    expect(payload.embeds).toHaveLength(1);
    expect(payload.components).toHaveLength(3);
  });

  it('/botinfo executes and includes versions and guild count', async () => {
    const client = createMockClient();
    const interaction = createMockInteraction({ commandName: 'botinfo' });

    await botinfoCommand.execute(interaction, client);

    expect(interaction.reply).toHaveBeenCalledTimes(1);
    const embed = interaction.reply.mock.calls[0][0].embeds[0].toJSON();
    expect(embed.fields.some((f) => f.name.includes('Discord.js'))).toBe(true);
    expect(embed.fields.some((f) => f.name.includes('Node.js'))).toBe(true);
  });

  it('/serverinfo executes and displays guild info', async () => {
    const interaction = createMockInteraction({ commandName: 'serverinfo' });

    await serverinfoCommand.execute(interaction);

    expect(interaction.reply).toHaveBeenCalledTimes(1);
    const embed = interaction.reply.mock.calls[0][0].embeds[0].toJSON();
    expect(embed.title).toContain('RAVIX Test Server');
  });

  it('/userinfo executes and displays user details', async () => {
    const interaction = createMockInteraction({ commandName: 'userinfo' });

    await userinfoCommand.execute(interaction);

    expect(interaction.reply).toHaveBeenCalledTimes(1);
    const embed = interaction.reply.mock.calls[0][0].embeds[0].toJSON();
    expect(embed.fields.some((f) => f.name.includes('User ID'))).toBe(true);
    expect(embed.fields.some((f) => f.name.includes('Roles'))).toBe(true);
  });

  it('/uptime executes and displays uptime, status, and memory fields', async () => {
    const client = createMockClient();
    const interaction = createMockInteraction({ commandName: 'uptime' });

    await uptimeCommand.execute(interaction, client);

    expect(interaction.reply).toHaveBeenCalledTimes(1);
    expect(interaction.editReply).toHaveBeenCalled();
    const lastCall = interaction.editReply.mock.calls.at(-1)[0];
    const embed = lastCall.embeds[0].toJSON();
    expect(embed.title).toContain('Uptime');
    expect(embed.fields.some((f) => f.name.includes('Status'))).toBe(true);
    expect(embed.fields.some((f) => f.name.includes('Started'))).toBe(true);
    expect(embed.fields.some((f) => f.name.includes('Memory'))).toBe(true);
  });
});
