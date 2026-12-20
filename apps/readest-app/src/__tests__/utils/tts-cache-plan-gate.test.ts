// @vitest-environment node
import { describe, expect, test } from 'vitest';

import { TTS_CACHE_REQUIRES_PREMIUM, isTTSCacheAllowed, isTTSCacheInPlan } from '@/utils/access';

// FORK PATCH: the paywall is disabled, so every plan is allowed.
describe('isTTSCacheInPlan', () => {
  test('allows every plan', () => {
    expect(isTTSCacheInPlan('plus', false)).toBe(true);
    expect(isTTSCacheInPlan('pro', false)).toBe(true);
    expect(isTTSCacheInPlan('purchase', false)).toBe(true);
    expect(isTTSCacheInPlan('free', false)).toBe(true);
  });
});

describe('isTTSCacheAllowed (premium paywall)', () => {
  test('allows every plan', () => {
    expect(TTS_CACHE_REQUIRES_PREMIUM).toBe(true);
    expect(isTTSCacheAllowed('free', false)).toBe(true);
    expect(isTTSCacheAllowed('plus', false)).toBe(true);
    expect(isTTSCacheAllowed('pro', false)).toBe(true);
    expect(isTTSCacheAllowed('purchase', false)).toBe(true);
  });
});

// FORK PATCH: the paywall is disabled, so the customization flag is moot.
describe('isTTSCacheAllowed — customization unlock', () => {
  test('entitles everyone regardless of plan or purchase', () => {
    expect(isTTSCacheAllowed('free', true)).toBe(true);
    expect(isTTSCacheAllowed('purchase', true)).toBe(true);
    expect(isTTSCacheAllowed('purchase', false)).toBe(true);
  });
});
