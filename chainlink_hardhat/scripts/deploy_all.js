const hre = require('hardhat');
async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log('Deploying with account:', deployer.address);

  // Deploy PriceConsumer - requires a price feed address for the target network.
  const PriceConsumer = await hre.ethers.getContractFactory('PriceConsumer');
  const priceFeedAddress = process.env.PRICE_FEED_ADDRESS || '0x0000000000000000000000000000000000000000';
  const priceConsumer = await PriceConsumer.deploy(priceFeedAddress);
  await priceConsumer.deployed();
  console.log('PriceConsumer deployed at:', priceConsumer.address);

  // Deploy VRFv2Consumer - requires subscription ID, VRF coordinator, and keyHash
  const VRF = await hre.ethers.getContractFactory('VRFv2Consumer');
  const subId = process.env.VRF_SUBSCRIPTION_ID ? parseInt(process.env.VRF_SUBSCRIPTION_ID) : 0;
  const vrfCoordinator = process.env.VRF_COORDINATOR || '0x0000000000000000000000000000000000000000';
  const keyHash = process.env.VRF_KEY_HASH || '0x0000000000000000000000000000000000000000000000000000000000000000';
  const vrf = await VRF.deploy(subId, vrfCoordinator, keyHash);
  await vrf.deployed();
  console.log('VRFv2Consumer deployed at:', vrf.address);

  // Save addresses to deployments.json
  const fs = require('fs');
  const deployments = {
    PriceConsumer: priceConsumer.address,
    VRFv2Consumer: vrf.address
  };
  fs.writeFileSync('deployments.json', JSON.stringify(deployments, null, 2));
}

main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });
