
import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, Alert } from 'react-native';
import axios from 'axios';

export default function AffiliatePoolsScreen(){
  const [pools,setPools] = useState([]);
  useEffect(()=>{ load(); },[]);
  async function load(){ try{ const r = await axios.get('http://localhost:5000/api/affiliate/pools'); if(r.data.ok) setPools(r.data.pools); }catch(e){ Alert.alert('Error', e.message); } }
  async function join(poolId){ try{ const r = await axios.post('http://localhost:5000/api/affiliate/stake', { userAddress: 'demo-user', poolId, amount: 10 }); Alert.alert('Joined pool', 'Bonus: '+r.data.bonus); }catch(e){ Alert.alert('Error', e.message); } }
  return (<View style={{flex:1,padding:12}}><Text style={{fontSize:18,color:'#d4af37'}}>Partner Pools</Text><FlatList data={pools} keyExtractor={p=>String(p.id)} renderItem={({item})=>(<View style={{padding:12,marginTop:12,background:'#111'}}><Text style={{color:'#fff'}}>{item.name} ({item.partner})</Text><Text style={{color:'#9f9f9f'}}>Extra APY: {item.extraApyPercent}%</Text><TouchableOpacity onPress={()=>join(item.id)} style={{background:'#d4af37',padding:8,marginTop:8}}><Text>Stake (demo)</Text></TouchableOpacity></View>)} /></View>);
}
