// scripts/deploy_price_consumer.js
async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with the account:", deployer.address);

  // Replace with an actual price feed address for your network
  const priceFeedAddress = "0x0000000000000000000000000000000000000000";

  const PriceConsumer = await ethers.getContractFactory("PriceConsumer");
  const pc = await PriceConsumer.deploy(priceFeedAddress);
  await pc.deployed();

  console.log("PriceConsumer deployed to:", pc.address);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
