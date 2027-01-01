// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';

const invoke = vi.fn();
vi.mock('@tauri-apps/api/core', () => ({ invoke: (...args: unknown[]) => invoke(...args) }));

import { setHideRecentAppsSnapshot } from '@/utils/bridge';

describe('setHideRecentAppsSnapshot', () => {
  afterEach(() => {
    invoke.mockReset();
  });

  it.each([true, false])('forwards %s to the Android native bridge', async (enabled) => {
    invoke.mockResolvedValue(undefined);

    await setHideRecentAppsSnapshot(enabled);

    expect(invoke).toHaveBeenCalledWith('plugin:native-bridge|set_hide_recent_apps_snapshot', {
      payload: { enabled },
    });
  });
});
