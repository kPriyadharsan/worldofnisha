import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { STANDALONE_NODE_TESTS } from './node-tests.manifest.mjs';

const scriptDir = dirname(fileURLToPath(import.meta.url));
const frontendRoot = resolve(scriptDir, '..');

let passed = 0;
let failed = 0;
let missing = 0;
const failures = [];
const startTime = Date.now();

console.log(`Running ${STANDALONE_NODE_TESTS.length} standalone Node.js test scripts...`);
console.log(`Node executable: ${process.execPath}`);
console.log(`Working directory: ${frontendRoot}\n`);

for (const relativePath of STANDALONE_NODE_TESTS) {
  const fullPath = resolve(frontendRoot, relativePath);

  if (!existsSync(fullPath)) {
    missing++;
    failed++;
    failures.push({ relativePath, reason: 'missing file' });
    console.error(`[MISSING] ${relativePath} (file not found)`);
    continue;
  }

  console.log(`--- ${relativePath} ---`);
  const result = spawnSync(process.execPath, [fullPath], {
    cwd: frontendRoot,
    stdio: 'inherit',
  });

  if (result.error) {
    failed++;
    failures.push({ relativePath, reason: `spawn error: ${result.error.message}` });
    console.error(`[FAIL] ${relativePath} (spawn error: ${result.error.message})\n`);
    continue;
  }

  if (result.status === 0) {
    passed++;
    console.log(`[PASS] ${relativePath} (exit 0)\n`);
  } else {
    failed++;
    const statusLabel =
      result.status !== null ? `exit ${result.status}` : `signal ${result.signal ?? 'unknown'}`;
    failures.push({ relativePath, reason: statusLabel });
    console.error(`[FAIL] ${relativePath} (${statusLabel})\n`);
  }
}

const durationMs = Date.now() - startTime;
console.log('========================================');
console.log(`Standalone Node.js Test Summary (${durationMs}ms)`);
console.log(`  Total:   ${STANDALONE_NODE_TESTS.length}`);
console.log(`  Passed:  ${passed}`);
console.log(`  Failed:  ${failed}`);
console.log(`  Missing: ${missing}`);

if (failures.length > 0) {
  console.error('\nFailed / missing scripts:');
  for (const item of failures) {
    console.error(`  - ${item.relativePath} (${item.reason})`);
  }
  console.log('========================================');
  process.exitCode = 1;
} else {
  console.log('========================================');
}
