const hre = require("hardhat");
async function main() {
  const MultiSend = await hre.ethers.getContractFactory("MultiSend");
  const multisend = await MultiSend.deploy();
  await multisend.deploymentTransaction().wait(1);
  console.log("MultiSend deployed to:", multisend.target || multisend.address);
}
main().catch((error) => { console.error(error); process.exitCode = 1; });