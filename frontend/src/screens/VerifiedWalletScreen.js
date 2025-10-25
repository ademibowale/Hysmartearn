
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert } from 'react-native';
import axios from 'axios';
import { getSigner } from '../walletconnect/wcProvider';

export default function VerifiedWalletScreen(){
  const [addr,setAddr] = useState('');
  async function verify(){
    try{
      const signer = await getSigner();
      const address = await signer.getAddress();
      const message = `Verify HySmartEarn wallet ownership: ${Date.now()}`;
      const signature = await signer.signMessage(message);
      const r = await axios.post('http://localhost:5000/api/verify/signed', { address, signature, message });
      if(r.data.ok) Alert.alert('Verified', 'Wallet verified and bonus credited.');
    }catch(e){ Alert.alert('Error', e.message); }
  }
  return (<View style={{flex:1,padding:12}}><Text style={{fontSize:18,color:'#d4af37'}}>Verify Wallet</Text><TouchableOpacity onPress={verify} style={{background:'#d4af37',padding:10,marginTop:12}}><Text>Sign & Verify</Text></TouchableOpacity></View>);
}
