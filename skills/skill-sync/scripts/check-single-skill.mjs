import { createHash } from 'node:crypto';
import { lstat, readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const fail = (message) => { throw new Error(message); };
const safeName = (name) => typeof name === 'string' && name.length > 0 && name !== '.' && name !== '..' && !/[\\/:*?"<>|\0]/u.test(name) && !/[. ]$/u.test(name);

export async function resolveSkillRoot(root) {
  const absolute = path.resolve(root);
  const relative = path.relative(process.cwd(), absolute);
  if (relative === '..' || relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative)) {
    fail(`Skill root escapes the current working directory: ${root}`);
  }
  const parts = relative ? relative.split(path.sep) : [];
  let current = process.cwd();
  for (const part of parts) {
    current = path.join(current, part);
    let stat;
    try { stat = await lstat(current); } catch (error) {
      if (error.code === 'ENOENT') return null;
      fail(`Cannot inspect root path ${current}: ${error.message}`);
    }
    if (stat.isSymbolicLink()) fail(`Unsafe symbolic link in root path: ${current}`);
    if (!stat.isDirectory()) fail(`Root path component is not a directory: ${current}`);
  }
  return absolute;
}

async function scan(root, skill) {
  const resolvedRoot = await resolveSkillRoot(root);
  if (resolvedRoot === null) return null;
  const skillPath = path.join(resolvedRoot, skill);
  let stat;
  try { stat = await lstat(skillPath); } catch (error) {
    if (error.code === 'ENOENT') return null;
    fail(`Cannot inspect ${skillPath}: ${error.message}`);
  }
  if (stat.isSymbolicLink()) fail(`Unsafe symbolic link: ${skillPath}`);
  if (!stat.isDirectory()) fail(`Skill path is not a directory: ${skillPath}`);
  const entries = new Map();
  async function walk(dir, rel = '') {
    let names;
    try { names = await readdir(dir); } catch (error) { fail(`Cannot read directory ${dir}: ${error.message}`); }
    names.sort();
    for (const name of names) {
      const full = path.join(dir, name), relative = rel ? `${rel}/${name}` : name;
      let item;
      try { item = await lstat(full); } catch (error) { fail(`Cannot inspect ${full}: ${error.message}`); }
      if (item.isSymbolicLink()) fail(`Unsafe symbolic link: ${full}`);
      if (item.isDirectory()) {
        entries.set(relative, 'directory');
        await walk(full, relative);
      } else if (item.isFile()) {
        let data;
        try { data = await readFile(full); } catch (error) { fail(`Cannot read file ${full}: ${error.message}`); }
        entries.set(relative, createHash('sha256').update(data).digest('hex'));
      } else fail(`Unsupported non-regular entry: ${full}`);
    }
  }
  await walk(skillPath);
  return entries;
}

export async function checkSkill(sharedRoot, agentRoot, skill) {
  if (!safeName(skill)) fail(`Invalid skill name: ${String(skill)}`);
  const [shared, agent] = await Promise.all([scan(sharedRoot, skill), scan(agentRoot, skill)]);
  const sharedOnly = [], agentOnly = [], modified = [], identical = [];
  const keys = [...new Set([...(shared?.keys() ?? []), ...(agent?.keys() ?? [])])].sort();
  for (const key of keys) {
    if (!agent?.has(key)) sharedOnly.push(key);
    else if (!shared?.has(key)) agentOnly.push(key);
    else if (shared.get(key) !== agent.get(key)) modified.push(key);
    else if (shared.get(key) !== 'directory') identical.push(key);
  }
  const stable = (entries) => [...entries].sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0);
  const sharedHash = shared === null ? null : createHash('sha256').update(JSON.stringify(stable(shared))).digest('hex');
  const agentHash = agent === null ? null : createHash('sha256').update(JSON.stringify(stable(agent))).digest('hex');
  let status;
  if (shared === null && agent === null) status = 'missing';
  else if (agent === null) status = 'sharedOnly';
  else if (shared === null) status = 'agentOnly';
  else if (sharedOnly.length || agentOnly.length || modified.length) status = 'different';
  else status = 'identical';
  return { skill, status, sharedOnly, agentOnly, modified, identical, sharedHash, agentHash };
}

export async function main() {
  try {
    if (process.argv.length !== 5) fail('Usage: node check-single-skill.mjs <sharedRoot> <agentRoot> <skillName>');
    console.log(JSON.stringify(await checkSkill(process.argv[2], process.argv[3], process.argv[4])));
  } catch (error) { console.error(error.message); process.exitCode = 1; }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
