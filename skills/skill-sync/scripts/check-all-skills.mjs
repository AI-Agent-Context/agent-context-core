import { readdir, lstat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkSkill, resolveSkillRoot } from './check-single-skill.mjs';

async function names(root) {
  const actual = await resolveSkillRoot(root);
  if (actual === null) return [];
  let entries;
  try { entries = await readdir(actual); } catch (error) { throw new Error(`Cannot read root ${actual}: ${error.message}`); }
  const result = [];
  for (const name of entries.sort()) {
    const candidate = path.join(actual, name);
    let stat;
    try { stat = await lstat(candidate); } catch (error) { throw new Error(`Cannot inspect ${candidate}: ${error.message}`); }
    if (stat.isSymbolicLink()) throw new Error(`Unsafe symbolic link: ${candidate}`);
    if (stat.isDirectory()) result.push(name);
  }
  return result;
}

export async function checkAllSkills(sharedRoot, agentRoot) {
  const [shared, agent] = await Promise.all([names(sharedRoot), names(agentRoot)]);
  const skills = [...new Set([...shared, ...agent])].sort();
  return { skills: await Promise.all(skills.map((skill) => checkSkill(sharedRoot, agentRoot, skill))) };
}

export async function main() {
  try {
    if (process.argv.length !== 4) throw new Error('Usage: node check-all-skills.mjs <sharedRoot> <agentRoot>');
    console.log(JSON.stringify(await checkAllSkills(process.argv[2], process.argv[3])));
  } catch (error) { console.error(error.message); process.exitCode = 1; }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
