import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, writeFileSync, rmSync } from 'fs';
import path from 'path';
import os from 'os';
import { loadEvents } from '../../bot/core/eventLoader.js';
import { createMockClient } from '../mocks/discord.js';

describe('Event Loader', () => {
  let tempDir;

  beforeEach(() => {
    tempDir = mkdtempSync(path.join(os.tmpdir(), 'ravix-events-'));
  });

  afterEach(() => {
    rmSync(tempDir, { recursive: true, force: true });
  });

  it('registers on and once listeners', async () => {
    writeFileSync(
      path.join(tempDir, 'readyTest.js'),
      `export default { name: 'readyTest', once: true, async execute(val, client) { client.readyCount = (client.readyCount || 0) + val; } };`
    );
    writeFileSync(
      path.join(tempDir, 'pingTest.js'),
      `export default { name: 'pingTest', async execute(val, client) { client.pingCount = (client.pingCount || 0) + val; } };`
    );

    const client = createMockClient();
    const result = await loadEvents(client, tempDir);

    expect(result.loaded.sort()).toEqual(['pingTest', 'readyTest']);

    client.emit('readyTest', 1);
    client.emit('readyTest', 1);
    client.emit('pingTest', 2);
    client.emit('pingTest', 3);

    await new Promise((r) => setTimeout(r, 10));

    expect(client.readyCount).toBe(1);
    expect(client.pingCount).toBe(5);
  });

  it('prevents duplicate event registration', async () => {
    writeFileSync(
      path.join(tempDir, 'a.js'),
      `export default { name: 'sameEvent', async execute() {} };`
    );
    writeFileSync(
      path.join(tempDir, 'b.js'),
      `export default { name: 'sameEvent', async execute() {} };`
    );

    const client = createMockClient();
    const result = await loadEvents(client, tempDir);

    expect(result.loaded).toEqual(['sameEvent']);
    expect(result.duplicates).toHaveLength(1);
  });
});
