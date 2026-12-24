#!/usr/bin/env node
import { execFileSync } from 'node:child_process';

function git(args) {
  try { return execFileSync('git', ['--no-optional-locks', ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 8 * 1024 * 1024 }).trimEnd(); }
  catch { throw new Error(`git ${args[0]} failed. Check local refs and repository state.`); }
}
function parseArgs(args) {
  const opts = { base: null, remote: null };
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--base' || args[i] === '--remote') {
      const key = args[i++].slice(2);
      if (!args[i] || args[i].startsWith('-')) throw new Error(`Expected a value after --${key}`);
      opts[key] = args[i];
    } else throw new Error(`Unknown argument: ${args[i]}`);
  }
  return opts;
}
try {
  const options = parseArgs(process.argv.slice(2));
  const root = git(['rev-parse', '--show-toplevel']);
  const branch = git(['branch', '--show-current']) || '(detached HEAD)';
  const status = git(['status', '--porcelain=v1', '-z', '--untracked-files=all']);
  const paths = [];
  const records = status.split('\0');
  for (let i = 0; i < records.length; i++) {
    const record = records[i];
    if (!record) continue;
    const xy = record.slice(0, 2), name = record.slice(3);
    paths.push({ index: xy[0], worktree: xy[1], path: name });
    if ((xy.includes('R') || xy.includes('C')) && records[i + 1]) i++;
  }
  const remotes = git(['remote']).split('\n').filter(Boolean);
  if (options.remote && !remotes.includes(options.remote)) throw Error('Unknown remote name.');
  let upstream = null;
  try { upstream = git(['rev-parse','--symbolic-full-name','@{upstream}']); } catch {}
  const base = options.base || upstream;
  if (options.remote && !options.base && !upstream?.startsWith('refs/remotes/' + options.remote + '/')) {
    throw Error('Specify --base with a verified local ref for this remote.');
  }
  let outgoingCommits = null;
  if (base) {
    const oid = git(['rev-parse','--verify','--end-of-options',base + '^{commit}']);
    outgoingCommits = git(['rev-list',oid+'..HEAD','--']).split('\n').filter(Boolean);
  }
  console.log(JSON.stringify({root, branch, upstream, remotes, selectedRemote: options.remote,
    base, paths, outgoingCommits, note: 'Local metadata only. Null outgoingCommits means no comparison base. Verify live refs and review content separately.'}, null, 2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
