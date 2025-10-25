Chainlink frontend WalletConnect examples (React Native + PWA)
- RN example: walletconnect_example_rn.js
  * Use a proper WalletConnect React Native bridge (e.g., @walletconnect/react-native-dapp) and deep linking.
  * Never store raw private keys in mobile apps. Use WalletConnect to obtain signer for transactions.
- PWA example: walletconnect_example_pwa.js
  * Use @walletconnect/web3-provider and ethers.js for signing & sending txs in browser.
- Usage: supply VRF consumer contract address and call requestRandomWords() as shown in examples.
