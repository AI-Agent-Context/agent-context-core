#!/usr/bin/env node

import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const contextFile = 'GLOBAL_WORKING_CONTEXT.md';
const moduleDirectory = 'contexts';
const profileFiles = Object.freeze([
  'USER_PROFILE.md', 'PROFESSIONAL_CONTEXT.md', 'CLIENT_CONTEXT.md',
  'writing-samples/email.md', 'writing-samples/academic.md',
  'writing-samples/report.md', 'writing-samples/communication.md',
]);
const contextModules = Object.freeze([
  'ORCHESTRATION_CONTEXT.md',
  'SESSION_CONTEXT.md',
  'COMMUNICATION_CONTEXT.md',
  'INTERRUPTION_CONTEXT.md',
  'RECOVERY_CONTEXT.md',
  'WORKER_CONTEXT.md',
  'VERIFICATION_CONTEXT.md',
  'GIT_CONTEXT.md',
  'FILE_CONTEXT.md',
  'SKILL_CONTEXT.md',
  'INSTALLATION_CONTEXT.md',
]);
const beginMarker = '<!-- BEGIN AI Agent Context Core managed instructions -->';
const endMarker = '<!-- END AI Agent Context Core managed instructions -->';

const agentTargets = Object.freeze({
  codex: { directory: '.codex', file: 'AGENTS.md', env: 'CODEX_HOME' },
  'claude-code': { directory: '.claude', file: 'CLAUDE.md', env: 'CLAUDE_CONFIG_DIR' },
  'copilot-cli': { directory: '.copilot', file: 'copilot-instructions.md', env: 'COPILOT_HOME' },
  'gemini-cli': { directory: '.gemini', file: 'GEMINI.md', env: null },
});

export const supportedAgents = Object.freeze(Object.keys(agentTargets));

function prepareProfile(home) {
  const root = path.join(home, '.agents');
  const directory = path.join(root, 'profile');
  ensureConfigDirectory(path.join(directory, 'writing-samples'), home);
  const missing = profileFiles.map(name => path.join(directory, name)).filter(file => {
    const stat = lstatOrNull(file);
    if (!stat) return true;
    if (stat.isSymbolicLink() || !stat.isFile()) throw new Error('Profile destination must be a regular file: ' + file);
    return false;
  });
  return () => {
    fs.mkdirSync(path.join(directory, 'writing-samples'), { recursive: true });
    for (const file of missing) fs.writeFileSync(file, '', { flag: 'wx', mode: 0o600 });
    return missing.length > 0;
  };
}

function prepareModules(source, directory, root) {
  const context = fs.readFileSync(source, 'utf8');
  if (!context.includes('`contexts/`')) return { context, install: () => false };
  const hash = createHash('sha256');
  const files = contextModules.map(name => {
    const file = path.join(path.dirname(source), moduleDirectory, name);
    regularFile(file);
    const data = fs.readFileSync(file);
    hash.update(name).update(data);
    return { name, data };
  });
  // Keep the three routed procedures available without registering global skills.
  const workflows = ['skill-sync', 'git-worktree', 'git-delivery'];
  const resources = bundledSkillFiles(workflows);
  for (const skill of workflows) {
    const prefix = path.join('.agents', 'skills', skill);
    if (!resources.some(item => item.relative === path.join(prefix, 'SKILL.md'))) {
      throw new Error('Missing Core workflow: ' + skill);
    }
  }
  for (const item of resources) {
    const name = path.join('workflows', path.relative(path.join('.agents', 'skills'), item.relative));
    const data = fs.readFileSync(item.source);
    hash.update(name).update(data);
    files.push({ name, data });
  }
  const relative = 'agent-context-core/contexts/' + hash.digest('hex').slice(0, 16);
  const target = path.join(directory, relative);
  ensureConfigDirectory(target, root);
  const pending = files.filter(({ name, data }) => {
    const file = path.join(target, name);
    ensureConfigDirectory(path.dirname(file), root);
    if (!lstatOrNull(file)) return true;
    regularFile(file);
    if (!fs.readFileSync(file).equals(data)) throw new Error('Refusing to overwrite modified module: ' + file);
    return false;
  });
  return {
    context: context.replace('`contexts/`', '`' + relative + '/`'),
    install() {
      if (!pending.length) return false;
      fs.mkdirSync(target, { recursive: true });
      for (const { name, data } of pending) {
        fs.mkdirSync(path.dirname(path.join(target, name)), { recursive: true });
        fs.writeFileSync(path.join(target, name), data, { flag: 'wx' });
      }
      return true;
    },
  };
}

function lstatOrNull(file) {
  try {
    return fs.lstatSync(file);
  } catch (error) {
    if (error.code === 'ENOENT') return null;
    throw error;
  }
}

function regularFile(file) {
  const stat = lstatOrNull(file);
  if (!stat || stat.isSymbolicLink() || !stat.isFile()) {
    throw new Error('Expected a regular file: ' + file);
  }
  return stat;
}

export function getGlobalInstructionDestination(agent = 'codex', {
  home = os.homedir(),
  env = process.env,
} = {}) {
  const target = agentTargets[agent];
  if (!Object.prototype.hasOwnProperty.call(agentTargets, agent) || !target) {
    throw new Error('Unsupported agent "' + agent + '". Choose one of: ' + Object.keys(agentTargets).join(', ') + '.');
  }
  const configuredDirectory = target.env && env[target.env]
    ? path.resolve(env[target.env])
    : path.join(home, target.directory);
  return path.join(configuredDirectory, target.file);
}

function mergeManagedInstructions(existing, context) {
  const startCount = existing.split(beginMarker).length - 1;
  const endCount = existing.split(endMarker).length - 1;
  if (startCount !== endCount || startCount > 1) {
    throw new Error('The managed Global Working Context markers are malformed or duplicated. Fix the instruction file before retrying.');
  }

  const newline = existing.includes('\r\n') ? '\r\n' : '\n';
  const body = context.replace(/\r?\n/g, newline).replace(/[\r\n]+$/u, '');
  if (body.includes(beginMarker) || body.includes(endMarker)) {
    throw new Error('The Global Working Context contains a reserved installer marker.');
  }
  const block = beginMarker + newline + body + newline + endMarker;

  if (startCount === 0) {
    if (!existing) return block + newline;
    const existingContextIndex = existing.indexOf(body);
    if (existingContextIndex >= 0 && existing.indexOf(body, existingContextIndex + body.length) < 0) {
      return existing.slice(0, existingContextIndex) + block + existing.slice(existingContextIndex + body.length);
    }
    const separator = /(?:\r?\n){2}$/u.test(existing) ? '' : /(?:\r?\n)$/u.test(existing) ? newline : newline + newline;
    return existing + separator + block + newline;
  }

  const start = existing.indexOf(beginMarker);
  const end = existing.indexOf(endMarker);
  if (end < start) {
    throw new Error('The managed Global Working Context markers are out of order. Fix the instruction file before retrying.');
  }
  return existing.slice(0, start) + block + existing.slice(end + endMarker.length);
}

function ensureConfigDirectory(directory, root) {
  const resolvedDirectory = path.resolve(directory);
  const resolvedRoot = path.resolve(root);
  const relative = path.relative(resolvedRoot, resolvedDirectory);
  if (relative === '..' || relative.startsWith('..' + path.sep) || path.isAbsolute(relative)) {
    throw new Error('Global instruction destination escapes its configuration root: ' + directory);
  }

  const rootStat = lstatOrNull(resolvedRoot);
  if (rootStat && !rootStat.isDirectory() && !rootStat.isSymbolicLink()) {
    throw new Error('Global configuration root must be a directory: ' + resolvedRoot);
  }

  let current = resolvedRoot;
  for (const part of relative.split(path.sep).filter(Boolean)) {
    current = path.join(current, part);
    const stat = lstatOrNull(current);
    if (stat && (stat.isSymbolicLink() || !stat.isDirectory())) {
      throw new Error('Global instruction path must contain regular directories: ' + current);
    }
  }
}

export function installGlobalContext({
  agent = 'codex',
  source = path.join(packageRoot, contextFile),
  home = os.homedir(),
  env = process.env,
  log = console.log,
} = {}) {
  regularFile(source);
  const destination = getGlobalInstructionDestination(agent, { home, env });
  const directory = path.dirname(destination);
  const target = agentTargets[agent];
  const root = target.env && env[target.env]
    ? path.resolve(env[target.env])
    : path.resolve(home);

  ensureConfigDirectory(directory, root);
  const existingStat = lstatOrNull(destination);
  if (existingStat && (existingStat.isSymbolicLink() || !existingStat.isFile())) {
    throw new Error('Global instruction destination must be a regular file: ' + destination);
  }

  const existing = existingStat ? fs.readFileSync(destination, 'utf8') : '';
  const installProfile = prepareProfile(home);
  const modules = prepareModules(source, directory, root);
  const next = mergeManagedInstructions(existing, modules.context);
  const modulesChanged = modules.install();
  const repaired = installProfile() || modulesChanged;
  if (next === existing) {
    log((repaired ? 'Restored missing Core files: ' : 'Global Working Context is already up to date: ') + destination);
    return { destination, changed: repaired };
  }

  fs.mkdirSync(directory, { recursive: true });
  fs.writeFileSync(destination, next, 'utf8');
  log((existingStat ? 'Updated' : 'Installed') + ' global Working Context for ' + agent + ': ' + destination);
  return { destination, changed: true };
}

function bundledSkillFiles(selected) {
  const skillsRoot = path.join(packageRoot, 'skills');
  const rootStat = lstatOrNull(skillsRoot);
  if (!rootStat) return [];
  if (rootStat.isSymbolicLink() || !rootStat.isDirectory()) throw new Error('Bundled skills root must be a regular directory: ' + skillsRoot);
  const files = [];
  for (const skillEntry of fs.readdirSync(skillsRoot, { withFileTypes: true })) {
    if (skillEntry.name === 'README.md') continue;
    if (selected && !selected.includes(skillEntry.name)) continue;
    const skillDirectory = path.join(skillsRoot, skillEntry.name);
    const skillStat = lstatOrNull(skillDirectory);
    if (!skillStat || skillStat.isSymbolicLink() || !skillStat.isDirectory()) throw new Error('Bundled skill must be a regular directory: ' + skillDirectory);
    regularFile(path.join(skillDirectory, 'SKILL.md'));
    const visit = (directory, relativeDirectory) => {
      for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
        const source = path.join(directory, entry.name);
        const relative = path.join('.agents', 'skills', skillEntry.name, relativeDirectory, entry.name);
        const stat = lstatOrNull(source);
        if (!stat || stat.isSymbolicLink()) throw new Error('Bundled skill path must not contain symlinks: ' + source);
        if (stat.isDirectory()) visit(source, path.join(relativeDirectory, entry.name));
        else if (stat.isFile()) files.push({ source, relative });
        else throw new Error('Bundled skill entries must be regular files or directories: ' + source);
      }
    };
    visit(skillDirectory, '');
  }
  return files;
}

function confirmProjectOverwrites(relativePaths) {
  if (!relativePaths.length) return true;
  console.log('The following existing project files differ and will be overwritten:');
  for (const relative of relativePaths) console.log('  ' + relative);
  process.stdout.write('Do you want to continue? [y/N] ');
  let answer = '';
  const buffer = Buffer.alloc(1);
  try {
    while (true) {
      const count = fs.readSync(0, buffer, 0, 1, null);
      if (count === 0 || buffer[0] === 10 || buffer[0] === 13) break;
      answer += buffer.toString('utf8', 0, count);
    }
  } catch {
    answer = '';
  }
  return ['y', 'yes'].includes(answer.trim().toLowerCase());
}

function installProjectCopy() {
  const projectRoot = path.resolve(process.cwd());
  let installProfile = prepareProfile(os.homedir());
  const projectScripts = ['check-all-skills.mjs', 'check-single-skill.mjs'];
  const files = [
    ...contextModules.map(name => ({
      source: path.join(packageRoot, moduleDirectory, name),
      relative: path.join(moduleDirectory, name),
    })),
    { source: path.join(packageRoot, contextFile), relative: contextFile },
    ...projectScripts.map((name) => ({
      source: path.join(packageRoot, 'skills', 'skill-sync', 'scripts', name),
      relative: path.join('.agents', 'scripts', name),
    })),
    ...bundledSkillFiles(),
  ];
  const directories = new Set([path.join(projectRoot, moduleDirectory), path.join(projectRoot, '.agents'), path.join(projectRoot, '.agents', 'scripts')]);
  for (const { relative } of files) {
    let directory = path.dirname(path.resolve(projectRoot, relative));
    while (directory !== projectRoot) {
      const relativeDirectory = path.relative(projectRoot, directory);
      if (!relativeDirectory || relativeDirectory === '..' || relativeDirectory.startsWith('..' + path.sep) || path.isAbsolute(relativeDirectory)) break;
      directories.add(directory);
      directory = path.dirname(directory);
    }
  }

  for (const directory of directories) {
    const stat = lstatOrNull(directory);
    if (stat && (stat.isSymbolicLink() || !stat.isDirectory())) {
      throw new Error('Project context or script directory must be a regular directory: ' + directory);
    }
  }

  const plan = files.map(({ source, relative }) => {
    regularFile(source);
    const destination = path.resolve(projectRoot, relative);
    const pathFromRoot = path.relative(projectRoot, destination);
    if (!pathFromRoot || pathFromRoot === '..' || pathFromRoot.startsWith('..' + path.sep) || path.isAbsolute(pathFromRoot)) {
      throw new Error('Project destination escapes the project root: ' + destination);
    }
    const stat = lstatOrNull(destination);
    if (stat && (stat.isSymbolicLink() || !stat.isFile())) throw new Error('Project destination must be a regular file: ' + destination);
    const sourceData = fs.readFileSync(source);
    const previousData = stat ? fs.readFileSync(destination) : null;
    const identical = Boolean(previousData && sourceData.equals(previousData));
    return { source, destination, sourceData, previousData, previousMode: stat ? stat.mode & 0o777 : 0o600, identical };
  });

  const differing = plan.filter(item => item.previousData && !item.identical)
    .map(item => path.relative(projectRoot, item.destination));
  if (!confirmProjectOverwrites(differing)) {
    console.log('Project installation cancelled; no project files were changed.');
    return 1;
  }
  if (differing.length) {
    for (const directory of [...directories].sort((a, b) => a.length - b.length)) {
      const stat = lstatOrNull(directory);
      if (stat && (stat.isSymbolicLink() || !stat.isDirectory())) throw new Error('Project directory changed during confirmation: ' + directory);
    }
    for (const item of plan) {
      const stat = lstatOrNull(item.destination);
      if (stat && (stat.isSymbolicLink() || !stat.isFile())) throw new Error('Project destination changed during confirmation: ' + item.destination);
      const currentData = stat ? fs.readFileSync(item.destination) : null;
      if (Boolean(currentData) !== Boolean(item.previousData)
        || (currentData && !currentData.equals(item.previousData))) {
        throw new Error('Project destination changed during confirmation: ' + item.destination);
      }
    }
    installProfile = prepareProfile(os.homedir());
  }

  for (const directory of [...directories].sort((a, b) => a.length - b.length)) {
    if (!lstatOrNull(directory)) fs.mkdirSync(directory);
  }

  const replaced = [];
  const temporaryFiles = new Set();
  const writeAtomicSibling = (destination, data, mode) => {
    const temporary = path.join(path.dirname(destination), '.' + path.basename(destination) + '.core-' + process.pid + '-' + Math.random().toString(16).slice(2) + '.tmp');
    const descriptor = fs.openSync(temporary, 'wx', mode);
    temporaryFiles.add(temporary);
    try {
      fs.writeFileSync(descriptor, data);
      fs.fchmodSync(descriptor, mode);
      fs.closeSync(descriptor);
      fs.renameSync(temporary, destination);
      temporaryFiles.delete(temporary);
    } catch (error) {
      try { fs.closeSync(descriptor); } catch { /* Descriptor may already be closed. */ }
      throw error;
    }
  };
  try {
    installProfile();
    for (const item of plan) {
      if (item.identical) {
        console.log('Reusing identical project file: ' + item.destination);
        continue;
      }
      writeAtomicSibling(item.destination, item.sourceData, item.previousMode);
      replaced.push(item);
    }
  } catch (error) {
    const rollbackErrors = [];
    for (const item of replaced.reverse()) {
      try {
        if (item.previousData) writeAtomicSibling(item.destination, item.previousData, item.previousMode);
        else fs.unlinkSync(item.destination);
      } catch (rollbackError) { rollbackErrors.push(rollbackError); }
    }
    for (const temporary of temporaryFiles) {
      try { fs.unlinkSync(temporary); } catch (cleanupError) { rollbackErrors.push(cleanupError); }
    }
    if (rollbackErrors.length) throw new AggregateError([error, ...rollbackErrors], 'Project install failed and rollback was incomplete.');
    throw error;
  }

  console.log('Installed project Global Working Context, modules, bundled skills and skill-check scripts.');
  console.log('This copy is not auto-loaded unless the selected agent is configured to read it.');
  return 0;
}

function main(args = process.argv.slice(2)) {
  if (args.length === 1 && ['--help', '-h'].includes(args[0])) {
    console.log('Usage: <package-command> [--agent codex|claude-code|copilot-cli|gemini-cli] | --project');
    console.log('No arguments install Global Working Context into Codex user instructions.');
  console.log('--agent installs user instructions with versioned modules and private Core workflow resources.');
    console.log('--project installs GLOBAL_WORKING_CONTEXT.md, contexts/, bundled skills and skill checks into the current project.');
    console.log('If existing regular files differ, lists them and asks before overwriting; unrelated files are preserved.');
    return 0;
  }

  if (args.length === 1 && args[0] === '--project') return installProjectCopy();
  if (args.length === 0) {
    installGlobalContext({ agent: 'codex' });
    return 0;
  }
  if (args.length !== 2 || args[0] !== '--agent') {
    throw new Error('Use --agent <codex|claude-code|copilot-cli|gemini-cli> or --project.');
  }
  installGlobalContext({ agent: args[1] });
  return 0;
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url))) {
  try {
    process.exitCode = main();
  } catch (error) {
    console.error('Error: ' + error.message);
    console.error('Check the destination for partially installed files before retrying.');
    process.exitCode = 1;
  }
}
