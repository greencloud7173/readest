// @vitest-environment node
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { describe, expect, it } from 'vitest';

const read = (path: string) => readFileSync(resolve(process.cwd(), path), 'utf8');

const toKebabCase = (command: string) =>
  command
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replaceAll('_', '-')
    .toLowerCase();

describe('native-bridge JS permissions', () => {
  it('registers and grants every command called from the bridge', () => {
    const bridge = read('src/utils/bridge.ts');
    const build = read('src-tauri/plugins/tauri-plugin-native-bridge/build.rs');
    const pluginPermissions = read(
      'src-tauri/plugins/tauri-plugin-native-bridge/permissions/default.toml',
    );
    const appCapabilities = read('src-tauri/capabilities/default.json');

    const called = new Set(
      Array.from(bridge.matchAll(/plugin:native-bridge\|([A-Za-z0-9_]+)/g), (match) => match[1]!),
    );
    const registered = new Set(Array.from(build.matchAll(/"([a-z0-9_]+)"/g), (match) => match[1]!));
    const granted = new Set(
      Array.from(
        (pluginPermissions + appCapabilities).matchAll(/"allow-([^"]+)"/g),
        (match) => match[1]!,
      ),
    );

    expect(Array.from(called).filter((command) => !registered.has(command))).toEqual([]);
    expect(Array.from(called).filter((command) => !granted.has(toKebabCase(command)))).toEqual([]);
  });
});
