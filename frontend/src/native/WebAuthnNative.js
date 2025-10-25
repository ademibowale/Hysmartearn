// WebAuthnNative.js - React Native wrapper placeholder for WebAuthn flows.
// Note: Mobile WebAuthn requires platform support (Android/iOS) and may use libraries like react-native-webauthn or pass-through to system browser.
// This file provides helper methods that call server endpoints and expect the app to implement the platform-specific attestation/auth flow.

async function startRegistration(email, attestationPayload) {
  // For mobile, attestationPayload should be produced by a native module integrating FIDO2 API.
  // Here we simply forward the payload to server for verification.
  const res = await fetch('/api/auth/webauthn/register/verify', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, attestation: attestationPayload })
  });
  return res.json();
}

async function startLogin(email, assertionPayload) {
  const res = await fetch('/api/auth/webauthn/login/verify', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, assertion: assertionPayload })
  });
  return res.json();
}

export { startRegistration, startLogin };
