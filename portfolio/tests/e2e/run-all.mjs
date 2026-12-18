import { execFileSync } from 'node:child_process';

const SUITES = [
  'tests/e2e/smoke.mjs',
  'tests/e2e/public-regression.mjs',
  'tests/e2e/admin-security.mjs',
  'tests/e2e/accessibility-responsive.mjs',
];

for (const script of SUITES) {
  execFileSync(process.execPath, [script], { stdio: 'inherit' });
}
