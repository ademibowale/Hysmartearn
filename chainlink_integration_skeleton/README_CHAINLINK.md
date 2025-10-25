# Chainlink Integration Skeleton

Included in `chainlink_integration_skeleton/`:
- `PriceConsumer.sol` — example Solidity contract that reads a Chainlink Price Feed.
- `deploy_price_consumer.js` — example Hardhat-style deploy script (requires Hardhat and ethers.js).

**How to use**
1. Install dependencies (in your contracts directory):
   - `npm init -y`
   - `npm install --save-dev hardhat @nomiclabs/hardhat-ethers ethers @chainlink/contracts`
2. Copy `PriceConsumer.sol` into your `contracts/` folder.
3. Update `deploy_price_consumer.js` with a real price feed address for your target network.
4. Run Hardhat deploy:
   - `npx hardhat run --network <network> scripts/deploy_price_consumer.js`

**Notes**
- This is a skeleton to get you started. Production-ready Chainlink tasks (e.g., VRF, Keepers/Automation, AnyAPI) require additional configuration, oracles, and funding with LINK on the target network.
- I added this skeleton so you have a concrete starting point. If you want, I can continue and wire this into the frontend/backend (e.g., call contract from React Native or backend) — tell me which parts you want wired (mobile frontend, backend server, or both).
