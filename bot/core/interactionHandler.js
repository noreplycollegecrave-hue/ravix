// ============================================================
// RAVIX — Extensible Interaction Router
// ============================================================

import { cooldownManager } from '../handlers/cooldownHandler.js';
import { checkCommandPermissions } from '../handlers/permissionHandler.js';
import { sendError } from '../utils/response.js';
import logger from '../utils/logger.js';

/**
 * Formats Discord API / unexpected errors safely for user feedback.
 */
export function getSafeErrorMessage(err) {
  if (err?.code === 50013) {
    return 'I lack the required Discord permissions to complete this action.';
  }
  if (err?.code === 50001) {
    return 'I do not have access to this channel or resource.';
  }
  if (err?.code === 10062) {
    return 'This interaction expired before it could be completed.';
  }
  return 'Something went wrong while executing this command. Please try again later.';
}

/**
 * Routes any incoming Discord interaction to the appropriate handler.
 */
export async function routeInteraction(interaction, client, options = {}) {
  if (interaction.isAutocomplete?.()) {
    await handleAutocomplete(interaction, client);
    return;
  }

  if (interaction.isChatInputCommand?.()) {
    await handleSlashCommand(interaction, client, options);
    return;
  }

  if (interaction.isButton?.()) {
    await handleButton(interaction, client);
    return;
  }

  if (interaction.isStringSelectMenu?.()) {
    await handleSelectMenu(interaction, client);
    return;
  }

  if (interaction.isModalSubmit?.()) {
    await handleModal(interaction, client);
  }
}

export async function handleSlashCommand(
  interaction,
  client,
  { cooldowns = cooldownManager, env = process.env } = {}
) {
  const command = client.commands?.get(interaction.commandName);

  if (!command) {
    await sendError(
      interaction,
      'Unknown Command',
      `Command \`/${interaction.commandName}\` was not found.`
    );
    return;
  }

  // Centralized permission & context checks
  const permResult = checkCommandPermissions(interaction, command, { env });
  if (!permResult.allowed) {
    await sendError(interaction, permResult.title, permResult.reason);
    return;
  }

  // Cooldown check
  const cooldownResult = cooldowns.check({
    commandName: command.data.name,
    userId: interaction.user.id,
    guildId: interaction.guildId ?? interaction.guild?.id ?? null,
    cooldownSeconds: command.cooldown ?? 3,
    scope: command.cooldownScope ?? 'user',
  });

  if (!cooldownResult.allowed) {
    await sendError(
      interaction,
      'Slow Down!',
      `Please wait **${cooldownResult.retryAfter}** before using \`/${command.data.name}\` again.`
    );
    return;
  }

  // Execute command safely
  const startMs = Date.now();
  try {
    await command.execute(interaction, client);
    logger.info(
      {
        command: command.data.name,
        userId: interaction.user.id,
        guildId: interaction.guildId ?? null,
        durationMs: Date.now() - startMs,
      },
      'Slash command executed'
    );
  } catch (err) {
    logger.error(
      {
        command: command.data.name,
        userId: interaction.user.id,
        guildId: interaction.guildId ?? null,
        code: err.code,
        err: err.message,
      },
      'Error executing slash command'
    );

    await sendError(interaction, 'Command Error', getSafeErrorMessage(err));
  }
}

async function handleAutocomplete(interaction, client) {
  const command = client.commands?.get(interaction.commandName);
  if (!command || typeof command.autocomplete !== 'function') return;
  try {
    await command.autocomplete(interaction, client);
  } catch (err) {
    logger.warn({ command: interaction.commandName, err: err.message }, 'Autocomplete error');
  }
}

async function handleButton(interaction, client) {
  const { customId } = interaction;

  try {
    // Centralized Help Center V2 navigation & quick-category buttons
    if (customId.startsWith('help_nav_') || customId.startsWith('help_quick_')) {
      const { handleHelpInteraction } = await import('../commands/utility/help.js');
      await handleHelpInteraction(interaction, client);
      return;
    }

    // Multiplayer challenge accept / decline buttons
    if (customId.startsWith('challenge_accept_') || customId.startsWith('challenge_decline_')) {
      const { acceptChallenge, declineChallenge } = await import('../games/managers/challengeManager.js');
      const isAccept = customId.startsWith('challenge_accept_');
      const sessionId = customId.replace(isAccept ? 'challenge_accept_' : 'challenge_decline_', '');

      try {
        if (isAccept) {
          const session = await acceptChallenge(sessionId, interaction.user.id);
          await interaction.update({
            content: `✅ Challenge accepted! Match **${session.sessionId}** (${session.gameType.toUpperCase()}) is now active.`,
            components: [],
          });
        } else {
          await declineChallenge(sessionId, interaction.user.id);
          await interaction.update({
            content: `❌ Challenge **${sessionId}** was declined/cancelled.`,
            components: [],
          });
        }
      } catch (err) {
        await sendError(interaction, 'Challenge Error', err.message);
      }
      return;
    }

    // Active game buttons: "game_<gameType>_<action>_<sessionId>"
    if (customId.startsWith('game_')) {
      const sessionId = customId.split('_')[3];
      const gameHandler = client.activeGames?.get(sessionId);
      if (gameHandler) {
        await gameHandler.handleButton(interaction);
      } else {
        await sendError(interaction, 'Session Expired', 'This game session has expired.');
      }
      return;
    }

    // Ticket buttons
    if (customId.startsWith('ticket_')) {
      const { handleTicketButton } = await import('../services/ticketService.js');
      await handleTicketButton(interaction);
      return;
    }

    // Giveaway entry button
    if (customId.startsWith('giveaway_enter_')) {
      const { handleGiveawayEntry } = await import('../services/giveawayService.js');
      await handleGiveawayEntry(interaction);
      return;
    }

    // Role toggle button
    if (customId.startsWith('role_')) {
      const { handleRoleButton } = await import('../services/roleService.js');
      await handleRoleButton(interaction);
    }
  } catch (err) {
    logger.error({ customId, err: err.message, code: err.code }, 'Button interaction error');
    await sendError(interaction, 'Interaction Error', getSafeErrorMessage(err));
  }
}

async function handleSelectMenu(interaction, client) {
  const { customId } = interaction;

  try {
    if (customId === 'help_category_select') {
      const { handleHelpInteraction } = await import('../commands/utility/help.js');
      await handleHelpInteraction(interaction, client);
      return;
    }

    if (customId.startsWith('ticket_category_')) {
      const { handleTicketCategorySelect } = await import('../services/ticketService.js');
      await handleTicketCategorySelect(interaction);
    }
  } catch (err) {
    logger.error({ customId, err: err.message, code: err.code }, 'Select menu interaction error');
    await sendError(interaction, 'Interaction Error', getSafeErrorMessage(err));
  }
}

async function handleModal(interaction) {
  logger.debug({ customId: interaction.customId }, 'Modal submission received');
}
