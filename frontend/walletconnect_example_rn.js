// walletconnect_example_rn.js
// Example: connect with WalletConnect and request randomness via VRF consumer.
// Install: @walletconnect/client, @walletconnect/react-native, ethers, react-native-get-random-values
import WalletConnect from "@walletconnect/client";
import QRCodeModal from "@walletconnect/qrcode-modal"; // for web; mobile use native bridge
import { ethers } from "ethers";

export async function connectWalletConnect() {
  // Create connector
  const connector = new WalletConnect({
    bridge: "https://bridge.walletconnect.org"
  });

  // Create session if not connected
  if (!connector.connected) {
    await connector.createSession();
    // For web you can display QRCodeModal.open(connector.uri)
    QRCodeModal.open(connector.uri, () => {
      console.log('QR Code Modal closed');
    });
  }

  connector.on("connect", (error, payload) => {
    if (error) throw error;
    // Close QRCodeModal if used
    try { QRCodeModal.close(); } catch(e) {}
    const { accounts, chainId } = payload.params[0];
    console.log('Connected accounts', accounts, 'chainId', chainId);
  });

  return connector;
}

export async function requestRandomnessViaWalletConnect(connector, vrfConsumerAddress) {
  if (!connector || !vrfConsumerAddress) throw new Error('connector and vrfConsumerAddress required');
  // Get first account
  const accounts = connector.accounts || (connector.peerMeta && connector.peerMeta.accounts) || [];
  const from = accounts[0];
  if (!from) throw new Error('No account connected');

  // Build minimal transaction to call requestRandomWords()
  const txData = {
    from,
    to: vrfConsumerAddress,
    data: "0x" // For proper ABI encoding you'd normally use ethers.js to get data
  };

  // For proper encoding, use ethers to encode function and send via connector.sendTransaction
  // WARNING: some WalletConnect providers may not support eth_sendTransaction the same way.
  const abi = ['function requestRandomWords() external returns (uint256)'];
  const iface = new ethers.utils.Interface(abi);
  const data = iface.encodeFunctionData('requestRandomWords', []);
  txData.data = data;

  // Send transaction via WalletConnect
  const result = await connector.sendTransaction(txData);
  return result; // tx hash or result object depending on bridge
}
