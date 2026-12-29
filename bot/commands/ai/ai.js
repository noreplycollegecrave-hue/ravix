import { SlashCommandBuilder, PermissionsBitField } from 'discord.js';
import AIConfiguration from '../../../database/models/AIConfiguration.js';
import { askAssistant } from '../../ai/services/assistantService.js';
import { resetConversation } from '../../ai/memory/conversationMemory.js';
import { baseEmbed } from '../../utils/embeds.js';
import { safeDefer, safeReply, sendError, sendSuccess } from '../../utils/response.js';
import { COLORS } from '../../../shared/constants/colors.js';

export default {
  cooldown: 5,
  guildOnly: true,
  permissions: [],
  data: new SlashCommandBuilder()
    .setName('ai')
    .setDescription('RAVIX AI — Your Smartest Gaming Companion')
    .addSubcommand((sub) =>
      sub.setName('ask').setDescription('Ask RAVIX AI a question')
        .addStringOption((opt) => opt.setName('prompt').setDescription('Your question').setRequired(true).setMaxLength(1000))
    )
    .addSubcommand((sub) => sub.setName('reset').setDescription('Reset your conversation memory in this server'))
    .addSubcommand((sub) => sub.setName('help').setDescription('Learn what RAVIX AI can help with'))
    .addSubcommand((sub) =>
      sub.setName('settings').setDescription('Configure RAVIX AI (Manage Server)')
        .addBooleanOption((opt) => opt.setName('enabled').setDescription('Enable or disable AI').setRequired(false))
        .addStringOption((opt) =>
          opt.setName('personality').setDescription('AI personality preset').setRequired(false).addChoices(
            { name: 'Friendly', value: 'friendly' },
            { name: 'Cute', value: 'cute' },
            { name: 'Professional', value: 'professional' },
            { name: 'Gaming Expert', value: 'gaming_expert' },
            { name: 'Community', value: 'community' },
            { name: 'Concise', value: 'concise' }
          )
        )
        .addStringOption((opt) => opt.setName('language').setDescription('Response language (e.g. en, hi, hinglish)').setMaxLength(16).setRequired(false))
    ),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const { guild, user, member, channelId } = interaction;

    if (sub === 'help') {
      await safeReply(interaction, {
        embeds: [
          baseEmbed(COLORS.LAVENDER)
            .setTitle('🦊 RAVIX AI Help')
            .setDescription(
              '**Your Smartest Gaming Companion**\n\n' +
                '`/ai ask <prompt>` — Ask gaming, server, or FAQ questions\n' +
                '`/ai reset` — Clear your personal conversation memory\n' +
                '`/ai settings` — Configure personality, language & enable/disable *(Manage Server)*\n\n' +
                '*AI is optional — if no provider key is configured, all other RAVIX features work normally.*'
            ),
        ],
      }, { ephemeral: true });
      return;
    }

    if (sub === 'reset') {
      await resetConversation(guild.id, user.id);
      await sendSuccess(interaction, 'Memory Cleared', 'Your AI conversation history in this server has been deleted.', { ephemeral: true });
      return;
    }

    if (sub === 'settings') {
      if (!member.permissions.has(PermissionsBitField.Flags.ManageGuild)) {
        await sendError(interaction, 'Missing Permissions', 'You need **Manage Server** permission to configure RAVIX AI.');
        return;
      }

      const update = {};
      const enabled = interaction.options.getBoolean('enabled');
      const personality = interaction.options.getString('personality');
      const language = interaction.options.getString('language');
      if (enabled !== null) update.enabled = enabled;
      if (personality) update.personality = personality;
      if (language) update.language = language;

      const cfg = await AIConfiguration.findOneAndUpdate(
        { guildId: guild.id },
        { $set: update },
        { upsert: true, new: true }
      );

      await sendSuccess(
        interaction,
        'AI Settings Updated',
        `Enabled: **${cfg.enabled ? 'Yes' : 'No'}** • Personality: \`${cfg.personality}\` • Language: \`${cfg.language}\``,
        { ephemeral: true }
      );
      return;
    }

    // ask
    await safeDefer(interaction);
    const prompt = interaction.options.getString('prompt', true);
    const result = await askAssistant({ guildId: guild.id, userId: user.id, prompt, channelId });

    if (!result.ok) {
      await sendError(interaction, 'RAVIX AI', result.message);
      return;
    }

    const embed = baseEmbed(COLORS.CYAN)
      .setTitle('🦊 RAVIX AI')
      .setDescription(result.reply.slice(0, 4000));

    if (result.sources?.length > 0) {
      embed.addFields({
        name: 'Sources',
        value: result.sources.map((s) => `• ${s.title} (\`${s.slug}\`)`).join('\n'),
      });
    }

    await safeReply(interaction, { embeds: [embed] });
  },
};
