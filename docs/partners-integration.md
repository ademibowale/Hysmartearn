# Partner Integration Guide (HySmartEarn)

This document explains how partners (1inch, Chainlink, Compound, Yearn, QuestN) can integrate with HySmartEarn to report task completions and enable automatic payouts.

## Webhook endpoint
- URL: `https://<YOUR_BACKEND>/webhook/partner_completion`
- Method: POST
- Content-Type: application/json
- Authentication: HMAC-SHA256 signature in header `x-signature`

### Sample payload (1inch)
```json
{
  "partner": "1inch",
  "sessionId": "ts_12345",
  "userWallet": "0xabc...",
  "taskId": "1inch_swap",
  "reward": "0.5",
  "currency": "USDC",
  "proof": { "txHash": "0x..." }
}
```

### Signature
Compute HMAC-SHA256 over the stringified JSON payload using the shared secret provided by HySmartEarn (`SECRET_1INCH`). Put the hex digest in `x-signature` header. Example verification is implemented in `backend/utils/webhook_verifiers.js`.

Repeat similar formats for other partners (Chainlink, Compound, Yearn, QuestN). Ensure `partner` field matches the expected name in HySmartEarn.

## Recommended flow
1. Partner creates a task link containing `hse_task_session` query parameter for the user.
2. After user completes the task, partner issues server-to-server webhook to HySmartEarn with `sessionId` and `proof`.
3. HySmartEarn verifies signature and marks task completed, scheduling payout.

