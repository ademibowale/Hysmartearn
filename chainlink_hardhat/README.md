# Hardhat + Chainlink deployment (folder: chainlink_hardhat)

Steps to deploy locally / testnet:

1. Install dependencies in the folder:
   cd chainlink_hardhat
   npm install

2. Fill `.env` file (rename from .env.example) with RPC_PROVIDER_URL and PRIVATE_KEY and network details.
   - PRICE_FEED_ADDRESS: Chainlink price feed address for target network
   - VRF_SUBSCRIPTION_ID / VRF_COORDINATOR / VRF_KEY_HASH: get from Chainlink docs for your network
   - LINK_TOKEN_ADDRESS: LINK token address on target network (used when funding contracts)

3. Start a local node for testing (optional):
   npx hardhat node

4. Deploy:
   npx hardhat run --network localhost scripts/deploy_all.js
   or for testnet:
   NETWORK=sepolia npx hardhat run --network sepolia scripts/deploy_all.js (configure sepolia in hardhat.config.js)

5. Fund contract with LINK (if VRF or other services required):
   npx hardhat run --network <network> scripts/fund_link.js --CONTRACT_TO_FUND=<contractAddress>

6. After deploy, `deployments.json` will contain deployed addresses which backend reads automatically if present.
