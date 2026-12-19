import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { installGlobalContext, supportedAgents, getGlobalInstructionDestination } from '../bin/install.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const names = fs.readdirSync(path.join(root, 'contexts'));
function sandbox(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'core-test-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}
function check(file) {
  const body = fs.readFileSync(file, 'utf8');
  const dir = path.resolve(path.dirname(file), body.match(/Resolve modules under `([^`]+)`/)[1]);
  assert.equal(names.length, 7);
  for (const name of names) {
    assert.ok(body.includes(name));
    assert.deepEqual(fs.readFileSync(path.join(dir, name)), fs.readFileSync(path.join(root, 'contexts', name)));
  }
  return path.join(dir, names[0]);
}
const profileFiles = ['USER_PROFILE.md', 'PROFESSIONAL_CONTEXT.md', 'CLIENT_CONTEXT.md', 'writing-samples/email.md', 'writing-samples/academic.md', 'writing-samples/report.md', 'writing-samples/communication.md'];
function checkProfile(home) {
  for (const name of profileFiles) assert.ok(fs.statSync(path.join(home, '.agents', 'profile', name)).isFile());
}
for (const agent of supportedAgents) {
  test(agent, t => {
    const options = { home: sandbox(t), agent, env: {}, log() {} };
    const file = getGlobalInstructionDestination(agent, options);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, 'Local instructions');
    const run = () => installGlobalContext(options).changed;
    assert.ok(run());
    checkProfile(options.home);
    const profile = path.join(options.home, '.agents', 'profile', profileFiles[0]);
    fs.writeFileSync(profile, 'private profile');
    const module = check(file);
    assert.equal(run(), false);
    assert.equal(fs.readFileSync(profile, 'utf8'), 'private profile');
    const sample = path.join(options.home, '.agents/profile/writing-samples/email.md');
    fs.unlinkSync(sample);
    assert.ok(run());
    assert.equal(fs.readFileSync(sample, 'utf8'), '');
    assert.equal(fs.readFileSync(profile, 'utf8'), 'private profile');
    fs.unlinkSync(module);
    assert.ok(run());
    check(file);
    assert.ok(fs.readFileSync(file, 'utf8').startsWith('Local instructions'));
    fs.writeFileSync(module, 'custom');
    assert.throws(run, /modified module/);
    assert.equal(fs.readFileSync(module, 'utf8'), 'custom');
  });
}
test('project install overwrites managed relative files without deleting extras', t => {
  const cwd = sandbox(t);
  const home = sandbox(t);
  const run = input => spawnSync(process.execPath, [path.join(root, 'bin/install.mjs'), '--project'], { cwd, input, encoding: 'utf8', env: { ...process.env, HOME: home, USERPROFILE: home } });
  const fresh = run();
  assert.equal(fresh.status, 0, fresh.stderr);
  assert.doesNotMatch(fresh.stdout, /Do you want to continue\?/);
  checkProfile(home);
  const module = check(path.join(cwd, 'GLOBAL_WORKING_CONTEXT.md'));
  const identical = run();
  assert.equal(identical.status, 0, identical.stderr);
  assert.doesNotMatch(identical.stdout, /Do you want to continue\?/);
  const global = path.join(cwd, 'GLOBAL_WORKING_CONTEXT.md');
  fs.writeFileSync(global, 'edited global');
  fs.writeFileSync(module, 'custom');
  const extraModule = path.join(cwd, 'contexts', 'user-extra.md');
  fs.writeFileSync(extraModule, 'keep');
  const script = path.join(cwd, '.agents', 'scripts', 'check-single-skill.mjs');
  fs.writeFileSync(script, 'edited script');
  const bundled = path.join(cwd, '.agents', 'skills', 'anthropic-skill-creator');
  const bundledFile = path.join(bundled, 'SKILL.md');
  fs.writeFileSync(bundledFile, 'edited bundled skill');
  const nested = path.join(bundled, 'agents', 'local-extra.md');
  fs.writeFileSync(nested, 'keep nested extra');
  const renamed = path.join(cwd, '.agents', 'skills', 'renamed-skill', 'SKILL.md');
  fs.mkdirSync(path.dirname(renamed), { recursive: true });
  fs.writeFileSync(renamed, 'keep renamed skill');
  const notes = path.join(cwd, '.agents', 'workers', 'worker.md');
  fs.mkdirSync(path.dirname(notes), { recursive: true });
  fs.writeFileSync(notes, 'keep worker note');
  const profile = path.join(home, '.agents', 'profile', 'USER_PROFILE.md');
  fs.writeFileSync(profile, 'keep profile');

  const overwrite = run('y\n');
  assert.equal(overwrite.status, 0, overwrite.stderr);
  assert.match(overwrite.stdout, /Do you want to continue\? \[y\/N\]/);
  assert.equal(overwrite.stdout.split('Do you want to continue? [y/N]').length, 2);
  assert.match(overwrite.stdout, /GLOBAL_WORKING_CONTEXT\.md/);
  assert.match(overwrite.stdout, /contexts/);
  assert.match(overwrite.stdout, /\.agents[\\/]skills/);
  assert.deepEqual(fs.readFileSync(global), fs.readFileSync(path.join(root, 'GLOBAL_WORKING_CONTEXT.md')));
  assert.deepEqual(fs.readFileSync(module), fs.readFileSync(path.join(root, 'contexts', names[0])));
  assert.deepEqual(fs.readFileSync(script), fs.readFileSync(path.join(root, 'scripts', 'check-single-skill.mjs')));
  assert.deepEqual(fs.readFileSync(bundledFile), fs.readFileSync(path.join(root, 'skills', 'anthropic-skill-creator', 'SKILL.md')));
  assert.equal(fs.readFileSync(extraModule, 'utf8'), 'keep');
  assert.equal(fs.readFileSync(nested, 'utf8'), 'keep nested extra');
  assert.equal(fs.readFileSync(renamed, 'utf8'), 'keep renamed skill');
  assert.equal(fs.readFileSync(notes, 'utf8'), 'keep worker note');
  assert.equal(fs.readFileSync(profile, 'utf8'), 'keep profile');
});

function projectInstall(cwd, home) {
  return spawnSync(process.execPath, [path.join(root, 'bin/install.mjs'), '--project'], {
    cwd, env: { ...process.env, HOME: home, USERPROFILE: home }, encoding: 'utf8', input: 'y\n',
  });
}

test('installed skill checks compare content and structure without synchronizing', t => {
  const cwd = sandbox(t);
  const result = projectInstall(cwd, sandbox(t));
  assert.equal(result.status, 0, result.stderr);
  const shared = '.agents/skills';
  const native = '.native/skills';
  const run = (name, ...args) => spawnSync(process.execPath,
    ['.agents/scripts/check-' + name + '.mjs', shared, native, ...args], { cwd, encoding: 'utf8' });
  const single = () => JSON.parse(run('single-skill', 'demo').stdout);
  const add = (dir, text) => {
    const folder = path.join(cwd, dir, 'demo');
    fs.mkdirSync(folder, { recursive: true });
    fs.writeFileSync(path.join(folder, 'SKILL.md'), text);
  };
  assert.equal(single().status, 'missing');
  add(native, 'one');
  assert.equal(single().status, 'agentOnly');
  add(shared, 'one');
  assert.equal(single().status, 'identical');
  add(shared, 'two');
  assert.equal(single().status, 'different');
  assert.notEqual(single().sharedHash, single().agentHash);
  const allSkills = JSON.parse(run('all-skills').stdout).skills;
  const bundledNames = fs.readdirSync(path.join(root, 'skills')).sort();
  assert.deepEqual(allSkills.map(({ skill }) => skill), [...bundledNames, 'demo'].sort());
  assert.deepEqual(allSkills.find(({ skill }) => skill === 'demo'), single());
  for (const name of bundledNames) {
    assert.equal(allSkills.find(({ skill }) => skill === name)?.status, 'sharedOnly');
  }
  add(native, 'two');
  fs.mkdirSync(path.join(cwd, shared, 'demo', 'extra'));
  assert.equal(single().status, 'different');
  fs.renameSync(path.join(cwd, native), path.join(cwd, 'retired'));
  assert.equal(single().status, 'sharedOnly');
  assert.equal(run('single-skill', '../outside').status, 1);
});

for (const conflict of ['junction', 'nonregular script']) {
  test('project preflight rejects ' + conflict + ' before writes', t => {
    const cwd = sandbox(t);
    const home = sandbox(t);
    const dir = path.join(cwd, '.agents');
    if (conflict === 'junction') {
      fs.symlinkSync(home, dir, process.platform === 'win32' ? 'junction' : 'dir');
    } else {
      fs.mkdirSync(path.join(dir, 'scripts'), { recursive: true });
      fs.mkdirSync(path.join(dir, 'scripts', 'check-single-skill.mjs'));
    }
    assert.equal(projectInstall(cwd, home).status, 1);
    assert.ok(!fs.existsSync(path.join(cwd, 'GLOBAL_WORKING_CONTEXT.md')));
    assert.ok(!fs.existsSync(path.join(cwd, 'contexts')));
    assert.deepEqual(fs.readdirSync(home), []);
  });
}

test('project overwrite asks once before any writes and defaults to cancellation', t => {
  const cwd = sandbox(t);
  const home = sandbox(t);
  const run = input => spawnSync(process.execPath, [path.join(root, 'bin/install.mjs'), '--project'], {
    cwd, input, encoding: 'utf8', env: { ...process.env, HOME: home, USERPROFILE: home },
  });
  const global = path.join(cwd, 'GLOBAL_WORKING_CONTEXT.md');
  fs.writeFileSync(global, 'local');
  const prompt = 'Do you want to continue? [y/N]';
  for (const input of ['N\n', '\n', '', 'nope\n']) {
    const result = run(input);
    assert.equal(result.status, 1, result.stderr);
    assert.equal(result.stdout.split(prompt).length, 2);
    assert.match(result.stdout, /cancelled/);
    assert.deepEqual(fs.readdirSync(cwd), ['GLOBAL_WORKING_CONTEXT.md']);
    assert.equal(fs.readFileSync(global, 'utf8'), 'local');
    assert.deepEqual(fs.readdirSync(home), []);
  }
  const approved = run(' YES \n');
  assert.equal(approved.status, 0, approved.stderr);
  check(global);
  fs.unlinkSync(global);
  const repair = run('');
  assert.equal(repair.status, 0, repair.stderr);
  assert.ok(!repair.stdout.includes(prompt));
  check(global);
});
