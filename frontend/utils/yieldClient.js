// frontend/utils/yieldClient.js - sample non-custodial deposit to Yearn vault (mainnet example)
import { ethers } from 'ethers';

// Example: deposit DAI into Yearn vault contract (mainnet). Client must have wallet provider (WalletConnect or injected).
export async function depositToYearnVault(provider, vaultAddress, amountWei) {
  // Minimal ABI for Yearn vault: deposit() and withdraw()
  const vaultAbi = [
    'function deposit(uint256 amount) returns (uint256)',
    'function withdraw(uint256 maxShares)'
  ];
  const signer = provider.getSigner();
  const vault = new ethers.Contract(vaultAddress, vaultAbi, signer);
  const tx = await vault.deposit(amountWei);
  return tx;
}

// For Compound, supply example: supply ERC20 to cToken contract after approve (mainnet)
export async function supplyToCompound(provider, cTokenAddress, amountWei) {
  const cTokenAbi = [
    'function mint(uint256 mintAmount) returns (uint256)'
  ];
  const signer = provider.getSigner();
  const cToken = new ethers.Contract(cTokenAddress, cTokenAbi, signer);
  const tx = await cToken.mint(amountWei);
  return tx;
}

export default { depositToYearnVault, supplyToCompound };
