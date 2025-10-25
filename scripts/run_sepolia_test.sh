
#!/usr/bin/env bash
# Sepolia E2E test helper - run after backend & frontend are started
# Requires: WC_PROJECT_ID, ONEINCH_API_KEY, SEP_RPC (Sepolia RPC URL), FUNDED test wallet.
echo "This is a helper guide - manual steps are required."
echo "1) Start backend and frontend using setup.sh or docker-compose."
echo "2) Ensure WC_PROJECT_ID and SEP_RPC are set in .env."
echo "3) Use mobile wallet to connect via WalletConnect v2 and open Swap screen."
echo "4) Use SwapScreen to request a quote and build swap. Then approve transaction in your wallet."
