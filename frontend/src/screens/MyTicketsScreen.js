
import React, { useEffect, useState } from 'react';
import { signIn, signOutUser, getIdToken } from '../firebase/firebaseClient';
import { TextInput } from 'react-native';
import { View, Text, FlatList, TextInput, TouchableOpacity, Alert } from 'react-native';
import axios from 'axios';

export default function MyTicketsScreen(){ 
  const [tickets,setTickets] = useState([]);
  const [email,setEmail] = useState('');

  async function load(){
    if(!email) return Alert.alert('Enter your email to load tickets');
    try{
      const r = await axios.get(`http://localhost:5000/api/support/mytickets?email=${encodeURIComponent(email)}`);
      if(r.data.ok) setTickets(r.data.tickets||[]);
    }catch(e){ Alert.alert('Error', e.message); }
  }

  return (<View style={{flex:1,padding:16,background:'#000'}}>
    <Text style={{color:'#fff',marginTop:8}}>Email</Text>
    <TextInput value={email} onChangeText={setEmail} style={{background:'#fff',padding:8,marginTop:6}} />
    <Text style={{color:'#fff',marginTop:8}}>Password (for demo)</Text>
    <TextInput value={''} onChangeText={()=>{}} secureTextEntry style={{background:'#fff',padding:8,marginTop:6}} />
    <TouchableOpacity onPress={async ()=>{ try{ await signIn(email, 'password'); await load(); Alert.alert('Signed in'); }catch(e){ Alert.alert('Sign-in error', e.message); } }} style={{background:'#444',padding:10,marginTop:8,borderRadius:6}}><Text style={{color:'#fff'}}>Sign-in (demo)</Text></TouchableOpacity>

    <Text style={{color:'#d4af37',fontSize:20}}>My Tickets</Text>
    <TextInput placeholder="Your email" value={email} onChangeText={setEmail} style={{background:'#fff',padding:8,marginTop:12}} />
    <TouchableOpacity onPress={load} style={{background:'#d4af37',padding:12,marginTop:12,borderRadius:8}}><Text>Load My Tickets</Text></TouchableOpacity>
    <FlatList data={tickets} keyExtractor={t=>String(t.id)} renderItem={({item})=> (
      <View style={{background:'#111',padding:12,borderRadius:8,marginTop:12}}>
        <Text style={{color:'#fff',fontWeight:'bold'}}>{item.subject}</Text>
        <Text style={{color:'#ccc',marginTop:6}}>{item.message}</Text>
        <Text style={{color:'#9f9f9f',marginTop:8}}>Status: {item.status}</Text>
        <View style={{marginTop:8}}>
          {(item.replies||[]).map((r,idx)=> <View key={idx} style={{borderTopWidth:1,borderTopColor:'#222',paddingTop:6,marginTop:6}}><Text style={{color:'#d4af37'}}>{r.admin}</Text><Text style={{color:'#fff'}}>{r.reply}</Text></View>)}
        </View>
      </View>
    )} />
  </View>);
}
