
// Firebase client wrapper using firebase JS SDK.
// Install: npm install firebase
import { initializeApp } from 'firebase/app';
import * as SecureStore from 'expo-secure-store';


import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth';

const firebaseConfig = {
  apiKey: process.env.FIREBASE_API_KEY,
  authDomain: process.env.FIREBASE_AUTH_DOMAIN,
  projectId: process.env.FIREBASE_PROJECT_ID,
  storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.FIREBASE_APP_ID,
  measurementId: process.env.FIREBASE_MEASUREMENT_ID
};


const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

export async function signIn(email, password){
  const userCred = await signInWithEmailAndPassword(auth, email, password);
  const token = await userCred.user.getIdToken();
  // store token for RN - use AsyncStorage or SecureStore in real app; for demo localStorage used
  try{ await SecureStore.setItemAsync('firebaseIdToken', token); }catch(e){ console.warn('AsyncStorage set failed', e.message); }
  return token;
}

export async function signOutUser(){
  try{ await signOut(auth); localStorage.removeItem('firebaseIdToken'); }catch(e){}
}

export function onAuthChange(cb){
  return onAuthStateChanged(auth, cb);
}
