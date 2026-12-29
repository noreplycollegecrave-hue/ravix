import { SlashCommandBuilder, PermissionsBitField } from 'discord.js';
import { startLockdown, endLockdown, isGuildLockedDown } from '../../services/moderation/lockdownService.js';
import { sendError, sendInfo, sendSuccess } from '../../utils/response.js';

export default {
  cooldown: 5,
  guildOnly: true,
  permissions: [PermissionsBitField.Flags.ManageChannels],
  botPermissions: [PermissionsBitField.Flags.ManageChannels],
  data: new SlashCommandBuilder()
    .setName('lockdown')
    .setDescription('Manage emergency server lockdown and recovery')
    .addSubcommand((sub) =>
      sub
        .setName('start')
        .setDescription('Lock text channels temporarily while preserving original permissions')
        .addIntegerOption((opt) =>
          opt.setName('minutes').setDescription('Auto-expire duration in minutes (optional)').setMinValue(1).setMaxValue(1440).setRequired(false)
        )
        .addStringOption((opt) => opt.setName('reason').setDescription('Reason for lockdown').setRequired(false))
    )
    .addSubcommand((sub) => sub.setName('end').setDescription('End lockdown and restore original permissions'))
    .addSubcommand((sub) => sub.setName('status').setDescription('Check whether lockdown is active')),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const { guild } = interaction;

    if (sub === 'status') {
      const active = isGuildLockedDown(guild.id);
      await sendInfo(interaction, 'Lockdown Status', active ? '🔒 Server lockdown is currently **ACTIVE**.' : '🔓 Server is **not** in lockdown.', { ephemeral: true });
      return;
    }

    if (sub === 'start') {
      const minutes = interaction.options.getInteger('minutes');
      const reason = interaction.options.getString('reason') ?? `Lockdown started by ${interaction.user.tag}`;
      const result = await startLockdown(guild, {
        durationMs: minutes ? minutes * 60_000 : null,
        reason,
      });

      if (!result.started) {
        await sendError(interaction, 'Already Locked', result.reason);
        return;
      }

      await sendSuccess(
        interaction,
        'Lockdown Activated',
        `Locked **${result.lockedCount}** channel(s).${minutes ? ` Auto-expires in **${minutes}m**.` : ''}\nUse \`/lockdown end\` to restore original permissions.`
      );
      return;
    }

    const result = await endLockdown(guild, `Lockdown ended by ${interaction.user.tag}`);
    if (!result.ended) {
      await sendError(interaction, 'Not Locked', result.reason);
      return;
    }

    await sendSuccess(interaction, 'Lockdown Ended', `Restored permissions on **${result.restoredCount}** channel(s).`);
  },
};
