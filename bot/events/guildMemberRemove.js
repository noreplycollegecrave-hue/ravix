import { getGuildSettings } from '../services/guildService.js';
import { COLORS } from '../../shared/constants/index.js';
import { baseEmbed, BRAND_DIVIDER, withBrandAuthor } from '../utils/embeds.js';
import ActivityLog from '../../database/models/ActivityLog.js';
import logger from '../utils/logger.js';

export default {
  name: 'guildMemberRemove',
  async execute(member) {
    const { guild, user } = member;

    try {
      const settings = await getGuildSettings(guild.id);

      await ActivityLog.create({
        guildId: guild.id,
        type: 'member_leave',
        userId: user.id,
        username: user.username,
        description: `${user.username} left the server`,
      });

      if (settings.goodbyeEnabled && settings.goodbyeChannel) {
        const channel = guild.channels.cache.get(settings.goodbyeChannel);
        if (!channel?.isTextBased()) return;

        const memberCount = guild.memberCount;
        const message = (settings.goodbyeMessage || '**{user}** has left **{server}**. We now have **{count}** members.')
          .replace('{user}', user.username)
          .replace('{username}', user.username)
          .replace('{server}', guild.name)
          .replace('{count}', memberCount.toLocaleString());

        const embed = withBrandAuthor(baseEmbed(COLORS.WARNING), `GOODBYE • ${guild.name.toUpperCase()}`, guild.iconURL?.({ size: 64 }) ?? null)
          .setTitle(`👋 Farewell, ${user.username}`)
          .setDescription(`${message}\n${BRAND_DIVIDER}`)
          .setThumbnail(user.displayAvatarURL({ size: 256 }))
          .addFields(
            { name: 'Remaining Members', value: `\`${memberCount.toLocaleString()}\``, inline: true }
          );

        await channel.send({ embeds: [embed] });
      }
    } catch (err) {
      logger.error(`guildMemberRemove error for ${user.id} in ${guild.id}: ${err.message}`);
    }
  },
};
