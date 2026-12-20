// @vitest-environment node
import { describe, expect, test } from 'vitest';

import {
  ABS_OFFLINE_REQUIRES_PREMIUM,
  isAbsOfflineAllowed,
  isAbsOfflineInPlan,
} from '@/utils/access';

// FORK PATCH: the paywall is disabled, so every plan is allowed.
describe('isAbsOfflineInPlan', () => {
  test('allows every plan', () => {
    expect(isAbsOfflineInPlan('plus', false)).toBe(true);
    expect(isAbsOfflineInPlan('pro', false)).toBe(true);
    expect(isAbsOfflineInPlan('purchase', false)).toBe(true);
    expect(isAbsOfflineInPlan('free', false)).toBe(true);
  });
});

describe('isAbsOfflineAllowed (premium paywall)', () => {
  test('allows every plan', () => {
    expect(ABS_OFFLINE_REQUIRES_PREMIUM).toBe(true);
    expect(isAbsOfflineAllowed('free', false)).toBe(true);
    expect(isAbsOfflineAllowed('plus', false)).toBe(true);
    expect(isAbsOfflineAllowed('pro', false)).toBe(true);
    expect(isAbsOfflineAllowed('purchase', false)).toBe(true);
  });

  test('entitles everyone regardless of the customization flag', () => {
    expect(isAbsOfflineAllowed('free', true)).toBe(true);
  });
});
