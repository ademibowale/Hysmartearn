// walletconnect_example_pwa.js - web / PWA example using @walletconnect/web3-provider
// Install: @walletconnect/web3-provider, web3 or ethers
import WalletConnectProvider from "@walletconnect/web3-provider";
import { ethers } from "ethers";

export async function connectWalletProvider() {
  const provider = new WalletConnectProvider({
    infuraId: process.env.INFURA_API_KEY || "" // optional
  });

  // Enable session (triggers QR Code modal)
  await provider.enable();

  const web3provider = new ethers.providers.Web3Provider(provider);
  const signer = web3provider.getSigner();
  const address = await signer.getAddress();
  return { provider, web3provider, signer, address };
}

export async function requestRandomness(signer, vrfConsumerAddress) {
  const abi = ['function requestRandomWords() external returns (uint256)'];
  const contract = new ethers.Contract(vrfConsumerAddress, abi, signer);
  const tx = await contract.requestRandomWords();
  const receipt = await tx.wait();
  return receipt;
}
