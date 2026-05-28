import { rmSync } from 'node:fs';
import { resolve } from 'node:path';

const paths = ['dist', '.angular'];
for (const path of paths) {
  rmSync(resolve(process.cwd(), path), { recursive: true, force: true });
}
