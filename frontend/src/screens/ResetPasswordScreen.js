
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert } from 'react-native';
import { resetPassword } from '../firebase/firebaseClient';

export default function ResetPasswordScreen(){ 
  const [email,setEmail] = useState('');
  async function onReset(){
    try{ await resetPassword(email); Alert.alert('Password reset email sent'); }catch(e){ Alert.alert('Error', e.message); }
  }
  return (<View style={{flex:1,padding:16}}>
    <Text>Reset Password</Text>
    <TextInput value={email} onChangeText={setEmail} style={{background:'#fff',padding:8,marginTop:8}} placeholder='Email' />
    <TouchableOpacity onPress={onReset} style={{background:'#d4af37',padding:12,marginTop:12,borderRadius:8}}><Text>Send Reset Email</Text></TouchableOpacity>
  </View>);
}
