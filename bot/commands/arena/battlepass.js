import { SlashCommandBuilder } from 'discord.js';
import BattlePassProgress from '../../../database/models/BattlePassProgress.js';
import { creditCoins } from '../../games/services/economyService.js';
import { baseEmbed } from '../../utils/embeds.js';
import { sendError, sendSuccess, safeReply } from '../../utils/response.js';
import { COLORS } from '../../../shared/constants/colors.js';

const SEASON_ID = 'season-1';

export default {
  cooldown: 5,
  guildOnly: true,
  permissions: [],
  data: new SlashCommandBuilder()
    .setName('battlepass')
    .setDescription('View your seasonal Battle Pass progress and claim free rewards')
    .addSubcommand((sub) => sub.setName('view').setDescription('View Battle Pass progress'))
    .addSubcommand((sub) =>
      sub.setName('claim').setDescription('Claim free reward for a reached level')
        .addIntegerOption((opt) => opt.setName('level').setDescription('Level to claim').setRequired(true).setMinValue(1).setMaxValue(50))
    ),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const { guild, user } = interaction;

    const progress = await BattlePassProgress.findOneAndUpdate(
      { guildId: guild.id, userId: user.id, seasonId: SEASON_ID },
      { $setOnInsert: { guildId: guild.id, userId: user.id, seasonId: SEASON_ID, seasonalXp: 0, level: 1, claimedFreeLevels: [] } },
      { upsert: true, new: true }
    );

    if (sub === 'view') {
      await safeReply(interaction, {
        embeds: [
          baseEmbed(COLORS.PINK)
            .setTitle(`🎟️ RAVIX Battle Pass (${SEASON_ID})`)
            .setDescription(
              `**Level:** \`${progress.level}\`\n` +
                `**Seasonal XP:** \`${progress.seasonalXp.toLocaleString()}\`\n` +
                `**Claimed Free Rewards:** \`${progress.claimedFreeLevels.length}\`\n` +
                `*Premium track disabled until compliant payment integration is enabled.*`
            ),
        ],
      });
      return;
    }

    const level = interaction.options.getInteger('level', true);
    if (level > progress.level) {
      await sendError(interaction, 'Level Locked', `Reach Battle Pass level **${level}** before claiming this reward.`);
      return;
    }
    if (progress.claimedFreeLevels.includes(level)) {
      await sendError(interaction, 'Already Claimed', `You already claimed the free reward for level **${level}**.`);
      return;
    }

    const coins = level * 50;
    progress.claimedFreeLevels.push(level);
    await progress.save();

    await creditCoins({
      guildId: guild.id,
      userId: user.id,
      username: user.username,
      amount: coins,
      type: 'achievement',
      description: `Battle Pass ${SEASON_ID} Level ${level} free reward`,
      idempotencyKey: `bp:${SEASON_ID}:${guild.id}:${user.id}:${level}`,
    });

    await sendSuccess(interaction, 'Reward Claimed!', `Claimed **+${coins.toLocaleString()} RAVIX COINS** for Battle Pass level **${level}**!`);
  },
};
