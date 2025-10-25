
import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert } from 'react-native';
import axios from 'axios';

export default function AIAdvisorScreen(){
  const [addr,setAddr] = useState('');
  const [advice,setAdvice] = useState('');
  async function getAdvice(){
      try{ const r = await axios.post('http://localhost:5000/api/ai/recommend', { userAddress: addr }); if(r.data.ok){ setAdvice(JSON.stringify(r.data.recommendations)); return; } }catch(e){ console.warn('AI error', e.message); }

    try{
      const r = await axios.get(`http://localhost:5000/api/affiliate/earnings/summary?userAddress=${encodeURIComponent(addr)}`);
      if(r.data.ok){
        // simple client-side rules echoing server-side AI
        const total = r.data.total || 0;
        const savings = r.data.bySource && r.data.bySource.savings || 0;
        let sug = '';
        if(savings < total*0.4) sug = 'Consider staking more in partner pools.';
        else sug = 'Your savings allocation looks healthy.';
        setAdvice(sug);
      }
    }catch(e){ Alert.alert('Error', e.message); }
  }
  return (<View style={{flex:1,padding:12}}><Text style={{fontSize:18,color:'#d4af37'}}>AI Earnings Assistant</Text><TextInput value={addr} onChangeText={setAddr} style={{background:'#fff',padding:8,marginTop:12}} placeholder='your wallet address' /><TouchableOpacity onPress={getAdvice} style={{background:'#d4af37',padding:10,marginTop:12}}><Text>Get Advice</Text></TouchableOpacity><Text style={{marginTop:12,color:'#fff'}}>{advice}</Text></View>);
}
