import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { COLORS } from '../../../shared/constants/index.js';
import { getOrCreateWallet } from '../../services/economyService.js';

export default {
  cooldown: 5,
  data: new SlashCommandBuilder()
    .setName('inventory')
    .setDescription('View your inventory items')
    .addUserOption((opt) =>
      opt.setName('user').setDescription('User to inspect (defaults to you)').setRequired(false)
    ),

  async execute(interaction) {
    const target = interaction.options.getUser('user') ?? interaction.user;
    await interaction.deferReply();

    const wallet = await getOrCreateWallet(target.id, interaction.guild.id, target.username);
    const items = wallet.inventory || [];

    const embed = new EmbedBuilder()
      .setColor(COLORS.CYAN)
      .setTitle(`🎒 ${target.username}'s Inventory`)
      .setThumbnail(target.displayAvatarURL({ dynamic: true }))
      .setFooter({ text: 'Use /shop to browse items' })
      .setTimestamp();

    if (items.length === 0) {
      embed.setDescription('This inventory is empty. Visit `/shop` to buy something!');
    } else {
      embed.setDescription(
        items
          .map((item) => `• **${item.name}** ×${item.quantity} \`(${item.itemId})\``)
          .join('\n')
      );
    }

    await interaction.editReply({ embeds: [embed] });
  },
};
