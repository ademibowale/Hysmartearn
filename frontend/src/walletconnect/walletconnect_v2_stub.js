
/**
 * WalletConnect v2 stub for Expo & web (using @walletconnect/sign-client)
 * Replace PROJECT_ID placeholder with your WalletConnect projectId.
 * This file contains example initialization and connect logic for React Native (Expo) and web.
 */

// NOTE: install the following in your frontend project:
// npm install @walletconnect/sign-client @web3modal/react @web3modal/ethereum ethers

export const WC_PROJECT_ID = process.env.WC_PROJECT_ID || 'YOUR_WALLETCONNECT_PROJECT_ID';

// Example init function (web)
export async function initSignClient() {
  if(!globalThis.window) return null;
  const SignClient = (await import('@walletconnect/sign-client')).default;
  const client = await SignClient.init({ projectId: WC_PROJECT_ID });
  return client;
}

// Example connect function (mobile/web) - returns an ethers provider compatible object
export async function connectWallet() {
  // Implementation depends on web3modal or native WalletConnect flows.
  // This stub shows where to wire SignClient and create an ethers provider from WalletConnect
  throw new Error('Connect flow not implemented. Use this stub to integrate SignClient + Web3Modal or native linking.');
}
