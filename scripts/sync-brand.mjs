// Refresh icons from ../Brand-Assets. Skipped on hosting, where that folder
// does not exist and the committed icons in public/ are used.
import { existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('../../Brand-Assets/sync.py', import.meta.url));
if (existsSync(script)) {
  const result = spawnSync('python', [script], { stdio: 'inherit' });
  if (result.status !== 0) console.warn('Logo sync failed; keeping the current icons.');
}
