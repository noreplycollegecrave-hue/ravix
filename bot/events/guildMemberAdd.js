import { getGuildSettings } from '../services/guildService.js';
import { COLORS, EMOJIS, getStickerArray } from '../../shared/constants/index.js';
import { baseEmbed, BRAND_DIVIDER, withBrandAuthor } from '../utils/embeds.js';
import ActivityLog from '../../database/models/ActivityLog.js';
import logger from '../utils/logger.js';

export default {
  name: 'guildMemberAdd',
  async execute(member) {
    const { guild, user } = member;

    try {
      const settings = await getGuildSettings(guild.id);

      await ActivityLog.create({
        guildId: guild.id,
        type: 'member_join',
        userId: user.id,
        username: user.username,
        description: `${user.username} joined the server`,
      });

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

      if (settings.welcomeEnabled && settings.welcomeChannel) {
        const channel = guild.channels.cache.get(settings.welcomeChannel);
        if (!channel?.isTextBased()) return;

        const memberCount = guild.memberCount;
        const message = (settings.welcomeMessage || 'Welcome to **{server}**, {user}! You are member **#{count}**.')
          .replace('{user}', `<@${user.id}>`)
          .replace('{username}', user.username)
          .replace('{server}', guild.name)
          .replace('{count}', memberCount.toLocaleString());

        if (settings.welcomeEmbed) {
          const avatarUrl = user.displayAvatarURL({ size: 256 });
          const embed = withBrandAuthor(baseEmbed(COLORS.PRIMARY), `WELCOME TO ${guild.name.toUpperCase()}`, guild.iconURL?.({ size: 64 }) ?? null)
            .setTitle(`${EMOJIS.SPARKLES} Welcome, ${user.username}!`)
            .setDescription(`${message}\n${BRAND_DIVIDER}`)
            .setThumbnail(avatarUrl)
            .addFields(
              { name: 'Member', value: `\`#${memberCount.toLocaleString()}\``, inline: true },
              { name: 'Account Created', value: `<t:${Math.floor(user.createdTimestamp / 1000)}:R>`, inline: true }
            );

          const stickers = getStickerArray('WELCOME');
          await channel.send({ embeds: [embed], ...(stickers.length ? { stickers } : {}) });
        } else {
          await channel.send(message);
        }
      }
    } catch (err) {
      logger.error(`guildMemberAdd error for ${user.id} in ${guild.id}: ${err.message}`);
    }
  },
};
