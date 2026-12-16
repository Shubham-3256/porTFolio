import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const Module = require('node:module');
const ts = require('typescript');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const portfolioRoot = path.resolve(__dirname, '..');
const neuralRoot = path.resolve(portfolioRoot, '..', 'neural-engine');
const outRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'vi-portfolio-tests-'));

function walkTsFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkTsFiles(full));
    } else if (entry.name.endsWith('.ts') && !entry.name.endsWith('.d.ts')) {
      results.push(full);
    }
  }
  return results;
}

function transpileTree(rootDir, subDirs, outPrefix) {
  for (const sub of subDirs) {
    for (const absIn of walkTsFiles(path.join(rootDir, sub))) {
      const rel = path.relative(rootDir, absIn);
      const src = fs.readFileSync(absIn, 'utf8');
      const transpiled = ts.transpileModule(src, {
        compilerOptions: {
          module: ts.ModuleKind.CommonJS,
          target: ts.ScriptTarget.ES2022,
          esModuleInterop: true,
          resolveJsonModule: true,
        },
        fileName: absIn,
      });
      const absOut = path.join(outRoot, outPrefix, rel.replace(/\.ts$/, '.js'));
      fs.mkdirSync(path.dirname(absOut), { recursive: true });
      fs.writeFileSync(absOut, transpiled.outputText, 'utf8');
    }
  }
}

transpileTree(portfolioRoot, ['src/lib', 'src/content', 'src/config', 'src/types', 'tests/unit'], 'portfolio');
transpileTree(neuralRoot, ['src/engine', 'src/config'], 'neural-engine');

const origResolveFilename = Module._resolveFilename;
Module._resolveFilename = function (request, parent, isMain, options) {
  if (request.startsWith('@/')) {
    const mapped = path.join(outRoot, 'portfolio/src', request.slice(2));
    return origResolveFilename.call(this, mapped, parent, isMain, options);
  }
  if (request.startsWith('@neural-engine/')) {
    const mapped = path.join(outRoot, 'neural-engine/src', request.slice('@neural-engine/'.length));
    return origResolveFilename.call(this, mapped, parent, isMain, options);
  }
  if (!request.startsWith('.') && !path.isAbsolute(request) && !request.startsWith('node:')) {
    try {
      return origResolveFilename.call(this, request, parent, isMain, {
        ...options,
        paths: [path.join(portfolioRoot, 'node_modules'), ...(options?.paths ?? [])],
      });
    } catch {
      return origResolveFilename.call(this, request, parent, isMain, options);
    }
  }
  return origResolveFilename.call(this, request, parent, isMain, options);
};

async function main() {
  const githubAndContact = require(path.join(outRoot, 'portfolio/tests/unit/github-and-contact.test.js'));
  const backendAndValidation = require(path.join(outRoot, 'portfolio/tests/unit/backend-and-validation.test.js'));
  const experiments = require(path.join(outRoot, 'portfolio/tests/unit/experiments.test.js'));
  const identityAndJourney = require(path.join(outRoot, 'portfolio/tests/unit/identity-and-journey.test.js'));
  const motionConfig = require(path.join(outRoot, 'portfolio/tests/unit/motion-config.test.js'));
  const securityAndCanonical = require(path.join(outRoot, 'portfolio/tests/unit/security-and-canonical.test.js'));

  const results = {
    githubAndContact: await githubAndContact.runPhase05Tests(),
    backendAndValidation: await backendAndValidation.runPhase06Tests(),
    experiments: await experiments.runPhase07_2Tests(),
    identityAndJourney: await identityAndJourney.runPhase07_3Tests(),
    motionConfig: await motionConfig.runPhase07_5Tests(),
    securityAndCanonical: securityAndCanonical.runPhase076Tests(),
  };

  // Run node:test suite for admin-synchronization
  require(path.join(outRoot, 'portfolio/tests/unit/admin-synchronization.test.js'));

  console.log(JSON.stringify(results, null, 2));
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => {
    fs.rmSync(outRoot, { recursive: true, force: true });
  });
