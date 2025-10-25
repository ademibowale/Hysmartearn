
// React Navigation setup for Auth flow. Install: npm install @react-navigation/native @react-navigation/native-stack react-native-screens react-native-safe-area-context
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import SignupScreen from './src/screens/SignupScreen';
import ResetPasswordScreen from './src/screens/ResetPasswordScreen';
import MyTicketsScreen from './src/screens/MyTicketsScreen';
import WcDemoScreen from './src/screens/WcDemoScreen';

import AffiliatePoolsScreen from './src/screens/AffiliatePoolsScreen';
import VerifiedWalletScreen from './src/screens/VerifiedWalletScreen';
import AIAdvisorScreen from './src/screens/AIAdvisorScreen';
// add to stack navigator: AffiliatePools, VerifiedWallet, AIAdvisor

const Stack = createNativeStackNavigator();
export default function App(){ return (<NavigationContainer><Stack.Navigator initialRouteName='WcDemo'><Stack.Screen name='WcDemo' component={WcDemoScreen} /><Stack.Screen name='Signup' component={SignupScreen} /><Stack.Screen name='Reset' component={ResetPasswordScreen} /><Stack.Screen name='MyTickets' component={MyTicketsScreen} /></Stack.Navigator></NavigationContainer>); }
