#!/usr/bin/env node
/**
 * Kona Swap - Trade tokens on Abstract DEX
 * Usage: node swap.js <fromAsset> <toAsset> <amount> [slippageBps]
 * Example: node swap.js USDC WETH 100 50
 */

import { createAbstractClient } from '@abstract-foundation/agw-client';
import { http, parseUnits, encodeFunctionData, createPublicClient, formatUnits } from 'viem';
import { privateKeyToAccount } from 'viem/accounts';
import { abstract } from 'viem/chains';

const ROUTER = '0x441E0627Db5173Da098De86b734d136b27925250';
const ASSETS = {
  'USDC': { address: '0x84A71ccD554Cc1b02749b35d22F684CC8ec987e1', decimals: 6 },
  'USDT': { address: '0x0709F39376dEEe2A2dfC94A58EdEb2Eb9DF012bD', decimals: 6 },
  'WETH': { address: '0x3439153EB7AF838Ad19d56E1571FBD09333C2809', decimals: 18 },
  'PENGU': { address: '0x9eBe3A824Ca958e4b3Da772D2065518f009CBA62', decimals: 18 }
};

async function main() {
  const [fromSymbol, toSymbol, amount, slippageBps = '50'] = process.argv.slice(2);

  if (!fromSymbol || !toSymbol || !amount) {
    console.error('Usage: node swap.js <FROM> <TO> <AMOUNT> [SLIPPAGE_BPS]');
    console.error('Example: node swap.js USDC WETH 100 50');
    console.error('Slippage in basis points (50 = 0.5%)');
    process.exit(1);
  }

  const fromAsset = ASSETS[fromSymbol.toUpperCase()];
  const toAsset = ASSETS[toSymbol.toUpperCase()];

  if (!fromAsset || !toAsset) {
    console.error('Unknown asset');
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
    signer: account, chain: abstract, transport: http()
  });
  const publicClient = createPublicClient({ chain: abstract, transport: http() });

  const agwAddress = client.account?.address;
  const amountIn = parseUnits(amount, fromAsset.decimals);
  const deadline = BigInt(Math.floor(Date.now() / 1000) + 1800);

  console.log(`Swapping ${amount} ${fromSymbol} → ${toSymbol}`);
  console.log(`Slippage: ${Number(slippageBps) / 100}%`);

  // Step 1: Approve router
  console.log('\n[1/3] Approving router...');
  const approveData = encodeFunctionData({
    abi: [{
      name: 'approve', type: 'function',
      inputs: [{ name: 'spender', type: 'address' }, { name: 'amount', type: 'uint256' }],
      outputs: [{ type: 'bool' }]
    }],
    functionName: 'approve',
    args: [ROUTER, amountIn]
  });

  await client.sendTransaction({ to: fromAsset.address, data: approveData });
  console.log('✓ Approved');

  // Step 2: Get quote
  console.log('\n[2/3] Calculating output...');
  const path = [fromAsset.address, toAsset.address];

  const amounts = await publicClient.readContract({
    address: ROUTER,
    abi: [{
      name: 'getAmountsOut', type: 'function',
      inputs: [{ name: 'amountIn', type: 'uint256' }, { name: 'path', type: 'address[]' }],
      outputs: [{ name: 'amounts', type: 'uint256[]' }]
    }],
    functionName: 'getAmountsOut',
    args: [amountIn, path]
  });

  const expectedOut = amounts[1];
  const minOut = (expectedOut * BigInt(10000 - Number(slippageBps))) / 10000n;

  console.log(`Expected output: ${formatUnits(expectedOut, toAsset.decimals)} ${toSymbol}`);
  console.log(`Minimum output: ${formatUnits(minOut, toAsset.decimals)} ${toSymbol}`);

  // Step 3: Execute swap
  console.log('\n[3/3] Executing swap...');
  const swapData = encodeFunctionData({
    abi: [{
      name: 'swapExactTokensForTokens', type: 'function',
      inputs: [
        { name: 'amountIn', type: 'uint256' }, { name: 'amountOutMin', type: 'uint256' },
        { name: 'path', type: 'address[]' }, { name: 'to', type: 'address' },
        { name: 'deadline', type: 'uint256' }
      ],
      outputs: [{ name: 'amounts', type: 'uint256[]' }]
    }],
    functionName: 'swapExactTokensForTokens',
    args: [amountIn, minOut, path, agwAddress, deadline]
  });

  const swapTx = await client.sendTransaction({ to: ROUTER, data: swapData });

  console.log(`\n✅ Swap complete!`);
  console.log(`TX: ${swapTx}`);
  console.log(`Explorer: https://abscan.org/tx/${swapTx}`);
}

main().catch((err) => {
  console.error('❌ Error:', err.shortMessage || err.message);
  process.exit(1);
});
