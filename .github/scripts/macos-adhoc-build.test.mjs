// Run with: node --test .github/scripts/macos-adhoc-build.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const workflows = ['nightly.yml', 'release.yml'];

for (const workflow of workflows) {
  test(`${workflow} builds a launchable macOS ad-hoc bundle`, () => {
    const source = readFileSync(new URL(`../workflows/${workflow}`, import.meta.url), 'utf8');

    assert.match(source, /APPLE_SIGNING_IDENTITY: '-'/);
    assert.doesNotMatch(
      source,
      /--config src-tauri\/tauri\.macos-nonestore\.conf\.json/,
      'Developer ID provisioning/entitlements cannot be layered onto an ad-hoc signature',
    );
    assert.match(
      source,
      /verify-macos-adhoc-app\.sh/,
      'the remote build must verify the ad-hoc signature before shipping it',
    );
  });
}
