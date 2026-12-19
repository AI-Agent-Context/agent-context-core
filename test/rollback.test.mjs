import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));

test('project install rolls back prior replacements and removes temporary siblings after a later rename error', t => {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'core-rollback-'));
  t.after(() => fs.rmSync(base, { recursive: true, force: true }));
  const project = path.join(base, 'project');
  const home = path.join(base, 'home');
  fs.mkdirSync(path.join(project, 'contexts'), { recursive: true });
  fs.mkdirSync(home);

  const prior = Buffer.from('customized module bytes');
  fs.writeFileSync(path.join(project, 'contexts', 'ORCHESTRATION_CONTEXT.md'), prior);
  fs.writeFileSync(path.join(project, 'unrelated.txt'), 'keep me');

  const preload = path.join(base, 'fail-rename.cjs');
  fs.writeFileSync(preload, `
const fs = require('node:fs');
const rename = fs.renameSync;
let failed = false;
fs.renameSync = function (from, to) {
  if (!failed && String(to).endsWith('GIT_CONTEXT.md')) {
    failed = true;
    const error = new Error('controlled rename failure');
    error.code = 'EIO';
    throw error;
  }
  return rename.call(this, from, to);
};
`);

  const result = spawnSync(process.execPath, [
    '--require', preload,
    path.join(root, 'bin', 'install.mjs'),
    '--project',
  ], {
    cwd: project,
    env: { ...process.env, HOME: home, USERPROFILE: home },
    encoding: 'utf8',
    input: 'y\n',
  });

  assert.equal(result.status, 1, result.stdout + result.stderr);
  assert.match(result.stderr, /controlled rename failure/);
  assert.deepEqual(fs.readFileSync(path.join(project, 'contexts', 'ORCHESTRATION_CONTEXT.md')), prior);
  assert.equal(fs.existsSync(path.join(project, 'contexts', 'GIT_CONTEXT.md')), false);
  assert.equal(fs.readFileSync(path.join(project, 'unrelated.txt'), 'utf8'), 'keep me');
  const leftovers = [];
  const walk = directory => {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      const absolute = path.join(directory, entry.name);
      if (entry.isDirectory()) walk(absolute);
      else if (entry.name.endsWith('.tmp') || entry.name.includes('.core-')) leftovers.push(absolute);
    }
  };
  walk(project);
  assert.deepEqual(leftovers, []);
});
