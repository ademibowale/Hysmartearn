// WalletConnectFlow.js - React Native component demonstrating WalletConnect flow
import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import WalletConnect from "@walletconnect/client";
import QRCodeModal from "@walletconnect/qrcode-modal";
import { ethers } from 'ethers';

// Black & Gold theme - keep existing colors consistent
const COLORS = {
  background: '#000000',
  gold: '#D4AF37',
  white: '#FFFFFF'
};

export default function WalletConnectFlow({ vrfConsumerAddress, onConnected }) {
  const [connector, setConnector] = useState(null);
  const [account, setAccount] = useState(null);
  const [connecting, setConnecting] = useState(false);

  useEffect(() => {
    return () => {
      if (connector && connector.killSession) connector.killSession();
    }
  }, [connector]);

  async function connect() {
    setConnecting(true);
    try {
      const conn = new WalletConnect({ bridge: 'https://bridge.walletconnect.org' });
      if (!conn.connected) {
        await conn.createSession();
        QRCodeModal.open(conn.uri, () => {});
      }
      conn.on('connect', (error, payload) => {
        if (error) throw error;
        QRCodeModal.close();
        const { accounts } = payload.params[0];
        setAccount(accounts[0]);
        setConnector(conn);
        setConnecting(false);
        if (onConnected) onConnected(accounts[0]);
      });
      conn.on('disconnect', (error, payload) => {
        if (error) console.error(error);
        setAccount(null);
        setConnector(null);
      });
    } catch (e) {
      console.error('WalletConnect connect error', e);
      setConnecting(false);
    }
  }

  async function requestRandomness() {
    if (!connector || !account) return alert('Connect wallet first');
    const abi = ['function requestRandomWords() external returns (uint256)'];
    const iface = new ethers.utils.Interface(abi);
    const data = iface.encodeFunctionData('requestRandomWords', []);
    const tx = {
      from: account,
      to: vrfConsumerAddress,
      data
    };
    try {
      const result = await connector.sendTransaction(tx);
      alert('Randomness requested. Tx: ' + JSON.stringify(result));
    } catch (e) {
      console.error(e);
      alert('Failed to send tx: ' + (e.message || e));
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Wallet Connect</Text>
      {account ? (
        <Text style={styles.account}>Connected: {account}</Text>
      ) : (
        <TouchableOpacity style={styles.button} onPress={connect}>
          {connecting ? <ActivityIndicator color={COLORS.black}/> : <Text style={styles.buttonText}>Connect Wallet</Text>}
        </TouchableOpacity>
      )}
      <TouchableOpacity style={styles.requestButton} onPress={requestRandomness}>
        <Text style={styles.requestText}>Request Randomness (VRF)</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.background,
    padding: 16,
    borderRadius: 12
  },
  title: {
    color: COLORS.gold,
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8
  },
  account: {
    color: COLORS.white,
    marginBottom: 8
  },
  button: {
    backgroundColor: COLORS.gold,
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 10
  },
  buttonText: {
    color: '#000',
    fontWeight: '700'
  },
  requestButton: {
    borderColor: COLORS.gold,
    borderWidth: 1,
    padding: 10,
    borderRadius: 8,
    alignItems: 'center'
  },
  requestText: {
    color: COLORS.gold,
    fontWeight: '700'
  }
});
