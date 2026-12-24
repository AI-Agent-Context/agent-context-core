import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { main } from '../skills/skill-sync/scripts/check-all-skills.mjs';
export * from '../skills/skill-sync/scripts/check-all-skills.mjs';

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
