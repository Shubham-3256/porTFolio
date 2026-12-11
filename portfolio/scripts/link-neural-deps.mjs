import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const portfolioDir = path.resolve(__dirname, '..');
const portfolioNodeModules = path.join(portfolioDir, 'node_modules');
const neuralEngineDir = path.resolve(portfolioDir, '..', 'neural-engine');
const neuralNodeModules = path.join(neuralEngineDir, 'node_modules');

try {
  if (
    fs.existsSync(portfolioNodeModules) &&
    fs.existsSync(neuralEngineDir) &&
    !fs.existsSync(neuralNodeModules)
  ) {
    fs.symlinkSync(
      portfolioNodeModules,
      neuralNodeModules,
      process.platform === 'win32' ? 'junction' : 'dir',
    );
    console.log('[prebuild] Linked ../neural-engine/node_modules -> portfolio/node_modules');
  }
} catch (err) {
  console.warn('[prebuild] Skipped linking neural-engine node_modules:', err?.message ?? err);
}
