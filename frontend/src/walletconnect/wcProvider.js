
/**
 * WalletConnect v2 provider helper (stub)
 * This file provides initialization examples for Web and React Native (Expo).
 * Replace placeholders and install required packages:
 *   frontend: npm install @walletconnect/sign-client @web3modal/react ethers @web3modal/ethereum
 *
 * For React Native (Expo), consider using @walletconnect/react-native-dapp or deep linking with SignClient.
 *
 * ENV required: WC_PROJECT_ID, SEP_RPC (Sepolia RPC URL)
 */

import SignClient from '@walletconnect/sign-client';
import { EthereumProvider } from '@web3modal/ethereum';
import { Web3Modal } from '@web3modal/react';
import { ethers } from 'ethers';

export const WC_PROJECT_ID = process.env.WC_PROJECT_ID || 'YOUR_WC_PROJECT_ID';
export const SEP_RPC = process.env.SEP_RPC || 'https://sepolia.infura.io/v3/YOUR_INFURA_KEY';

let signClient = null;
let web3Modal = null;
let provider = null;

export async function initWalletConnect() {
  if(signClient) return { signClient, web3Modal, provider };
  signClient = await SignClient.init({ projectId: WC_PROJECT_ID });
  web3Modal = new Web3Modal({ projectId: WC_PROJECT_ID, ethereum: new EthereumProvider({ projectId: WC_PROJECT_ID }) });
  // note: web3Modal handles provider selection on web. For RN you will need a native linking flow.
  return { signClient, web3Modal };
}

export async function connectWebWallet() {
  try{
    const wc = await initWalletConnect();
    const instance = await wc.web3Modal.openModal();
    // After connection, web3Modal provides a provider via EthereumProvider
    provider = new ethers.providers.Web3Provider(wc.web3Modal.ethereumProvider || window.ethereum);
    return provider;
  }catch(e){
    console.warn('connectWebWallet failed', e.message);
    throw e;
  }
}

export async function getSigner() {
  if(!provider) throw new Error('Provider not connected');
  return provider.getSigner();
}

// Utility: send raw tx using signer
export async function sendTransaction(tx) {
  const signer = await getSigner();
  return signer.sendTransaction(tx);
}
