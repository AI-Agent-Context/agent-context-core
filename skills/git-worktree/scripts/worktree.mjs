import { execFileSync } from 'node:child_process';
import { existsSync, lstatSync, mkdirSync, realpathSync } from 'node:fs';
import path from 'node:path';

const git = (...args) => execFileSync('git', ['--no-optional-locks', ...args], {
  encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe']
}).trimEnd();

try {
  const [action, key, baseline, ...extra] = process.argv.slice(2);
  if (!((action === 'inspect' && !key && process.argv.length === 3) ||
        (action === 'create' && key && baseline && !extra.length))) {
    throw Error('Usage: worktree.mjs inspect | create <session-worker> <full-HEAD-id>');
  }
  if (['GIT_DIR', 'GIT_WORK_TREE', 'GIT_INDEX_FILE', 'GIT_COMMON_DIR'].some(k => process.env[k])) {
    throw Error('Run without Git directory or index overrides.');
  }
  const root = realpathSync(git('rev-parse', '--show-toplevel'));
  const trees = git('worktree', 'list', '--porcelain', '-z').split('\0');
  if (root !== realpathSync('.') || root !== realpathSync(trees[0].slice('worktree '.length))) {
    throw Error('Run at the original working tree root.');
  }
  const head = git('rev-parse', '--verify', 'HEAD');
  const changes = git('status', '--porcelain=v1', '-z', '--untracked-files=all', '--', '.', ':(exclude).worktrees');
  const operations = ['MERGE_HEAD','rebase-apply','rebase-merge','CHERRY_PICK_HEAD','REVERT_HEAD','sequencer','BISECT_START']
    .filter(name => existsSync(git('rev-parse', '--git-path', name)));
  if (action === 'inspect') {
    console.log(JSON.stringify({root, head, operations, changes: changes.split('\0').filter(Boolean), trees: trees.filter(Boolean)}));
  } else {
    if (!/^[A-Za-z0-9][A-Za-z0-9_-]*$/.test(key) || /^(con|prn|aux|nul|com[0-9]|lpt[0-9])$/i.test(key)) throw Error('Unsafe workspace name.');
    if (head !== baseline || changes || operations.length || git('ls-files','--','.worktrees')) {
      throw Error('Baseline mismatch, local changes, tracked .worktrees paths or pending operation. Review before creating.');
    }
    const base = path.join(root, '.worktrees');
    const target = path.join(base, key);
    if (!existsSync(base)) mkdirSync(base);
    const stat = lstatSync(base);
    if (!stat.isDirectory() || stat.isSymbolicLink() || realpathSync(base) !== base ||
        lstatSync(target,{throwIfNoEntry:false}) || trees.includes('worktree ' + target.split(path.sep).join('/'))) {
      throw Error('Unsafe or occupied worktree destination.');
    }
    git('worktree', 'add', '--detach', target, head);
    if (git('-C', target, 'rev-parse', 'HEAD') !== head || git('-C',target,'status','--porcelain')) {
      throw Error('Workspace created but verification failed. Preserve it for inspection.');
    }
    console.log(JSON.stringify({target,head,detached:true}));
  }
} catch (error) {
  console.error(error.status != null ? 'Git operation failed. Inspect repository and worktree state before retrying.' : error.message);
  process.exitCode = 1;
}
