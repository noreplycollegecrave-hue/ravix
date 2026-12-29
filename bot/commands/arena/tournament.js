import { SlashCommandBuilder, PermissionsBitField } from 'discord.js';
import Tournament from '../../../database/models/Tournament.js';
import { generateSingleEliminationBracket } from '../../games/competitive/bracketEngine.js';
import { baseEmbed } from '../../utils/embeds.js';
import { sendError, sendSuccess, safeReply } from '../../utils/response.js';
import { COLORS } from '../../../shared/constants/colors.js';

export default {
  cooldown: 5,
  guildOnly: true,
  permissions: [],
  data: new SlashCommandBuilder()
    .setName('tournament')
    .setDescription('Create, join, and manage RAVIX Arena tournaments')
    .addSubcommand((sub) =>
      sub
        .setName('create')
        .setDescription('Create a new tournament (Manage Server)')
        .addStringOption((opt) => opt.setName('name').setDescription('Tournament name').setRequired(true).setMaxLength(100))
        .addStringOption((opt) =>
          opt.setName('game').setDescription('Game type').setRequired(true).addChoices(
            { name: 'Rock Paper Scissors', value: 'rps' },
            { name: 'Tic-Tac-Toe', value: 'tictactoe' },
            { name: 'Quiz Battle', value: 'quiz' }
          )
        )
        .addIntegerOption((opt) => opt.setName('max_players').setDescription('Max participants (2-32)').setMinValue(2).setMaxValue(32).setRequired(false))
    )
    .addSubcommand((sub) => sub.setName('list').setDescription('List open and active tournaments'))
    .addSubcommand((sub) =>
      sub.setName('join').setDescription('Register for an open tournament')
        .addStringOption((opt) => opt.setName('tournament_id').setDescription('Tournament ID').setRequired(true))
    )
    .addSubcommand((sub) =>
      sub.setName('start').setDescription('Start a tournament and generate bracket (Manage Server)')
        .addStringOption((opt) => opt.setName('tournament_id').setDescription('Tournament ID').setRequired(true))
    ),

  async execute(interaction) {
    const sub = interaction.options.getSubcommand();
    const { guild, member, user, channel } = interaction;

    if (sub === 'create' || sub === 'start') {
      if (!member.permissions.has(PermissionsBitField.Flags.ManageGuild)) {
        await sendError(interaction, 'Missing Permissions', 'You need **Manage Server** permission to manage tournaments.');
        return;
      }
    }

    if (sub === 'create') {
      const name = interaction.options.getString('name', true);
      const gameType = interaction.options.getString('game', true);
      const maxParticipants = interaction.options.getInteger('max_players') ?? 8;

      const t = await Tournament.create({
        guildId: guild.id,
        name,
        gameType,
        hostId: user.id,
        channelId: channel.id,
        maxParticipants,
        minParticipants: 2,
        status: 'registration',
      });

      await sendSuccess(
        interaction,
        'Tournament Created',
        `🏆 **${t.name}** (\`${t._id}\`)\nGame: **${gameType.toUpperCase()}** • Max players: **${maxParticipants}**\nJoin with \`/tournament join tournament_id:${t._id}\``
      );
      return;
    }

    if (sub === 'list') {
      const list = await Tournament.find({ guildId: guild.id, status: { $in: ['registration', 'active'] } })
        .sort({ createdAt: -1 })
        .limit(10)
        .lean();

      if (list.length === 0) {
        await safeReply(interaction, { embeds: [baseEmbed(COLORS.INFO).setTitle('🏆 Tournaments').setDescription('No active tournaments right now.')] });
        return;
      }

      const lines = list.map((t) => `• **${t.name}** (\`${t._id}\`) — \`${t.status}\` • ${t.participants?.length ?? 0}/${t.maxParticipants} players`);
      await safeReply(interaction, { embeds: [baseEmbed(COLORS.PRIMARY).setTitle('🏆 RAVIX Arena Tournaments').setDescription(lines.join('\n'))] });
      return;
    }

    const id = interaction.options.getString('tournament_id', true);
    const tournament = await Tournament.findOne({ _id: id, guildId: guild.id }).catch(() => null);
    if (!tournament) {
      await sendError(interaction, 'Not Found', 'Tournament not found in this server.');
      return;
    }

    if (sub === 'join') {
      if (tournament.status !== 'registration') {
        await sendError(interaction, 'Registration Closed', 'This tournament is not accepting registrations.');
        return;
      }
      if (tournament.participants.some((p) => p.userId === user.id)) {
        await sendError(interaction, 'Already Registered', 'You are already registered for this tournament.');
        return;
      }
      if (tournament.participants.length >= tournament.maxParticipants) {
        await sendError(interaction, 'Tournament Full', 'Maximum participant limit reached.');
        return;
      }

      tournament.participants.push({ userId: user.id, username: user.username, score: 0, eliminated: false });
      await tournament.save();
      await sendSuccess(interaction, 'Registered!', `You joined **${tournament.name}** (${tournament.participants.length}/${tournament.maxParticipants}).`);
      return;
    }

    // start
    if (tournament.status !== 'registration') {
      await sendError(interaction, 'Cannot Start', 'Tournament is not in registration state.');
      return;
    }
    try {
      const bracket = generateSingleEliminationBracket(tournament.participants);
      tournament.bracket = bracket;
      tournament.status = 'active';
      tournament.currentRound = 1;
      tournament.startedAt = new Date();
      await tournament.save();
      await sendSuccess(interaction, 'Tournament Started!', `Bracket generated for **${tournament.name}** with **${tournament.participants.length}** players.`);
    } catch (err) {
      await sendError(interaction, 'Cannot Start', err.message);
    }
  },
};
