const hre = require('hardhat');
const { ethers } = hre;

async function main() {
  const [deployer] = await ethers.getSigners();
  const linkTokenAddress = process.env.LINK_TOKEN_ADDRESS || '0x0000000000000000000000000000000000000000';
  const contractToFund = process.env.CONTRACT_TO_FUND || '0x0000000000000000000000000000000000000000';
  const amount = process.env.FUND_AMOUNT || '1000000000000000000'; // 1 LINK if token has 18 decimals

  if(linkTokenAddress === '0x0000000000000000000000000000000000000000') {
    console.error('Please set LINK_TOKEN_ADDRESS in env to the LINK token for the target network');
    process.exit(1);
  }

  const Link = await ethers.getContractAt('IERC20', linkTokenAddress);
  const tx = await Link.transfer(contractToFund, amount);
  console.log('Transfer tx hash', tx.hash);
  await tx.wait();
  console.log('Funded contract', contractToFund);
}

main().catch((e) => { console.error(e); process.exit(1); });
