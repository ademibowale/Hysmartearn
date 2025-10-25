import React from 'react';
import { View, Button, Alert } from 'react-native';
import { useWalletConnect } from '@walletconnect/react-native-dapp';
import { getEthersProvider } from '../utils/walletConnectProvider';
import oneinchClient from '../../frontend/utils/oneinchClient';

export default function OneInchDemo() {
  const connector = useWalletConnect();

  async function onSwapDemo() {
    try {
      if(!connector.connected) {
        await connector.connect();
      }
      const provider = getEthersProvider(connector);
      const accounts = connector.accounts || [];
      const userAddress = accounts[0] || await provider.getSigner().getAddress();
      // Example swap: WETH -> DAI (use actual token addresses)
      const fromToken = '0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee'; // native ETH placeholder
      const toToken = '0x6b175474e89094c44da98b954eedeac495271d0f'; // DAI mainnet (example)
      const amount = '10000000000000000'; // 0.01 ETH in wei
      // For native ETH no approve required; if ERC20, set tokenAddress accordingly
      const tokenAddress = fromToken.toLowerCase().startsWith('0x') && fromToken.length===42 ? fromToken : '0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee';
      const spender = process.env.REACT_APP_ONEINCH_ROUTER_ADDRESS || '0x1111111254eeb25477b68fb85ed929f73a960582'; // 1inch router mainnet
      const txResp = await oneinchClient.approveAndSwap(provider, tokenAddress, spender, amount, userAddress, fromToken, toToken, 1);
      Alert.alert('Swap transaction', txResp.hash || JSON.stringify(txResp));
    } catch (e) {
      Alert.alert('Error', e.message || String(e));
    }
  }

  return (
    <View style={{ padding: 8 }}>
      <Button title="Swap (approve & swap)" onPress={onSwapDemo} />
    </View>
  );
}
