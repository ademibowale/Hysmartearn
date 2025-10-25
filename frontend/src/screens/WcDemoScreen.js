
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, ScrollView } from 'react-native';
import axios from 'axios';
import { connectWebWallet, getSigner, sendTransaction } from '../walletconnect/wcProvider';

export default function WcDemoScreen(){
  const [connected, setConnected] = useState(false);
  const [fromToken,setFromToken] = useState('0x0000000000000000000000000000000000000000'); // ETH
  const [toToken,setToToken] = useState('0x0000000000000000000000000000000000000000');
  const [amount,setAmount] = useState('100000000000000000'); // 0.1 ETH
  const [fromAddress,setFromAddress] = useState('');

  async function onConnect(){
    try{
      const prov = await connectWebWallet();
      // get address
      const signer = await getSigner();
      const addr = await signer.getAddress();
      setFromAddress(addr);
      setConnected(true);
      Alert.alert('Connected', 'Wallet connected: ' + addr);
    }catch(e){ Alert.alert('Error', e.message); }
  }

  async function onGetQuote(){
    try{
      const r = await axios.get(`http://localhost:5000/api/swap/quote?fromToken=${fromToken}&toToken=${toToken}&amount=${amount}`);
      Alert.alert('Quote', JSON.stringify(r.data.quote || r.data));
    }catch(e){ Alert.alert('Error', e.message); }
  }

  async function onBuildAndSign(){
    try{
      const r = await axios.post('http://localhost:5000/api/swap/build', { fromToken, toToken, amount, fromAddress, slippage:1 });
      if(!r.data.swap) return Alert.alert('No swap data', JSON.stringify(r.data));
      const tx = r.data.swap.tx; // expects { to, data, value }
      // Ask signer to send transaction
      const signer = await getSigner();
      const txResp = await signer.sendTransaction({ to: tx.to, data: tx.data, value: tx.value || undefined });
      Alert.alert('Swap sent', 'Tx hash: ' + txResp.hash);
    }catch(e){ Alert.alert('Error', e.message); }
  }

  return (<ScrollView contentContainerStyle={{padding:20}}>
    <Text style={{fontSize:18,fontWeight:'bold'}}>WalletConnect v2 Swap Demo</Text>
    <TouchableOpacity onPress={onConnect} style={{background:'#d4af37',padding:12,borderRadius:8,marginTop:12}}><Text>Connect Wallet (WC v2)</Text></TouchableOpacity>
    <Text style={{marginTop:12}}>From Token Address</Text>
    <TextInput value={fromToken} onChangeText={setFromToken} style={{background:'#eee',padding:8,marginTop:6}}/>
    <Text style={{marginTop:12}}>To Token Address</Text>
    <TextInput value={toToken} onChangeText={setToToken} style={{background:'#eee',padding:8,marginTop:6}}/>
    <Text style={{marginTop:12}}>Amount (wei)</Text>
    <TextInput value={amount} onChangeText={setAmount} style={{background:'#eee',padding:8,marginTop:6}}/>
    <Text style={{marginTop:12}}>From Address</Text>
    <TextInput value={fromAddress} onChangeText={setFromAddress} style={{background:'#eee',padding:8,marginTop:6}}/>
    <TouchableOpacity onPress={onGetQuote} style={{background:'#444',padding:12,borderRadius:8,marginTop:12}}><Text style={{color:'#fff'}}>Get Quote</Text></TouchableOpacity>
    <TouchableOpacity onPress={onBuildAndSign} style={{background:'#222',padding:12,borderRadius:8,marginTop:12}}><Text style={{color:'#fff'}}>Build & Sign Swap</Text></TouchableOpacity>
  </ScrollView>);
}
