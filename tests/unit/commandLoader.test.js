import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'fs';
import path from 'path';
import os from 'os';
import { loadCommands, validateCommandModule } from '../../bot/core/commandLoader.js';
import { createMockClient } from '../mocks/discord.js';

describe('Command Loader', () => {
  let tempDir;

  beforeEach(() => {
    tempDir = mkdtempSync(path.join(os.tmpdir(), 'ravix-cmds-'));
  });

  afterEach(() => {
    rmSync(tempDir, { recursive: true, force: true });
  });

  it('loads valid commands from nested folders', async () => {
    const nested = path.join(tempDir, 'utility', 'sub');
    mkdirSync(nested, { recursive: true });
    writeFileSync(
      path.join(nested, 'alpha.js'),
      `export default {
        cooldown: 5,
        permissions: [],
        guildOnly: false,
        data: { name: 'alpha', description: 'Alpha cmd', toJSON: () => ({ name: 'alpha' }) },
        async execute() {},
      };`
    );

    const client = createMockClient();
    const result = await loadCommands(client, tempDir);

    expect(result.loaded).toEqual(['alpha']);
    expect(result.rejected).toHaveLength(0);
    expect(result.duplicates).toHaveLength(0);
    expect(client.commands.has('alpha')).toBe(true);
  });

  it('rejects invalid command modules safely', async () => {
    writeFileSync(path.join(tempDir, 'bad.js'), `export default { notACommand: true };`);
    writeFileSync(
      path.join(tempDir, 'uppercase.js'),
      `export default {
        data: { name: 'BadName', toJSON: () => ({ name: 'BadName' }) },
        async execute() {},
      };`
    );

    const client = createMockClient();
    const result = await loadCommands(client, tempDir);

    expect(result.loaded).toHaveLength(0);
    expect(result.rejected).toHaveLength(2);
  });

  it('detects and skips duplicate command names', async () => {
    const dirA = path.join(tempDir, 'a');
    const dirB = path.join(tempDir, 'b');
    mkdirSync(dirA, { recursive: true });
    mkdirSync(dirB, { recursive: true });

    const code = `export default {
      data: { name: 'dup', description: 'Duplicate', toJSON: () => ({ name: 'dup' }) },
      async execute() {},
    };`;
    writeFileSync(path.join(dirA, 'one.js'), code);
    writeFileSync(path.join(dirB, 'two.js'), code);

    const client = createMockClient();
    const result = await loadCommands(client, tempDir);

    expect(result.loaded).toEqual(['dup']);
    expect(result.duplicates).toHaveLength(1);
    expect(result.duplicates[0].name).toBe('dup');
  });

  it('validates command metadata types', () => {
    const bad = validateCommandModule({
      data: { name: 'ok', toJSON: () => ({}) },
      cooldown: -5,
      permissions: 'Administrator',
      guildOnly: 'yes',
      execute: async () => {},
    });

    expect(bad.valid).toBe(false);
    expect(bad.errors.length).toBeGreaterThanOrEqual(3);
  });
});
