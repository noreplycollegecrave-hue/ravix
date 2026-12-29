import { describe, it, expect } from 'vitest';
import { formatWelcomeMessage, safeWelcomeAllowedMentions } from '../../bot/services/community/welcomeService.js';
import AutomodConfig from '../../database/models/AutomodConfig.js';
import GiveawayEntry from '../../database/models/GiveawayEntry.js';
import ServerEvent from '../../database/models/ServerEvent.js';
import TemporaryVoiceChannel from '../../database/models/TemporaryVoiceChannel.js';
import ScheduledJob from '../../database/models/ScheduledJob.js';
import { loadCommands } from '../../bot/core/commandLoader.js';
import { loadEvents } from '../../bot/core/eventLoader.js';
import { createMockClient } from '../mocks/discord.js';

describe('Phase 3 Community, Models & Registry', () => {
  it('formats welcome/goodbye variables safely and restricts @everyone mentions', () => {
    const msg = formatWelcomeMessage('Welcome {user} ({username}) to {server}! #{memberCount} id={userId}', {
      userId: '123',
      username: 'CyberFox',
      serverName: 'RAVIX Arena',
      memberCount: 99,
    });

    expect(msg).toBe('Welcome <@123> (CyberFox) to RAVIX Arena! #99 id=123');
    expect(safeWelcomeAllowedMentions('123')).toEqual({ parse: [], users: ['123'] });
  });

  it('enforces multi-guild fields and unique indexes on Phase 3 models', () => {
    expect(AutomodConfig.schema.path('guildId').options.unique).toBe(true);
    expect(ServerEvent.schema.path('eventId').options.unique).toBe(true);
    expect(TemporaryVoiceChannel.schema.path('channelId').options.unique).toBe(true);
    expect(ScheduledJob.schema.path('jobId').options.unique).toBe(true);

    const indexes = GiveawayEntry.schema.indexes();
    const hasUniqueEntry = indexes.some(([fields, opts]) => fields.giveawayId === 1 && fields.userId === 1 && opts?.unique);
    expect(hasUniqueEntry).toBe(true);
  });

  it('loads all commands and events with zero duplicates and zero invalid modules', async () => {
    const client = createMockClient();
    const cmdResult = await loadCommands(client);
    const evtResult = await loadEvents(client);

    expect(cmdResult.duplicates).toHaveLength(0);
    expect(cmdResult.rejected).toHaveLength(0);
    expect(cmdResult.loaded.length).toBeGreaterThanOrEqual(55);

    expect(evtResult.duplicates).toHaveLength(0);
    expect(evtResult.rejected).toHaveLength(0);
    expect(evtResult.loaded.length).toBeGreaterThanOrEqual(13);
  });
});
