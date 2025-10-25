// frontend/utils/walletProvider.js
// Provides a unified ethers provider for web (MetaMask or WalletConnect) and helpers to connect wallets.
// For web: MetaMask (window.ethereum) preferred; falls back to WalletConnect provider if provided.
import { ethers } from 'ethers';
// Note: to support WalletConnect on web you can use @walletconnect/web3-provider or web3modal.
// This file uses a minimal approach and expects a provider object to be passed when using WalletConnect.

export function getEthersProviderFromWindow() {
  if (typeof window !== 'undefined' && window.ethereum) {
    const provider = new ethers.providers.Web3Provider(window.ethereum);
    return provider;
  }
  return null;
}

// Wrap an external provider (e.g., WalletConnect provider) into ethers provider
export function getEthersProviderFromExternal(provider) {
  if (!provider) return null;
  return new ethers.providers.Web3Provider(provider);
}

// Request accounts from MetaMask (web)
export async function requestMetaMaskAccounts() {
  if (!window.ethereum) throw new Error('MetaMask not available in browser');
  const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
  return accounts;
}

// Utility: detect injected wallet (MetaMask)
export function isMetaMaskAvailable() {
  return typeof window !== 'undefined' && !!window.ethereum && !!window.ethereum.isMetaMask;
}
