import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const bundledSkill = 'anthropic-skill-creator';
const syntheticSkill = 'fixture-skill';

function sandbox(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'core-bundled-skills-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}

function makePackageFixture(t) {
  const packageRoot = sandbox(t);
  for (const name of ['bin', 'contexts', 'scripts', 'skills']) {
    fs.cpSync(path.join(root, name), path.join(packageRoot, name), { recursive: true });
  }
  for (const name of ['GLOBAL_WORKING_CONTEXT.md', 'package.json']) {
    fs.copyFileSync(path.join(root, name), path.join(packageRoot, name));
  }
  const synthetic = path.join(packageRoot, 'skills', syntheticSkill);
  fs.mkdirSync(path.join(synthetic, 'nested', 'deeper'), { recursive: true });
  fs.writeFileSync(path.join(synthetic, 'SKILL.md'), '# Fixture skill\n');
  fs.writeFileSync(path.join(synthetic, 'nested', 'deeper', 'asset.txt'), 'fixture asset\n');
  return packageRoot;
}

function install(packageRoot, cwd) {
  const isolatedHome = path.join(cwd, 'isolated-home');
  return spawnSync(process.execPath, [path.join(packageRoot, 'bin', 'install.mjs'), '--project'], {
    cwd, env: { ...process.env, HOME: isolatedHome, USERPROFILE: isolatedHome }, encoding: 'utf8',
  });
}

function assertTreeEqual(actual, expected) {
  const entries = dir => fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
  const walk = (left, right) => {
    assert.deepEqual(entries(left).map(e => [e.name, e.isDirectory()]), entries(right).map(e => [e.name, e.isDirectory()]));
    for (const entry of entries(left)) {
      const a = path.join(left, entry.name), b = path.join(right, entry.name);
      if (entry.isDirectory()) walk(a, b);
      else assert.deepEqual(fs.readFileSync(a), fs.readFileSync(b), a);
    }
  };
  walk(actual, expected);
}

test('--project discovers and recursively installs bundled skills; reuse preserves unrelated skills', t => {
  const packageRoot = makePackageFixture(t);
  const cwd = sandbox(t);
  const destination = path.join(cwd, '.agents', 'skills');
  fs.mkdirSync(path.join(destination, 'unrelated-skill'), { recursive: true });
  fs.writeFileSync(path.join(destination, 'unrelated-skill', 'keep.txt'), 'keep');

  const first = install(packageRoot, cwd);
  assert.equal(first.status, 0, first.stderr);
  assertTreeEqual(path.join(destination, bundledSkill), path.join(packageRoot, 'skills', bundledSkill));
  assertTreeEqual(path.join(destination, syntheticSkill), path.join(packageRoot, 'skills', syntheticSkill));
  assert.equal(fs.readFileSync(path.join(destination, 'unrelated-skill', 'keep.txt'), 'utf8'), 'keep');

  const second = install(packageRoot, cwd);
  assert.equal(second.status, 0, second.stderr);
  assertTreeEqual(path.join(destination, bundledSkill), path.join(packageRoot, 'skills', bundledSkill));
  assertTreeEqual(path.join(destination, syntheticSkill), path.join(packageRoot, 'skills', syntheticSkill));
  assert.equal(fs.readFileSync(path.join(destination, 'unrelated-skill', 'keep.txt'), 'utf8'), 'keep');
});

test('--project rejects a nonregular bundled skill destination before creating package files', t => {
  const packageRoot = makePackageFixture(t);
  const cwd = sandbox(t);
  const destination = path.join(cwd, '.agents', 'skills', bundledSkill);
  fs.mkdirSync(destination, { recursive: true });
  fs.mkdirSync(path.join(destination, 'SKILL.md'));

  const result = install(packageRoot, cwd);
  assert.equal(result.status, 1);
  assert.ok(fs.statSync(path.join(destination, 'SKILL.md')).isDirectory());
  assert.equal(fs.existsSync(path.join(cwd, 'GLOBAL_WORKING_CONTEXT.md')), false);
  assert.equal(fs.existsSync(path.join(cwd, 'contexts')), false);
  assert.equal(fs.existsSync(path.join(cwd, '.agents', 'scripts')), false);
});

test('--project rejects a bundled skill junction before creating package files', t => {
  const packageRoot = makePackageFixture(t);
  const cwd = sandbox(t);
  const outside = path.join(cwd, 'outside-skill');
  fs.mkdirSync(outside);
  fs.writeFileSync(path.join(outside, 'keep.txt'), 'keep');
  const destination = path.join(cwd, '.agents', 'skills');
  fs.mkdirSync(destination, { recursive: true });
  fs.symlinkSync(outside, path.join(destination, bundledSkill), process.platform === 'win32' ? 'junction' : 'dir');

  const result = install(packageRoot, cwd);
  assert.equal(result.status, 1);
  assert.equal(fs.readFileSync(path.join(outside, 'keep.txt'), 'utf8'), 'keep');
  assert.equal(fs.existsSync(path.join(cwd, 'GLOBAL_WORKING_CONTEXT.md')), false);
  assert.equal(fs.existsSync(path.join(cwd, 'contexts')), false);
  assert.equal(fs.existsSync(path.join(cwd, '.agents', 'scripts')), false);
});
