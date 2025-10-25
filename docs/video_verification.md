# Video Verification Guide (HySmartEarn)

HySmartEarn supports server-side verified video watch proofs via signed JWT sessions or third-party providers like Mux.

## Server-signed JWT flow (recommended)
1. Client requests a video session:
   - POST `/api/video/session` with `{ taskId, partner, userAddress }`
   - Server returns `{ sessionId, token }` where `token` is a JWT signed with `VIDEO_JWT_SECRET`
2. Client plays video in secure player and periodically POSTs progress to `/api/video/report`:
   - Headers: `Authorization: Bearer <token>`
   - Body: `{ progress: 0-100 }`
3. Server verifies JWT and updates TaskSession. When progress >= 90, task is marked completed and commission recorded.

## Mux integration (stronger audit trail)
- Use Mux to host and track video playback events (more tamper-proof)
- Server verifies Mux webhook events and maps them to TaskSession to confirm completion
- Set `MUX_TOKEN_ID` and `MUX_TOKEN_SECRET` in env and implement Mux API calls in `/api/video/mux/create` and webhook handlers.

