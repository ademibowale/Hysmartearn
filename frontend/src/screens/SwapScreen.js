
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert } from 'react-native';
import axios from 'axios';
import { ethers } from 'ethers';
// This screen demonstrates fetching a quote from backend then requesting the connected wallet to sign & send tx.
// You must wire WalletConnect v2 provider to create a signer (not implemented here).

export default function SwapScreen(){ 
  const [fromToken,setFromToken] = useState('0x0000000000000000000000000000000000000000'); // ETH placeholder
  const [toToken,setToToken] = useState('0x0000000000000000000000000000000000000000');
  const [amount,setAmount] = useState('1000000000000000000'); // 1 ETH in wei
  const [fromAddress,setFromAddress] = useState('');
  async function getQuote(){
    try{
      const r = await axios.get(`http://localhost:5000/api/swap/quote?fromToken=${fromToken}&toToken=${toToken}&amount=${amount}`);
      Alert.alert('Quote', JSON.stringify(r.data.quote || r.data));
    }catch(e){ Alert.alert('Error', e.message); }
  }
  async function doSwap(){
    try{
      const r = await axios.post('http://localhost:5000/api/swap/build', { fromToken, toToken, amount, fromAddress, slippage:1 });
      const swap = r.data.swap;
      if(!swap || !swap.tx) return Alert.alert('No swap data');
      // swap.tx contains to, data, value
      const { to, data, value } = swap.tx;
      // Here you should use your WalletConnect ethers provider signer to send the tx:
      // const signer = getWalletSigner(); // implement via WalletConnect provider
      // const txResp = await signer.sendTransaction({ to, data, value });
      Alert.alert('Swap built', JSON.stringify({ to, data, value }));
    }catch(e){ Alert.alert('Error', e.message); }
  }
  return (<View style={{padding:20}}>
    <Text>Swap</Text>
    <TextInput value={fromToken} onChangeText={setFromToken} style={{background:'#eee',padding:8,marginTop:8}}/>
    <TextInput value={toToken} onChangeText={setToToken} style={{background:'#eee',padding:8,marginTop:8}}/>
    <TextInput value={amount} onChangeText={setAmount} style={{background:'#eee',padding:8,marginTop:8}}/>
    <TextInput value={fromAddress} onChangeText={setFromAddress} style={{background:'#eee',padding:8,marginTop:8}} placeholder='Your wallet address'/>
    <TouchableOpacity onPress={getQuote} style={{background:'#d4af37',padding:12,marginTop:12}}><Text>Get Quote</Text></TouchableOpacity>
    <TouchableOpacity onPress={doSwap} style={{background:'#444',padding:12,marginTop:12}}><Text>Execute Swap (sign via wallet)</Text></TouchableOpacity>
  </View>);
}
