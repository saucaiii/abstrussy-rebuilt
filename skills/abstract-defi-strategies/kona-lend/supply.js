#!/usr/bin/env node
/**
 * Kona Lend - Supply USDC/USDT/WETH
 * Usage: node supply.js <asset> <amount>
 * Example: node supply.js USDC 100
 */

import { createAbstractClient } from '@abstract-foundation/agw-client';
import { http, parseUnits, encodeFunctionData } from 'viem';
import { privateKeyToAccount } from 'viem/accounts';
import { abstract } from 'viem/chains';

const POOL = '0x8f16B5713F412C5dE4951Aaf678Eb8409101f819';
const ASSETS = {
  'USDC': { address: '0x84A71ccD554Cc1b02749b35d22F684CC8ec987e1', decimals: 6 },
  'USDT': { address: '0x0709F39376dEEe2A2dfC94A58EdEb2Eb9DF012bD', decimals: 6 },
  'WETH': { address: '0x3439153EB7AF838Ad19d56E1571FBD09333C2809', decimals: 18 },
  'PENGU': { address: '0x9eBe3A824Ca958e4b3Da772D2065518f009CBA62', decimals: 18 }
};

async function main() {
  const [assetSymbol, amount] = process.argv.slice(2);

  if (!assetSymbol || !amount) {
    console.error('Usage: node supply.js <ASSET> <AMOUNT>');
    console.error('Assets: USDC, USDT, WETH, PENGU');
    process.exit(1);
  }

  const asset = ASSETS[assetSymbol.toUpperCase()];
  if (!asset) {
    console.error(`Unknown asset: ${assetSymbol}`);
    console.error('Supported: USDC, USDT, WETH, PENGU');
    process.exit(1);
  }

  const privateKey = process.env.EOA_PRIVATE_KEY;
  if (!privateKey) {
    console.error('Error: EOA_PRIVATE_KEY environment variable not set');
    process.exit(1);
  }

  const account = privateKeyToAccount(privateKey);
  const client = await createAbstractClient({
    signer: account,
    chain: abstract,
    transport: http()
  });

  const agwAddress = client.account?.address;
  const amountWei = parseUnits(amount, asset.decimals);

  console.log(`Supplying ${amount} ${assetSymbol} to Kona Lend...`);
  console.log(`AGW: ${agwAddress}`);
  console.log(`Asset: ${asset.address}`);
  console.log(`Amount: ${amountWei.toString()} (${asset.decimals} decimals)`);

  // Step 1: Approve pool
  console.log('\n[1/2] Approving Kona Pool...');
  const approveData = encodeFunctionData({
    abi: [{
      name: 'approve', type: 'function',
      inputs: [{ name: 'spender', type: 'address' }, { name: 'amount', type: 'uint256' }],
      outputs: [{ type: 'bool' }]
    }],
    functionName: 'approve',
    args: [POOL, amountWei]
  });

  const approveTx = await client.sendTransaction({ to: asset.address, data: approveData });
  console.log(`Approve TX: ${approveTx}`);
  console.log('✓ Approved');

  // Step 2: Supply to pool
  console.log('\n[2/2] Supplying to pool...');
  const supplyData = encodeFunctionData({
    abi: [{
      name: 'supply', type: 'function',
      inputs: [
        { name: 'asset', type: 'address' }, { name: 'amount', type: 'uint256' },
        { name: 'onBehalfOf', type: 'address' }, { name: 'referralCode', type: 'uint16' }
      ],
      outputs: []
    }],
    functionName: 'supply',
    args: [asset.address, amountWei, agwAddress, 0]
  });

  const supplyTx = await client.sendTransaction({ to: POOL, data: supplyData });
  console.log(`Supply TX: ${supplyTx}`);
  console.log('✓ Supplied');

  console.log('\n✅ Supply complete!');
  console.log(`Explorer: https://abscan.org/tx/${supplyTx}`);
}

main().catch((err) => {
  console.error('❌ Error:', err.shortMessage || err.message);
  process.exit(1);
});
