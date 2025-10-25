// chainlinkClient.js - React Native examples (read-only + send example)
// NOTE: Install 'ethers' and 'react-native-get-random-values' if needed.
import { ethers } from 'ethers';

// Read-only example using provider (Alchemy/Infura)
export async function readLatestPrice(rpcUrl, priceConsumerAddress) {
  if (!rpcUrl) throw new Error('rpcUrl required');
  if (!priceConsumerAddress) throw new Error('priceConsumerAddress required');
  const provider = new ethers.providers.JsonRpcProvider(rpcUrl);
  const abi = [ 'function getLatestPrice() public view returns (int256)' ];
  const contract = new ethers.Contract(priceConsumerAddress, abi, provider);
  const price = await contract.getLatestPrice();
  return price.toString();
}

// Send transaction example (requires signer). In mobile apps prefer WalletConnect / MetaMask Mobile.
// This example uses a raw private key (NOT recommended for production mobile apps).
export async function sendRequestRandomness(rpcUrl, privateKey, vrfConsumerAddress) {
  if (!rpcUrl || !privateKey || !vrfConsumerAddress) throw new Error('missing params');
  const provider = new ethers.providers.JsonRpcProvider(rpcUrl);
  const wallet = new ethers.Wallet(privateKey, provider);
  const abi = [ 'function requestRandomWords() external returns (uint256)' ];
  const contract = new ethers.Contract(vrfConsumerAddress, abi, wallet);
  const tx = await contract.requestRandomWords();
  const receipt = await tx.wait();
  return receipt;
}

// WalletConnect integration note: use WalletConnect provider to obtain a signer in RN and pass to ethers.
