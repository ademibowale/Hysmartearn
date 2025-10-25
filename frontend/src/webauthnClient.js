// webauthnClient.js - PWA client helpers for WebAuthn flows
// Uses browser WebAuthn APIs to register and authenticate credentials with server endpoints.

async function registerWebAuthn(email) {
  // Request registration options from server
  const res = await fetch('/api/auth/webauthn/register/options', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email })
  });
  const options = await res.json();
  if (!res.ok) throw new Error(options.error || 'Failed to get registration options');

  // Convert options for navigator.credentials.create
  options.user.id = Uint8Array.from(atob(options.user.id), c => c.charCodeAt(0));
  if (options.challenge) options.challenge = Uint8Array.from(atob(options.challenge), c => c.charCodeAt(0));
  if (options.excludeCredentials) {
    options.excludeCredentials = options.excludeCredentials.map(c => ({ id: Uint8Array.from(atob(c.id), ch => ch.charCodeAt(0)), type: c.type }));
  }

  const cred = await navigator.credentials.create({ publicKey: options });
  // Send attestation to server
  const attestation = {
    id: btoa(String.fromCharCode(...new Uint8Array(cred.rawId))),
    rawId: btoa(String.fromCharCode(...new Uint8Array(cred.rawId))),
    response: {
      clientDataJSON: btoa(String.fromCharCode(...new Uint8Array(cred.response.clientDataJSON))),
      attestationObject: btoa(String.fromCharCode(...new Uint8Array(cred.response.attestationObject)))
    },
    type: cred.type
  };
  const verifyRes = await fetch('/api/auth/webauthn/register/verify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, attestation })
  });
  return verifyRes.json();
}

async function loginWebAuthn(email) {
  const res = await fetch('/api/auth/webauthn/login/options', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email })
  });
  const options = await res.json();
  if (!res.ok) throw new Error(options.error || 'Failed to get login options');

  if (options.challenge) options.challenge = Uint8Array.from(atob(options.challenge), c => c.charCodeAt(0));
  if (options.allowCredentials) {
    options.allowCredentials = options.allowCredentials.map(c => ({ id: Uint8Array.from(atob(c.id), ch => ch.charCodeAt(0)), type: c.type }));
  }

  const assertion = await navigator.credentials.get({ publicKey: options });
  const auth = {
    id: btoa(String.fromCharCode(...new Uint8Array(assertion.rawId))),
    rawId: btoa(String.fromCharCode(...new Uint8Array(assertion.rawId))),
    response: {
      clientDataJSON: btoa(String.fromCharCode(...new Uint8Array(assertion.response.clientDataJSON))),
      authenticatorData: btoa(String.fromCharCode(...new Uint8Array(assertion.response.authenticatorData))),
      signature: btoa(String.fromCharCode(...new Uint8Array(assertion.response.signature))),
      userHandle: assertion.response.userHandle ? btoa(String.fromCharCode(...new Uint8Array(assertion.response.userHandle))) : null
    },
    type: assertion.type
  };
  const verifyRes = await fetch('/api/auth/webauthn/login/verify', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, assertion })
  });
  return verifyRes.json();
}

export { registerWebAuthn, loginWebAuthn };
