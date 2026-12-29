import { EmbedBuilder } from 'discord.js';
import { getGuildSettings } from '../services/guildService.js';
import { COLORS } from '../../shared/constants/index.js';
import ActivityLog from '../../database/models/ActivityLog.js';
import logger from '../utils/logger.js';

export default {
  name: 'guildMemberAdd',
  async execute(member, client) {
    const { guild, user } = member;

    try {
      const settings = await getGuildSettings(guild.id);

      // Log the join
      await ActivityLog.create({
        guildId: guild.id,
        type: 'member_join',
        userId: user.id,
        username: user.username,
        description: `${user.username} joined the server`,
      });

      // Apply auto roles
      if (settings.autoRoles?.length > 0) {
        for (const roleId of settings.autoRoles) {
          const role = guild.roles.cache.get(roleId);
          if (role) {
            await member.roles.add(role).catch((err) => {
              logger.debug(`Failed to assign auto-role ${roleId}: ${err.message}`);
            });
          }
        }
      }

      // Send welcome message
      if (settings.welcomeEnabled && settings.welcomeChannel) {
        const channel = guild.channels.cache.get(settings.welcomeChannel);
        if (!channel?.isTextBased()) return;

        const memberCount = guild.memberCount;
        const message = (settings.welcomeMessage || 'Welcome to **{server}**, {user}! You are member #{count}.')
          .replace('{user}', `<@${user.id}>`)
          .replace('{username}', user.username)
          .replace('{server}', guild.name)
          .replace('{count}', memberCount.toLocaleString());

        if (settings.welcomeEmbed) {
          const embed = new EmbedBuilder()
            .setColor(COLORS.PRIMARY)
            .setTitle(`👋 Welcome to ${guild.name}!`)
            .setDescription(message)
            .setThumbnail(user.displayAvatarURL({ dynamic: true }))
            .addFields(
              { name: 'Member', value: user.username, inline: true },
              { name: 'Member Count', value: `#${memberCount.toLocaleString()}`, inline: true },
              { name: 'Account Created', value: `<t:${Math.floor(user.createdTimestamp / 1000)}:R>`, inline: true }
            )
            .setTimestamp()
            .setFooter({ text: 'RAVIX • Play Together. Level Up Together.' });

          await channel.send({ embeds: [embed] });
        } else {
          await channel.send(message);
        }
      }

    } catch (err) {
      logger.error(`guildMemberAdd error for ${user.id} in ${guild.id}: ${err.message}`);
    }
  },
};
