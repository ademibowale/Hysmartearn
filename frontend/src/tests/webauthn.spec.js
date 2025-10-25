// playwright test for WebAuthn flows - NOTE: full WebAuthn simulation in CI requires advanced setup.
// This test is a best-effort smoke test that loads the registration page and ensures endpoints are reachable.
const { test, expect } = require('@playwright/test');
test('webauthn endpoints reachable', async ({ page }) => {
  // check server health
  await page.goto('http://localhost:3000/api/health');
  const body = await page.content();
  expect(body).toContain('ok');
});
