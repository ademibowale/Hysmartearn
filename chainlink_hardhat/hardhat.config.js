require("@nomiclabs/hardhat-ethers");
require("dotenv").config();

const { ALCHEMY_API_KEY, INFURA_API_KEY, PRIVATE_KEY, ETHERSCAN_API_KEY } = process.env;

module.exports = {
  solidity: "0.8.18",
  networks: {
    localhost: {
      url: "http://127.0.0.1:8545"
    },
    hardhat: {},
    sepolia: {
      url: process.env.RPC_PROVIDER_URL || (ALCHEMY_API_KEY ? `https://eth-sepolia.g.alchemy.com/v2/${ALCHEMY_API_KEY}` : (INFURA_API_KEY ? `https://sepolia.infura.io/v3/${INFURA_API_KEY}` : "")),
      accounts: PRIVATE_KEY ? [PRIVATE_KEY] : [],
      chainId: 11155111
    }
  },
  etherscan: {
    apiKey: ETHERSCAN_API_KEY || ""
  }
};
