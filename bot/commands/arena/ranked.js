import { SlashCommandBuilder } from 'discord.js';
import PlayerRating from '../../../database/models/PlayerRating.js';
import { getRankTier } from '../../games/competitive/ratingEngine.js';
import { baseEmbed } from '../../utils/embeds.js';
import { safeDefer, safeReply } from '../../utils/response.js';
import { COLORS } from '../../../shared/constants/colors.js';

export default {
  cooldown: 5,
  guildOnly: true,
  permissions: [],
  data: new SlashCommandBuilder()
    .setName('ranked')
    .setDescription('View RAVIX Arena ranked Elo profile and leaderboard')
    .addSubcommand((sub) =>
      sub.setName('profile').setDescription('View ranked rating for a player')
        .addUserOption((opt) => opt.setName('user').setDescription('Player to inspect').setRequired(false))
    )
    .addSubcommand((sub) => sub.setName('leaderboard').setDescription('View top ranked players')),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const guildId = interaction.guild.id;
    await safeDefer(interaction);

    if (sub === 'profile') {
      const target = interaction.options.getUser('user') ?? interaction.user;
      const doc = await PlayerRating.findOne({ guildId, userId: target.id, gameType: 'global' }).lean();
      const rating = doc?.rating ?? 1000;
      const tier = getRankTier(rating);

      const embed = baseEmbed(COLORS.CYAN)
        .setTitle(`⚔️ ${target.username} — Ranked Profile`)
        .setThumbnail(target.displayAvatarURL?.({ size: 256 }) ?? null)
        .addFields(
          { name: '🏅 Tier', value: `\`${tier}\``, inline: true },
          { name: '📈 Rating', value: `\`${rating}\``, inline: true },
          { name: '👑 Peak', value: `\`${doc?.peakRating ?? rating}\``, inline: true },
          { name: '🏆 W / L / D', value: `\`${doc?.wins ?? 0} / ${doc?.losses ?? 0} / ${doc?.draws ?? 0}\``, inline: true }
        );
      await safeReply(interaction, { embeds: [embed] });
      return;
    }

    const top = await PlayerRating.find({ guildId, gameType: 'global' })
      .sort({ rating: -1 })
      .limit(10)
      .lean();

    const description =
      top.length > 0
        ? top.map((p, i) => `**${i + 1}.** **${p.username}** — \`${p.rating}\` Elo (*${p.tier}*)`).join('\n')
        : 'No ranked matches played yet.';

    await safeReply(interaction, {
      embeds: [baseEmbed(COLORS.PRIMARY).setTitle(`⚔️ Ranked Leaderboard — ${interaction.guild.name}`).setDescription(description)],
    });
  },
};
