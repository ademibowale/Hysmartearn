# HySmartEarn — Chainlink Integration (v5)

This build adds a React page `ChainlinkPricePage.jsx` mounted at `/chainlink-price` which fetches `/api/chainlink/price` every 30 seconds and displays the normalized price. It also includes backend decimal normalization and tests.

## How to run
1. Fill backend `.env` with RPC_PROVIDER_URL and PRICE_CONSUMER_ADDRESS.
2. Start backend (`cd backend && npm install && npm start`).
3. Start frontend (`cd frontend && npm install && npm start`).
4. Open `http://localhost:3000/chainlink-price`

## Notes
- The page is minimalist and matches the black & gold theme.
- If your frontend uses a different router structure, you may need to import `routes.js` into your app entry manually.


## Commissions & Payouts (Non-custodial)

New endpoints added:
- POST /api/affiliate/event  -> record affiliate revenue events
- POST /api/tasks/complete -> record user task completion (watch video, review, etc.)
- POST /api/commissions/process -> admin trigger to process payouts (executes transfers from HySmartEarn wallet)

Environment variables required before processing payouts:
- RPC_PROVIDER_URL (Infura/Alchemy)
- HYSMART_PRIVATE_KEY (private key of HySmartEarn external wallet, keep secret)
- HYSMART_WALLET_ADDRESS
- HYSMART_FEE_PERCENT (platform fee percentage, default 10)
- TOKEN_<SYMBOL>_ADDRESS for ERC20 tokens, e.g., TOKEN_USDC_ADDRESS

Data files are stored under backend/data/*.json for simplicity. For production, replace with a proper DB.

## Commission system: MongoDB migration & API key protection

- This version migrates commission storage to **MongoDB** using Mongoose.
- Set `MONGODB_URI` env var (e.g., `mongodb://127.0.0.1:27017/hysmartearn`) before starting the backend.
- Protect the admin payout endpoint by setting `COMMISSIONS_ADMIN_API_KEY` in env. Example:
  `export COMMISSIONS_ADMIN_API_KEY="secret_admin_key_here"`
- Example admin call to process payouts:
  `curl -X POST http://localhost:3000/api/commissions/process -H "x-api-key: secret_admin_key_here"`
- Webhook secret env vars for partners (example): `SECRET_1INCH`, `SECRET_COMPOUND`, etc., used by webhook_verifiers.

## Production & Deployment additions (v3)

### PM2
Use PM2 to run backend in production:
```
npm install -g pm2
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```
This will run `backend/server.js` as defined in `ecosystem.config.js`.

### GitHub Actions CI
A CI workflow is included at `.github/workflows/ci.yml` to run backend tests with a MongoDB service. Push to `main` will run tests automatically.

### JWT Authentication & RBAC
- JWT tokens issued at login expire after **3 days**.
- Admin endpoints should use the `x-api-key` admin key as additional protection; RBAC middleware is available in `backend/middleware/rbac.js` to check roles in the JWT payload.
- Password reset enforces a **24-hour lock** before allowing login with the new password.
- Biometric/device fingerprint register & login endpoints added (`/api/auth/register-bio`, `/api/auth/login-bio`).

Environment variables to set:
- MONGODB_URI - MongoDB connection string
- JWT_SECRET - secret for signing JWTs
- COMMISSIONS_ADMIN_API_KEY - API key for admin endpoints
- HYSMART_PRIVATE_KEY, HYSMART_WALLET_ADDRESS, etc.

## WebAuthn & SendGrid & Refresh Tokens

### WebAuthn (FIDO2) for PWA & mobile
- Server endpoints added under `/api/auth/webauthn/*`:
  - `/api/auth/webauthn/register/options` -> generate registration options (challenge)
  - `/api/auth/webauthn/register/verify` -> verify attestation and save credential
  - `/api/auth/webauthn/login/options` -> generate assertion options
  - `/api/auth/webauthn/login/verify` -> verify assertion and issue tokens
- Environment variables:
  - `WEBAUTHN_RP_NAME` (optional)
  - `WEBAUTHN_RP_ID` (e.g., domain)
  - `WEBAUTHN_ORIGIN` (e.g., https://yourdomain.com)

### SendGrid for password reset emails
- Set `SENDGRID_API_KEY` and `SENDGRID_FROM` environment variables to enable sending reset links via email.
- If not set, reset token link will be printed to server logs.

### Refresh tokens & revocation
- Access tokens expire after 3 days.
- Refresh tokens are stored in MongoDB (`RefreshToken` model) and can be revoked.
- Use `/api/auth/refresh` to exchange a refresh token for a new access token.
- Use `/api/auth/logout` to revoke a refresh token.


## Client WebAuthn & E2E tests

- PWA helper: `frontend/src/webauthnClient.js` exposes `registerWebAuthn(email)` and `loginWebAuthn(email)` which call server endpoints and perform browser WebAuthn flows.
- React Native placeholder wrapper: `frontend/src/native/WebAuthnNative.js` - implement native attestation and call server verify endpoints.
- SendGrid templates: `backend/emails/templates/{en,es}/reset.html` - templates use `{{RESET_LINK}}` placeholder.
- Playwright E2E: `frontend/tests/webauthn.spec.js` and CI job added. Full WebAuthn emulation in CI is non-trivial and may require virtual authenticator support; this job currently checks endpoint availability.


## SmartEarn Affiliate Tasks

- Tasks for partners (1inch, Chainlink, Compound, Yearn, QuestN) are available under `/tasks` in the frontend.
- API endpoints:
  - GET /api/tasks/list -> returns list of partner tasks
  - POST /api/tasks/started -> log when a user starts a task (optional)
  - POST /api/tasks/complete -> record completion and schedule payout (calls commissions_mongo.recordTaskCompletion)

Frontend pages added:
- frontend/src/pages/TasksScreen.jsx
- frontend/src/components/AffiliateTaskList.jsx

Task data is stored at backend/data/affiliateTasks.json. For production, use a DB-driven task management system.


## New: Server-side video verification & partner docs
- Added `/api/video/session` and `/api/video/report` for JWT-based video verification.
- Added docs/partners-integration.md and docs/video_verification.md
- Frontend PWA component: frontend/src/components/VideoTaskPlayer.jsx
- RN WebView handler: frontend/src/native/RNWebViewHandler.js

Set VIDEO_JWT_SECRET, MUX_TOKEN_ID/SECRET if using Mux.
