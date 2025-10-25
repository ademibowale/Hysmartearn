// mobile/src/utils/walletConnectProvider.js
// Wallet integration helper for React Native mobile app.
// - WalletConnect is used for connecting mobile wallets (including MetaMask Mobile, Trust Wallet, etc.)
// - MetaMask Mobile connects via WalletConnect protocol; deep linking or universal links are handled by WalletConnect client.
import { ethers } from 'ethers';

export function getEthersProvider(connector) {
  // connector is a WalletConnect connector object (from @walletconnect/react-native-dapp)
  if (!connector) return null;
  // Many WalletConnect RN libs expose sendTransaction or enable/connector.signTransaction.
  // Ethers expects a provider; bridging can be done with Web3Provider wrapper if connector supports request method.
  const provider = new ethers.providers.Web3Provider(connector);
  return provider;
}

// Note: For MetaMask Mobile specifically, users will be prompted to open MetaMask via WalletConnect QR/deep-link.
// No injected MetaMask exists in RN.
// Ensure WalletConnect v2 is configured for production.
