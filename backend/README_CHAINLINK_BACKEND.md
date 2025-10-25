Backend updates added by assistant:
- Rate limiters: backend/rate_limiters.js (per-route limiters using express-rate-limit)
- Chainlink price endpoint: GET /api/chainlink/price (returns normalized price with decimals and timestamp)
- Health-check endpoint: GET /api/health
- Affiliate stubs: backend/affiliate_stubs.js mounted at /api/affiliate/*
- RN WalletConnect component added to frontend/components/WalletConnectFlow.js (black & gold theme)

Important: Install dependencies in backend:
  cd backend
  npm install

Required .env variables (backend):
  RPC_PROVIDER_URL - RPC URL (Alchemy/Infura)
  PRICE_CONSUMER_ADDRESS - deployed PriceConsumer contract address
  CHAINLINK_FEED_DECIMALS - optional (default 8)
  CHAINLINK_FEED_SYMBOL - optional (default ETH/USD)

Additional updates (v4):
- Price feed mappings: backend/utils/price_utils.js (includes decimals for common feeds like USDC with 6 decimals)
- Unit tests: backend/test/price_utils.test.js (mocha + chai). Run `npm test` in backend to run tests.
- PWA price page: frontend/chainlink_price.html — simple black & gold UI that fetches /api/chainlink/price and auto-refreshes every 30s.
