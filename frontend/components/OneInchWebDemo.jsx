// frontend/components/OneInchWebDemo.jsx
import React, { useState } from 'react';
import oneinchClient from '../utils/oneinchClient';
import { getEthersProviderFromWindow, requestMetaMaskAccounts, getEthersProviderFromExternal } from '../utils/walletProvider';

export default function OneInchWebDemo() {
  const [status, setStatus] = useState('idle');

  async function onMetaMaskSwap() {
    try {
      setStatus('connecting');
      const accounts = await requestMetaMaskAccounts();
      const provider = getEthersProviderFromWindow();
      const userAddress = accounts[0];
      // Example swap: ETH -> DAI, amount small for testing
      const fromToken = '0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee';
      const toToken = '0x6b175474e89094c44da98b954eedeac495271d0f';
      const amount = '10000000000000000'; // 0.01 ETH
      setStatus('quoting');
      const quote = await oneinchClient.getQuote(fromToken, toToken, amount);
      console.log('quote', quote);
      setStatus('swapping');
      const tx = await oneinchClient.approveAndSwap(provider, fromToken, process.env.REACT_APP_ONEINCH_ROUTER_ADDRESS, amount, userAddress, fromToken, toToken, 1);
      alert('Swap tx: ' + (tx.hash || JSON.stringify(tx)));
      setStatus('done');
    } catch (e) {
      alert('Error: ' + e.message);
      setStatus('error');
    }
  }

  return (
    <div style={{padding:12}}>
      <h3>OneInch Web Demo (MetaMask)</h3>
      <button onClick={onMetaMaskSwap}>Connect MetaMask & Swap (Demo)</button>
      <div>Status: {status}</div>
    </div>
  );
}
