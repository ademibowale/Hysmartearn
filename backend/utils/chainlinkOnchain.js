// backend/utils/chainlinkOnchain.js
// Read Chainlink aggregator contracts directly using ethers.js
// Requires an RPC provider URL in env: either INFURA_URL, ALCHEMY_URL, or RPC_URL
const { ethers } = require('ethers');

// Minimal AggregatorV3Interface ABI (only latestRoundData and decimals)
const aggregatorAbi = [
  { "inputs": [], "name": "decimals", "outputs": [{ "internalType": "uint8", "name": "", "type": "uint8" }], "stateMutability": "view", "type": "function" },
  { "inputs": [], "name": "latestRoundData", "outputs": [
    { "internalType": "uint80", "name": "roundId", "type": "uint80" },
    { "internalType": "int256", "name": "answer", "type": "int256" },
    { "internalType": "uint256", "name": "startedAt", "type": "uint256" },
    { "internalType": "uint256", "name": "updatedAt", "type": "uint256" },
    { "internalType": "uint80", "name": "answeredInRound", "type": "uint80" }
  ], "stateMutability": "view", "type": "function" }
];

function getProvider() {
  const url = process.env.INFURA_URL || process.env.ALCHEMY_URL || process.env.RPC_URL || null;
  if (!url) return null;
  return new ethers.providers.JsonRpcProvider(url);
}

// address is the Chainlink aggregator contract address (e.g., ETH/USD aggregator)
// returns { price: number, decimals, updatedAt, source: 'onchain' }
async function readAggregatorPrice(address) {
  const provider = getProvider();
  if (!provider) throw new Error('No RPC provider configured (set INFURA_URL or ALCHEMY_URL or RPC_URL)');
  const contract = new ethers.Contract(address, aggregatorAbi, provider);
  const decimals = await contract.decimals();
  const roundData = await contract.latestRoundData();
  const answer = roundData.answer;
  const updatedAt = roundData.updatedAt ? roundData.updatedAt.toNumber ? roundData.updatedAt.toNumber() : Number(roundData.updatedAt) : null;
  const price = Number(ethers.utils.formatUnits(answer, decimals));
  return { price, decimals, updatedAt, source: 'onchain' };
}

module.exports = { readAggregatorPrice, getProvider };
