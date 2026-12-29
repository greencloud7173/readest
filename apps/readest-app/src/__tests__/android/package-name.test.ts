import { readFileSync } from 'fs';
import { resolve } from 'path';
import { describe, expect, it } from 'vitest';

const read = (path: string) => readFileSync(resolve(process.cwd(), path), 'utf8');

describe('Android fork package identity', () => {
  const packageName = 'com.greencloud7173.readest';

  it('uses the fork identifier for Android only', () => {
    const config = JSON.parse(read('src-tauri/tauri.android.conf.json')) as {
      identifier: string;
    };
    expect(config.identifier).toBe(packageName);
  });

  it('keeps the generated Gradle project and Kotlin sources aligned', () => {
    const gradle = read('src-tauri/gen/android/app/build.gradle.kts');
    const mainActivity = read(
      'src-tauri/gen/android/app/src/main/java/com/greencloud7173/readest/MainActivity.kt',
    );
    const einkIdentity = read(
      'src-tauri/gen/android/app/src/main/java/com/greencloud7173/readest/EinkIdentity.kt',
    );

    expect(gradle).toContain(`namespace = "${packageName}"`);
    expect(gradle).toContain(`applicationId = "${packageName}"`);
    expect(mainActivity).toContain(`package ${packageName}`);
    expect(einkIdentity).toContain(`package ${packageName}`);
  });
});
