#!/usr/bin/env bash
# Usage: ./embed_keys.sh <WC_PROJECT_ID> <SEP_RPC>
if [ "$#" -ne 2 ]; then
  echo "Usage: $0 <WC_PROJECT_ID> <SEP_RPC_URL>"
  exit 1
fi
WC_PROJECT_ID=$1
SEP_RPC=$2
# update .env
if [ -f .env ]; then
  sed -i.bak -E "s|^WC_PROJECT_ID=.*$|WC_PROJECT_ID=${WC_PROJECT_ID}|" .env || true
  sed -i.bak -E "s|^SEP_RPC=.*$|SEP_RPC=${SEP_RPC}|" .env || true
else
  echo "WC_PROJECT_ID=${WC_PROJECT_ID}" >> .env
  echo "SEP_RPC=${SEP_RPC}" >> .env
fi
# update frontend wcProvider.js
WC_FILE="frontend/src/walletconnect/wcProvider.js"
if [ -f "$WC_FILE" ]; then
  sed -i.bak -E "s|export const WC_PROJECT_ID = .*;|export const WC_PROJECT_ID = '${WC_PROJECT_ID}';|" $WC_FILE || true
  sed -i.bak -E "s|export const SEP_RPC = .*;|export const SEP_RPC = '${SEP_RPC}';|" $WC_FILE || true
  echo "Updated $WC_FILE"
fi
echo "Done."
