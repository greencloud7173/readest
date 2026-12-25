#!/usr/bin/env bash

set -euo pipefail

app="${1:-target/universal-apple-darwin/release/bundle/macos/Readest.app}"

fail() {
  echo "::error::$*" >&2
  exit 1
}

[[ -d "$app" ]] || fail "macOS app bundle not found: $app"

codesign --verify --deep --strict --verbose=2 "$app"

signature=$(codesign -dv --verbose=4 "$app" 2>&1)
if ! grep -qx 'Signature=adhoc' <<< "$signature"; then
  fail "macOS bundle is not ad-hoc signed: $app"
fi

profile=$(find "$app" -name embedded.provisionprofile -print -quit)
if [[ -n "$profile" ]]; then
  fail "ad-hoc bundle embeds a Developer ID provisioning profile: $profile"
fi

entitlements=$(codesign -d --entitlements :- "$app" 2>/dev/null || true)
if grep -Eq 'com\.apple\.(developer\.|security\.application-groups)' <<< "$entitlements"; then
  fail "ad-hoc bundle contains restricted entitlements that prevent launch"
fi

if ! spctl --assess --type execute "$app" >/dev/null 2>&1; then
  echo "Gatekeeper will require Privacy & Security > Open Anyway for this ad-hoc build."
fi

echo "Verified launchable macOS ad-hoc bundle: $app"
