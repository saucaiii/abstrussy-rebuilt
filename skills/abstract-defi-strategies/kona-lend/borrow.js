#!/usr/bin/env node
/**
 * Kona Lend - Borrow assets against collateral
 * Usage: node borrow.js <asset> <amount>
 * Example: node borrow.js USDC 50
 */

import { createAbstractClient } from '@abstract-foundation/agw-client';
import { http, parseUnits, encodeFunctionData, createPublicClient } from 'viem';
import { privateKeyToAccount } from 'viem/accounts';
import { abstract } from 'viem/chains';

const POOL = '0x8f16B5713F412C5dE4951Aaf678Eb8409101f819';
const ASSETS = {
  'USDC': { address: '0x84A71ccD554Cc1b02749b35d22F684CC8ec987e1', decimals: 6 },
  'USDT': { address: '0x0709F39376dEEe2A2dfC94A58EdEb2Eb9DF012bD', decimals: 6 },
  'WETH': { address: '0x3439153EB7AF838Ad19d56E1571FBD09333C2809', decimals: 18 }
};

const MIN_HEALTH_FACTOR = 2.0;

const ACCOUNT_DATA_ABI = [{
  name: 'getUserAccountData', type: 'function',
  inputs: [{ name: 'user', type: 'address' }],
  outputs: [
    { name: 'totalCollateralBase', type: 'uint256' },
    { name: 'totalDebtBase', type: 'uint256' },
    { name: 'availableBorrowsBase', type: 'uint256' },
    { name: 'currentLiquidationThreshold', type: 'uint256' },
    { name: 'ltv', type: 'uint256' },
    { name: 'healthFactor', type: 'uint256' }
  ]
}];

async function main() {
  const [assetSymbol, amount] = process.argv.slice(2);

  if (!assetSymbol || !amount) {
    console.error('Usage: node borrow.js <ASSET> <AMOUNT>');
    console.error('Example: node borrow.js USDC 50');
    process.exit(1);
  }

  const asset = ASSETS[assetSymbol.toUpperCase()];
  if (!asset) {
    console.error(`Unknown asset: ${assetSymbol}`);
    console.error('Supported: USDC, USDT, WETH');
    process.exit(1);
  }

  const privateKey = process.env.EOA_PRIVATE_KEY;
  if (!privateKey) {
    console.error('Error: EOA_PRIVATE_KEY environment variable not set');
    process.exit(1);
  }

  const account = privateKeyToAccount(privateKey);
  const client = await createAbstractClient({
    signer: account, chain: abstract, transport: http()
  });
  const publicClient = createPublicClient({ chain: abstract, transport: http() });

  const agwAddress = client.account?.address;
  const amountWei = parseUnits(amount, asset.decimals);

  console.log('Checking current position...');

  const accountData = await publicClient.readContract({
    address: POOL, abi: ACCOUNT_DATA_ABI,
    functionName: 'getUserAccountData', args: [agwAddress]
  });

  const [totalCollateral, totalDebt, availableBorrows, , , healthFactor] = accountData;

  console.log(`\nCurrent Position:`);
  console.log(`Collateral: ${totalCollateral.toString()}`);
  console.log(`Debt: ${totalDebt.toString()}`);
  console.log(`Available to Borrow: ${availableBorrows.toString()}`);
  console.log(`Health Factor: ${healthFactor === 0n ? 'N/A (no debt)' : (Number(healthFactor) / 1e18).toFixed(2)}`);

  if (availableBorrows === 0n) {
    console.error('\n❌ No collateral supplied. Supply assets first.');
    process.exit(1);
  }

  console.log(`\nBorrowing ${amount} ${assetSymbol}...`);
  console.log(`⚠️  Maintain health factor > ${MIN_HEALTH_FACTOR} to avoid liquidation risk`);

  const borrowData = encodeFunctionData({
    abi: [{
      name: 'borrow', type: 'function',
      inputs: [
        { name: 'asset', type: 'address' }, { name: 'amount', type: 'uint256' },
        { name: 'interestRateMode', type: 'uint256' }, { name: 'referralCode', type: 'uint16' },
        { name: 'onBehalfOf', type: 'address' }
      ],
      outputs: []
    }],
    functionName: 'borrow',
    args: [asset.address, amountWei, 2n, 0, agwAddress]
  });

  const borrowTx = await client.sendTransaction({ to: POOL, data: borrowData });
  console.log(`\nBorrow TX: ${borrowTx}`);

  const newAccountData = await publicClient.readContract({
    address: POOL, abi: ACCOUNT_DATA_ABI,
    functionName: 'getUserAccountData', args: [agwAddress]
  });

  const [newCollateral, newDebt, , , , newHealthFactor] = newAccountData;

  console.log(`\n✅ Borrow complete!`);
  console.log(`\nNew Position:`);
  console.log(`Collateral: ${newCollateral.toString()}`);
  console.log(`Debt: ${newDebt.toString()}`);
  console.log(`Health Factor: ${(Number(newHealthFactor) / 1e18).toFixed(2)}`);

  if (Number(newHealthFactor) / 1e18 < MIN_HEALTH_FACTOR) {
    console.log(`\n⚠️  WARNING: Health factor below ${MIN_HEALTH_FACTOR}! Consider repaying or adding collateral.`);
  }

  console.log(`\nExplorer: https://abscan.org/tx/${borrowTx}`);
}

main().catch((err) => {
  console.error('❌ Error:', err.shortMessage || err.message);
  process.exit(1);
});
