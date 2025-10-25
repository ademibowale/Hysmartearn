
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert } from 'react-native';
import { signUp } from '../firebase/firebaseClient';

export default function SignupScreen(){ 
  const [email,setEmail] = useState('');
  const [password,setPassword] = useState('');
  async function onSignup(){
    try{ await signUp(email,password); Alert.alert('Signed up'); }catch(e){ Alert.alert('Error', e.message); }
  }
  return (<View style={{flex:1,padding:16}}>
    <Text>Sign Up</Text>
    <TextInput value={email} onChangeText={setEmail} style={{background:'#fff',padding:8,marginTop:8}} placeholder='Email' />
    <TextInput value={password} onChangeText={setPassword} style={{background:'#fff',padding:8,marginTop:8}} placeholder='Password' secureTextEntry />
    <TouchableOpacity onPress={onSignup} style={{background:'#d4af37',padding:12,marginTop:12,borderRadius:8}}><Text>Sign Up</Text></TouchableOpacity>
  </View>);
}
