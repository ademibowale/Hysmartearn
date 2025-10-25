import React from 'react';
import { SafeAreaView, View, Text, ScrollView, Button, Alert } from 'react-native';
import Dashboard from './screens/Dashboard';

export default function App(){
  return (
    <SafeAreaView style={{flex:1,backgroundColor:'#0b0b0b'}}>
      <Dashboard />
    </SafeAreaView>
  );
}
