// @vitest-environment node
import { describe, expect, test } from 'vitest';

import {
  NEARBY_PAIRING_REQUIRES_PREMIUM,
  isNearbyPairingAllowed,
  isNearbyPairingInPlan,
} from '@/utils/access';

// FORK PATCH: the paywall is disabled, so every plan is allowed.
describe('isNearbyPairingInPlan', () => {
  test('allows every plan', () => {
    expect(isNearbyPairingInPlan('plus', false)).toBe(true);
    expect(isNearbyPairingInPlan('pro', false)).toBe(true);
    expect(isNearbyPairingInPlan('purchase', false)).toBe(true);
    expect(isNearbyPairingInPlan('free', false)).toBe(true);
  });
});

describe('isNearbyPairingAllowed (premium paywall)', () => {
  test('allows every plan', () => {
    expect(NEARBY_PAIRING_REQUIRES_PREMIUM).toBe(true);
    expect(isNearbyPairingAllowed('free', false)).toBe(true);
    expect(isNearbyPairingAllowed('plus', false)).toBe(true);
    expect(isNearbyPairingAllowed('pro', false)).toBe(true);
    expect(isNearbyPairingAllowed('purchase', false)).toBe(true);
  });

  test('entitles everyone regardless of the customization flag', () => {
    expect(isNearbyPairingAllowed('free', true)).toBe(true);
    expect(isNearbyPairingAllowed('purchase', true)).toBe(true);
  });
});
