// onchain.js - lightweight on-chain transaction helper using ethers.js
// Usage: set RPC_URL and PRIVATE_KEY env variables to enable actual transaction sending.
// If not provided, functions will return a simulated response.
const { ethers } = require('ethers');

const RPC_URL = process.env.RPC_URL || null;
const PRIVATE_KEY = process.env.PRIVATE_KEY || null;

async function sendStakeTransaction(toAddress, amountEther, options = {}){
  if(!RPC_URL || !PRIVATE_KEY){
    // simulate a tx response for local/dev usage
    return { simulated: true, txHash: '0xSIMULATED' + Date.now() };
  }
  try{
    const provider = new ethers.providers.JsonRpcProvider(RPC_URL);
    const wallet = new ethers.Wallet(PRIVATE_KEY, provider);
    const tx = await wallet.sendTransaction({ to: toAddress, value: ethers.utils.parseEther(String(amountEther)) });
    const receipt = await tx.wait();
    return { simulated:false, txHash: receipt.transactionHash, receipt };
  }catch(e){
    throw new Error('onchain tx failed: ' + (e.message||e));
  }
}

module.exports = { sendStakeTransaction };


// ===== Chainlink / Ethers integration added by assistant =====
const { ethers } = require('ethers');
require('dotenv').config();
const fs = require('fs');
let chainlinkContracts = {};
// If deployments.json exists in chainlink_hardhat, load addresses
try {
  const depPath = path.join(__dirname, '..', 'chainlink_hardhat', 'deployments.json');
  if (fs.existsSync(depPath)) {
    chainlinkContracts = JSON.parse(fs.readFileSync(depPath));
  }
} catch(e) {
  console.warn('No deployments.json found for chainlink contracts (expected in chainlink_hardhat/)');
}

/**
 * getLatestPriceFromChainlink - reads PriceConsumer.getLatestPrice()
 * Expects environment variables:
 *  - RPC_PROVIDER_URL (e.g., Alchemy/Infura RPC)
 *  - PRICE_CONSUMER_ADDRESS (or uses deployment file)
 */
async function getLatestPriceFromChainlink() {
  try {
    const providerUrl = process.env.RPC_PROVIDER_URL;
    if (!providerUrl) throw new Error('RPC_PROVIDER_URL not set in env');
    const provider = new ethers.providers.JsonRpcProvider(providerUrl);

    const priceConsumerAddress = process.env.PRICE_CONSUMER_ADDRESS || chainlinkContracts.PriceConsumer;
    if (!priceConsumerAddress) throw new Error('Price consumer contract address not configured');

    // Minimal ABI to call getLatestPrice
    const abi = [ 'function getLatestPrice() public view returns (int256)' ];
    const contract = new ethers.Contract(priceConsumerAddress, abi, provider);
    const price = await contract.getLatestPrice();
    // price is an int (usually with 8 decimals depending on feed)
    return price.toString();
  } catch (err) {
    console.error('Error in getLatestPriceFromChainlink:', err);
    throw err;
  }
}

module.exports.getLatestPriceFromChainlink = getLatestPriceFromChainlink;
// ===== end Chainlink integration =====
