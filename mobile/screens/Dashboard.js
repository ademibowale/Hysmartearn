import React
import { Image } from 'react-native';, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, Modal, TextInput } from 'react-native';

export default function Dashboard(){
  const [data,setData] = useState(null);
  const [showModal,setShowModal] = useState(false);
  const [activePool,setActivePool] = useState(null);
  const [amt,setAmt] = useState('');
  useEffect(()=>{
    fetch('/api/user/dashboard').then(r=>r.json()).then(j=>setData(j.data)).catch(e=>console.warn(e));
  },[]);
  if(!data) return <View style={{padding:20}}><Text style={{color:'#9f9f9f'}}>Loading...</Text></View>;
  return (
    <View style={{alignItems:'center',padding:10}}><Image source={require('../assets/hys_logo.svg')} style={{width:72,height:72,borderRadius:36,marginBottom:8}} /></View>
    <ScrollView style={{padding:12}}>
      <Text style={{color:'#d4af37',fontSize:28,fontWeight:'700'}}>HySmartEarn</Text>
      <View style={{backgroundColor:'#111',padding:12,borderRadius:12,marginTop:12}}>
        <Text style={{color:'#fff',fontSize:18}}>Total Savings</Text>
        <Text style={{color:'#fff',fontSize:24,fontWeight:'700'}}>${data.totalSavings.toFixed(2)}</Text>
        <Text style={{color:'#9f9f9f'}}>This Week's Earnings <Text style={{color:'#39b47b'}}>+{data.weeklyEarnings.toFixed(2)}</Text></Text>
      </View>
      <View style={{backgroundColor:'#111',padding:12,borderRadius:12,marginTop:12}}>
        <Text style={{color:'#fff',fontSize:16,fontWeight:'700'}}>Available Pools</Text>
        {data.pools.map(p=>(
          <View key={p.id} style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginTop:10}}>
            <View>
              <Text style={{color:'#fff',fontWeight:'700'}}>{p.name}</Text>
              <Text style={{color:'#9f9f9f'}}>{p.type}</Text>
            </View>
            <TouchableOpacity onPress={()=>{
              if(p.action.toLowerCase().includes('stake')){
                setActivePool(p); setShowModal(true);
              } else {
                fetch('/api/user/join',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({poolId:p.id})}).then(r=>r.json()).then(j=>Alert.alert('Joined',j.ok ? 'Joined pool' : 'Failed'));
              }
            }} style={{backgroundColor:'#d4af37',padding:8,borderRadius:8}}>
              <Text style={{color:'#000',fontWeight:'700'}}>{p.action}</Text>
            </TouchableOpacity>
          </View>
        ))}
      </View>

      <Modal visible={showModal} transparent animationType="fade">
        <View style={{flex:1,backgroundColor:'rgba(0,0,0,0.6)',justifyContent:'center',alignItems:'center'}}>
          <View style={{backgroundColor:'#111',padding:16,borderRadius:12,width:'90%'}}>
            <Text style={{color:'#fff',fontSize:18,fontWeight:'700'}}>{activePool ? 'Stake to ' + activePool.name : 'Stake'}</Text>
            <TextInput value={amt} onChangeText={setAmt} keyboardType="numeric" placeholder="Amount" style={{backgroundColor:'#222',color:'#fff',marginTop:10,padding:8,borderRadius:8}} />
            <View style={{flexDirection:'row',justifyContent:'flex-end',marginTop:12}}>
              <TouchableOpacity onPress={async ()=>{
                if(!amt || isNaN(Number(amt))){ Alert.alert('Invalid amount'); return; }
                try{
                  const body = { poolId: activePool.id, amount: Number(amt) };
                  const res = await fetch('/api/user/stake', { method:'POST', headers: {'content-type':'application/json'}, body: JSON.stringify(body) });
                  const j = await res.json();
                  if(j.ok){ Alert.alert('Staked', 'Success'); setShowModal(false); setAmt(''); setActivePool(null); fetch('/api/user/dashboard').then(r=>r.json()).then(j=>setData(j.data)); }
                  else Alert.alert('Failed', j.error || 'Unknown');
                }catch(e){ Alert.alert('Error', e.message || String(e)); }
              }} style={{backgroundColor:'#39b47b',padding:8,borderRadius:8}}>
                <Text style={{color:'#000',fontWeight:'700'}}>Confirm</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={()=>{ setShowModal(false); setAmt(''); setActivePool(null); }} style={{padding:8,marginLeft:8}}>
                <Text style={{color:'#fff'}}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    
      <View style={{backgroundColor:'#111',padding:12,borderRadius:12,marginTop:12}}>
        <Text style={{color:'#fff',fontSize:16,fontWeight:'700'}}>Task Dashboard</Text>
        {data.tasks && data.tasks.length ? data.tasks.map(t=>(
          <View key={t.id} style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginTop:10}}>
            <View><Text style={{color:'#fff',fontWeight:'700'}}>{t.title}</Text><Text style={{color:'#9f9f9f'}}>{t.progress}/{t.total}</Text></View>
            <TouchableOpacity onPress={async ()=>{ const res = await fetch('/api/user/tasks/complete',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({taskId:t.id})}); const j = await res.json(); if(j.ok){ Alert.alert('Task completed'); fetch('/api/user/dashboard').then(r=>r.json()).then(j=>setData(j.data)); } }} style={{backgroundColor:'#d4af37',padding:8,borderRadius:8}}><Text style={{color:'#000',fontWeight:'700'}}>{t.status==='done'?'Complete':(t.progress>0?'Continue':'Start')}</Text></TouchableOpacity>
          </View>
        )) : <Text style={{color:'#9f9f9f'}}>No tasks available</Text>}
      </View>
    
      <View style={{backgroundColor:'#111',padding:12,borderRadius:12,marginTop:12}}>
        <Text style={{color:'#fff',fontSize:16,fontWeight:'700'}}>Trade Dashboard</Text>
        <View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginTop:10}}>
          <View><Text style={{color:'#fff',fontSize:20,fontWeight:'700'}}>${data.analytics ? (data.analytics.totalVolume || 0).toFixed(2) : '0.00'}</Text><Text style={{color:'#9f9f9f'}}>Total Trading Volume</Text></View>
          <View style={{alignItems:'flex-end'}}><Text style={{color:'#fff',fontSize:20,fontWeight:'700'}}>{data.analytics ? (data.analytics.totalTrades || 0) : 0}</Text><Text style={{color:'#9f9f9f'}}>Trades</Text></View>
        </View>
        <TouchableOpacity onPress={async ()=>{ const pair='BTC/USDT'; const amount=0.01; const res = await fetch('/api/user/trades',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({pair,type:'buy',amount})}); const j = await res.json(); if(j.ok){ Alert.alert('Trade submitted'); fetch('/api/user/analytics/profit').then(r=>r.json()).then(j=>setData({...data, analytics:j.data})); } }} style={{backgroundColor:'#d4af37',padding:10,borderRadius:10,marginTop:12,alignSelf:'flex-start'}}><Text style={{color:'#000',fontWeight:'700'}}>Trade</Text></TouchableOpacity>
      </View>
    </ScrollView>
  );
}
