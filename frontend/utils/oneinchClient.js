// frontend/utils/oneinchClient.js - practical client flow using ethers and WalletConnect (non-custodial)
import axios from 'axios';
import { ethers } from 'ethers';

const API_BASE = process.env.REACT_APP_API_BASE || 'http://localhost:4000/api';

export async function getQuote(fromToken, toToken, amount) {
  const res = await axios.get(`${API_BASE}/1inch/quote`, {
    params: { fromTokenAddress: fromToken, toTokenAddress: toToken, amount }
  });
  return res.data;
}

// Helper to build approve tx data for ERC20 token if needed
export async function buildApproveTx(tokenAddress, ownerAddress, spender, amount) {
  const res = await axios.get(`${API_BASE}/erc20/approve-data`, {
    params: { tokenAddress, owner: ownerAddress, spender, amount }
  });
  return res.data; // { to, data, value }
}

// get swap tx data from server, then send signed tx from user's wallet (non-custodial)
export async function buildSwapTx(provider, fromToken, toToken, amount, userAddress, slippage=1) {
  const res = await axios.get(`${API_BASE}/1inch/swap-data`, {
    params: { fromTokenAddress: fromToken, toTokenAddress: toToken, amount, fromAddress: userAddress, slippage }
  });
  const tx = res.data.tx || res.data; // some 1inch responses differ
  const signer = provider.getSigner();
  const txResponse = await signer.sendTransaction({
    to: tx.to,
    data: tx.data,
    value: ethers.BigNumber.from(tx.value || '0')
  });
  return txResponse;
}

// Full flow: approve if needed, then swap
export async function approveAndSwap(provider, tokenAddress, spender, amount, userAddress, fromToken, toToken, slippage=1) {
  // If fromToken is native (0xeee...), no approve required
  if(tokenAddress && tokenAddress.toLowerCase() !== '0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee') {
    const approveData = await buildApproveTx(tokenAddress, userAddress, spender, amount);
    const signer = provider.getSigner();
    const approveTx = await signer.sendTransaction({ to: approveData.to, data: approveData.data, value: approveData.value || '0' });
    await approveTx.wait();
  }
  // now build swap tx and send
  const swapResp = await buildSwapTx(provider, fromToken, toToken, amount, userAddress, slippage);
  return swapResp;
}

export default { getQuote, buildSwapTx, buildApproveTx, approveAndSwap };
