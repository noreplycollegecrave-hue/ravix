// ============================================================
// RAVIX — /challenge (daily & multiplayer invites)
// ============================================================

import { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } from 'discord.js';
import { baseEmbed, errorEmbed, successEmbed } from '../../utils/embeds.js';
import { safeReply, safeDefer } from '../../utils/response.js';
import { COLORS } from '../../../shared/constants/colors.js';
import {
  getOrCreateDailyChallenge,
  createPlayerChallenge,
} from '../../games/managers/challengeManager.js';
import { grantXp } from '../../games/services/xpService.js';
import { creditCoins } from '../../games/services/economyService.js';
import Player from '../../../database/models/Player.js';

export default {
  cooldown: 5,
  permissions: [],
  guildOnly: true,
  data: new SlashCommandBuilder()
    .setName('challenge')
    .setDescription('Daily challenges and multiplayer player challenges')
    .addSubcommand((sub) =>
      sub
        .setName('daily')
        .setDescription('View today\'s daily challenge objectives or claim rewards')
        .addBooleanOption((opt) =>
          opt.setName('claim').setDescription('Attempt to claim rewards if completed').setRequired(false)
        )
    )
    .addSubcommand((sub) =>
      sub
        .setName('player')
        .setDescription('Challenge another player to a multiplayer match')
        .addUserOption((opt) => opt.setName('opponent').setDescription('Player to challenge').setRequired(true))
        .addStringOption((opt) =>
          opt
            .setName('game')
            .setDescription('Game type')
            .setRequired(true)
            .addChoices(
              { name: 'Rock Paper Scissors', value: 'rps' },
              { name: 'Tic-Tac-Toe', value: 'tictactoe' },
              { name: 'Quiz Battle', value: 'quiz' }
            )
        )
    ),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const { guild, user, channel } = interaction;

    if (sub === 'daily') {
      await safeDefer(interaction, { ephemeral: true });
      const challenge = await getOrCreateDailyChallenge(guild.id, user.id);
      const wantClaim = interaction.options.getBoolean('claim') ?? false;
      const allDone = challenge.objectives.every((o) => o.completed);

      if (wantClaim) {
        if (challenge.claimed) {
          await safeReply(interaction, { embeds: [errorEmbed('Already Claimed', 'You have already claimed today\'s daily challenge reward!')] });
          return;
        }
        if (!allDone) {
          await safeReply(interaction, { embeds: [errorEmbed('Not Completed', 'Complete all daily objectives before claiming your reward.')] });
          return;
        }

        challenge.claimed = true;
        challenge.claimedAt = new Date();
        await challenge.save();

        await grantXp({ guildId: guild.id, userId: user.id, username: user.username, amount: challenge.rewardXp });
        await creditCoins({
          guildId: guild.id,
          userId: user.id,
          username: user.username,
          amount: challenge.rewardCoins,
          type: 'challenge',
          description: `Daily challenge reward (${challenge.dateKey})`,
          idempotencyKey: `daily_challenge:${guild.id}:${user.id}:${challenge.dateKey}`,
        });
        await Player.updateOne(
          { guildId: guild.id, userId: user.id },
          { $inc: { dailyChallengesCompleted: 1 } }
        );

        await safeReply(interaction, {
          embeds: [
            successEmbed(
              'Daily Challenge Claimed!',
              `You earned **+${challenge.rewardXp} XP** and **+${challenge.rewardCoins} RAVIX COINS**! 🎉`
            ),
          ],
        });
        return;
      }

      const lines = challenge.objectives.map((o) => {
        const icon = o.completed ? '✅' : '⬜';
        return `${icon} **${o.label}** — \`${o.progress}/${o.target}\``;
      });

      const embed = baseEmbed(COLORS.CYAN)
        .setTitle(`📅 Daily Challenges (${challenge.dateKey})`)
        .setDescription(
          lines.join('\n') +
            `\n\n**Reward:** ✨ ${challenge.rewardXp} XP • 🪙 ${challenge.rewardCoins} RAVIX COINS\n` +
            `**Status:** ${challenge.claimed ? 'Claimed ✅' : allDone ? 'Ready! Run `/challenge daily claim:true`' : 'In Progress'}`
        );

      await safeReply(interaction, { embeds: [embed] });
      return;
    }

    // sub === 'player'
    const opponent = interaction.options.getUser('opponent', true);
    const gameType = interaction.options.getString('game', true);

    if (opponent.bot) {
      await safeReply(interaction, { embeds: [errorEmbed('Invalid Opponent', 'You cannot challenge a bot with `/challenge player`.')] }, { ephemeral: true });
      return;
    }

    try {
      const session = await createPlayerChallenge({
        guildId: guild.id,
        channelId: channel.id,
        gameType,
        challenger: { userId: user.id, username: user.username },
        opponent: { userId: opponent.id, username: opponent.username },
      });

      const embed = baseEmbed(COLORS.PRIMARY)
        .setTitle(`⚔️ Game Challenge — ${gameType.toUpperCase()}`)
        .setDescription(
          `<@${user.id}> challenged <@${opponent.id}> to **${gameType}**!\n` +
            `Session ID: \`${session.sessionId}\`\nExpires in 2 minutes.`
        );

      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId(`challenge_accept_${session.sessionId}`)
          .setLabel('Accept')
          .setStyle(ButtonStyle.Success),
        new ButtonBuilder()
          .setCustomId(`challenge_decline_${session.sessionId}`)
          .setLabel('Decline')
          .setStyle(ButtonStyle.Danger)
      );

      await safeReply(interaction, { content: `<@${opponent.id}>`, embeds: [embed], components: [row] });
    } catch (err) {
      await safeReply(interaction, { embeds: [errorEmbed('Challenge Failed', err.message)] }, { ephemeral: true });
    }
  },
};
