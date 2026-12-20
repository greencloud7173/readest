// @vitest-environment node
import { describe, it, expect, vi, afterEach } from 'vitest';
import { jwtDecode } from 'jwt-decode';
import {
  getCustomizationPurchased,
  isAnkiAllowed,
  isCustomizationAllowed,
  isCustomTranslatorAllowed,
  isSelfHosted,
} from '@/utils/access';

vi.mock('jwt-decode', () => ({ jwtDecode: vi.fn() }));

const mockToken = (claims: Record<string, unknown>) => {
  (jwtDecode as unknown as ReturnType<typeof vi.fn>).mockReturnValue(claims);
  return 'token';
};

// FORK PATCH: the unlock is forced on for every account, so the claim value
// no longer matters.
describe('getCustomizationPurchased', () => {
  it('is always true regardless of the token claim', () => {
    expect(getCustomizationPurchased(mockToken({ customization_purchased: true }))).toBe(true);
    expect(getCustomizationPurchased(mockToken({ plan: 'free' }))).toBe(true);
  });
});

// FORK PATCH: the paywall is disabled — every plan is entitled so all
// customization features (cloud sync/WebDAV, TTS cache, …) are unlocked.
describe('isCustomizationAllowed', () => {
  it('allows every plan, with or without a purchase', () => {
    expect(isCustomizationAllowed('free', false)).toBe(true);
    expect(isCustomizationAllowed('free', true)).toBe(true);
    expect(isCustomizationAllowed('plus', false)).toBe(true);
    expect(isCustomizationAllowed('pro', false)).toBe(true);
    expect(isCustomizationAllowed('purchase', false)).toBe(true);
  });
});

// A self-hosted deployment has no store to buy from, and the operator already
// runs the infrastructure the paywall funds, so everything is unlocked.
describe('self-hosted deployments', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('is off by default', () => {
    expect(isSelfHosted()).toBe(false);
  });

  it('unlocks premium for a signed-in free user with no purchase', () => {
    vi.stubEnv('SELF_HOSTED', 'true');
    expect(isCustomizationAllowed('free', false)).toBe(true);
  });

  it('unlocks premium with no login at all, where the plan reads free', () => {
    vi.stubEnv('NEXT_PUBLIC_SELF_HOSTED', 'true');
    expect(isCustomizationAllowed('free', false)).toBe(true);
  });

  // `??` stops at an empty string, so a blank SELF_HOSTED would mask the
  // public variable and silently re-lock a self-hosted deployment.
  it('falls through an explicitly empty SELF_HOSTED', () => {
    vi.stubEnv('SELF_HOSTED', '');
    vi.stubEnv('NEXT_PUBLIC_SELF_HOSTED', 'true');
    expect(isSelfHosted()).toBe(true);
  });
});

// Custom translators (the user's own LLM endpoint or DeepL key) are premium.
// The reader decides from the session token alone, so a signed-out reader is
// locked unless the deployment is self-hosted.
describe('isCustomTranslatorAllowed', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('allows a subscriber', () => {
    expect(isCustomTranslatorAllowed(mockToken({ plan: 'plus' }))).toBe(true);
  });

  it('allows a free user who bought Full Customization', () => {
    expect(isCustomTranslatorAllowed(mockToken({ customization_purchased: true }))).toBe(true);
  });

  // FORK PATCH: every signed-in account has the customization unlock.
  it('allows a free user and a storage-only buyer', () => {
    expect(isCustomTranslatorAllowed(mockToken({ plan: 'free' }))).toBe(true);
    expect(
      isCustomTranslatorAllowed(mockToken({ plan: 'free', storage_purchased_bytes: 1e9 })),
    ).toBe(true);
  });

  it('denies a signed-out reader', () => {
    expect(isCustomTranslatorAllowed(null)).toBe(false);
  });

  it('allows a signed-out reader on a self-hosted deployment', () => {
    vi.stubEnv('NEXT_PUBLIC_SELF_HOSTED', 'true');
    expect(isCustomTranslatorAllowed(null)).toBe(true);
  });
});

describe('isAnkiAllowed', () => {
  // FORK PATCH: the Anki gate funnels through the always-on customization gate.
  it('allows every plan', () => {
    expect(isAnkiAllowed('free', false)).toBe(true);
    expect(isAnkiAllowed('plus', false)).toBe(true);
    expect(isAnkiAllowed('pro', false)).toBe(true);
    expect(isAnkiAllowed('free', true)).toBe(true);
    expect(isAnkiAllowed('purchase', false)).toBe(true);
  });
});
