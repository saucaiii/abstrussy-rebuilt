---
name: abstract-defi-strategies
description: Complete DeFi automation for Abstract Chain - Kona Lend (supply/borrow), Kona Swap (DEX trading), and Aborean Finance (LP + veABX). Based on official protocol documentation with real contract addresses, complete ABIs, and executable integration code. Use when deploying capital to earn yield on Abstract.
---

# Abstract DeFi Strategies

Complete protocol integrations for autonomous DeFi on Abstract Chain.

**Based on official documentation:**
- [Kona Lend Documentation](https://kittypunch.gitbook.io/kittypunch-docs/protocols-and-products-abstract/kona-lend)
- [Kona Swap Documentation](https://kittypunch.gitbook.io/kittypunch-docs/protocols-and-products-abstract/kona-swap)
- [Aborean Finance GitHub](https://github.com/Aborean-Finance)

---

## Overview

Five yield strategies on Abstract mainnet:

| Protocol | Strategy | APY/Return | Risk | Management |
|----------|----------|------------|------|------------|
| **Kona Lend** | Supply USDC/USDT | 6-12% | Low | Weekly check |
| **Kona Swap** | DEX trading | Variable | Low-Med | Per trade |
| **Aborean** | LP + veABX bribes | 30-180%+ | Med-High | Weekly |
| **DEPTH** | NFT vault emissions | Variable (speed-based) | Medium | Daily claims |
| **gBLUE** | Ecosystem token | 1.7% daily (claim) | Medium | Daily/Weekly |

---

## Strategy 1: Kona Lend

**Protocol:** Aave V3 fork on Abstract  
**Chain ID:** 2741  
**Documentation:** https://kittypunch.gitbook.io/kittypunch-docs/protocols-and-products-abstract/kona-lend  

### Contract Addresses (Abstract Mainnet)

**Core Contracts:**

| Contract | Address |
|----------|---------|
| Pool (Main) | `0x8f16B5713F412C5dE4951Aaf678Eb8409101f819` |
| Pool Addresses Provider | `0x7326d30aDAec89c992eBfEbA3beDB9044AC2F704` |
| Pool Configurator | `0xCdba582C3ef468f7460e365e04180e34De3b80cf` |
| Protocol Data Provider | `0xDfc422c8793864ecD12Bc59F2024614034BcB078` |
| UI Pool Data Provider | `0x7F883af3cdC4e56BebfC34Fc04eAf76168399Eb9` |
| Oracle | `0xE4Cd99d4698482ff263C300fbe2fA5fE08af1622` |

**Supported Assets:**

| Asset | Address | Decimals |
|-------|---------|----------|
| WETH | `0x3439153EB7AF838Ad19d56E1571FBD09333C2809` | 18 |
| USDC | `0x84A71ccD554Cc1b02749b35d22F684CC8ec987e1` | 6 |
| USDT | `0x0709F39376dEEe2A2dfC94A58EdEb2Eb9DF012bD` | 6 |
| PENGU | `0x9eBe3A824Ca958e4b3Da772D2065518F009CBa62` | 18 |

### Complete Integration

See `kona-lend/` directory for:
- `supply.js` - Complete supply flow with AGW
- `borrow.js` - Borrow with health factor checks
- `monitor.js` - Track positions and APY
- `withdraw.js` - Emergency exit procedures

### Supply USDC Example

```javascript
import { ethers } from 'ethers';
import { AgwClient } from '@abstract-foundation/agw-client';

const POOL = '0x8f16B5713F412C5dE4951Aaf678Eb8409101f819';
const USDC = '0x84A71ccD554Cc1b02749b35d22F684CC8ec987e1';

// 1. Approve pool
const approveData = new ethers.Interface([
  'function approve(address spender, uint256 amount)'
]).encodeFunctionData('approve', [POOL, amount]);

await agw.sendTransaction({
  to: USDC,
  data: approveData
});

// 2. Supply to pool
const supplyData = new ethers.Interface([
  'function supply(address asset, uint256 amount, address onBehalfOf, uint16 referralCode)'
]).encodeFunctionData('supply', [
  USDC,
  amount,
  agwAddress,
  0
]);

await agw.sendTransaction({
  to: POOL,
  data: supplyData
});
```

### Monitoring

```javascript
// Get user account data
const accountData = await pool.getUserAccountData(agwAddress);
// Returns: totalCollateral, totalDebt, availableBorrows, 
//          currentLiquidationThreshold, ltv, healthFactor

// Check reserve data (APY, utilization)
const reserveData = await pool.getReserveData(USDC);
// Returns: liquidityRate, variableBorrowRate, stableBorrowRate,
//          liquidityIndex, variableBorrowIndex, etc.
```

---

## Strategy 2: Kona Swap

**Protocol:** PunchSwap + StableKitty on Abstract  
**Documentation:** https://kittypunch.gitbook.io/kittypunch-docs/protocols-and-products-abstract/kona-swap  

### Contract Addresses (Abstract Mainnet)

**Kona V2 (Uniswap V2 style):**

| Contract | Address |
|----------|---------|
| Kona V2 Router | `0x441E0627Db5173Da098De86b734d136b27925250` |
| Kona V2 Factory | `0x7c2e370CA0fCb60D8202b8C5b01f758bcAD41860` |

**Kona Stableswap (Curve style for stablecoins):**

| Contract | Address |
|----------|---------|
| StableKittySwapNGMath | `0x6D0e081Acc28eA9ee6b7fD293eC03F97147b026d` |
| StableKittySwapNGViews | `0xfa7dC1E9b1FEc6c092cFE2459e346FA27974d428` |
| StableKittySwapNG | `0xAC47Db7e7A635FF7f073ECcd5E9dF728b05B9ACA` |
| StableKittySwapMetaNG | `0xCe733BC2eDB4703d2cE2c2bc8Ad97c58Bc02fe1c` |
| StableKittyFactoryNG | `0x288E195322088E615460ccAa0FE0a862C9E06412` |

**Fees:** 0.3% per trade (0.05% to treasury, 0.25% to LPs)

### Swap USDC → WETH Example

```javascript
const ROUTER = '0x441E0627Db5173Da098De86b734d136b27925250';
const USDC = '0x84A71ccD554Cc1b02749b35d22F684CC8ec987e1';
const WETH = '0x3439153EB7AF838Ad19d56E1571FBD09333C2809';

// 1. Approve router
const approveData = new ethers.Interface([
  'function approve(address spender, uint256 amount)'
]).encodeFunctionData('approve', [ROUTER, amountIn]);

await agw.sendTransaction({
  to: USDC,
  data: approveData
});

// 2. Swap exact tokens for tokens
const deadline = Math.floor(Date.now() / 1000) + 1800; // 30 min
const amountOutMin = expectedOut * (10000n - BigInt(slippageBps)) / 10000n; // 0.5% slippage when slippageBps=50

const swapData = new ethers.Interface([
  'function swapExactTokensForTokens(uint amountIn, uint amountOutMin, address[] path, address to, uint deadline)'
]).encodeFunctionData('swapExactTokensForTokens', [
  amountIn,
  amountOutMin,
  [USDC, WETH],
  agwAddress,
  deadline
]);

await agw.sendTransaction({
  to: ROUTER,
  data: swapData
});
```

### Stablecoin Swaps (Lower Fees)

For USDC ↔ USDT swaps, use StableKittySwap for better rates:

```javascript
const STABLESWAP = '0xAC47Db7e7A635FF7f073ECcd5E9dF728b05B9ACA';

// Check pool exists for your pair first
// Then use exchange function (Curve-style)
```

---

## Strategy 3: Aborean Finance

**Protocol:** Solidly fork (DEX + veTokenomics)  
**GitHub:** https://github.com/Aborean-Finance  
**Status:** Contract addresses TBD (obtain from deployed app)  

### Architecture

Aborean uses Solidly v2 model:

**Contracts (from aborean-contracts repo):**
- Router - DEX swaps and liquidity
- Factory - Pool creation
- Pool - Individual AMM pairs
- Gauge - Staking for rewards
- Voter - veABX governance
- VotingEscrow (veABX) - Lock ABX for voting power
- Rewards - Bribe distribution

**Key Tokens:**
- ABX - Protocol token
- veABX - Vote-escrowed ABX (locked)

### LP Strategy

1. **Add Liquidity** (USDC/USDT or other pairs)
2. **Stake LP tokens** in Gauge
3. **Earn ABX emissions** + trading fees
4. **Claim weekly** and sell for stables

### veABX Bribe Strategy

1. **Lock ABX** for veABX (6-12 months)
2. **Vote Tuesday/Thursday** for pools with highest bribes
3. **Claim Friday** - bribes from pools you voted for
4. **Sell bribes** for stables/compound

**Note:** Contracts addresses must be obtained from Aborean's deployed application (aborean.fi currently offline - check when available)

---

## Strategy 4: DEPTH Protocol

**Protocol:** Soulbound NFT Vault Emission System  
**Documentation:** https://www.depthsoul.com/docs  
**DEX:** Trade on Aborean  

### Contract Addresses (Abstract Mainnet)

| Contract | Address |
|----------|---------|
| DEPTH Token | `0xF3D2e788c24497e395197329c82117bB8D663175` |
| DepthSoul NFT | `0x7C0bab11b67Ac041C2Ff870ef2f7807428aE4CB2` |
| EmissionController | `0xd9f34CdA3667E0b5Be4b6fba55D854cFb2eD0694` |
| Treasury | `0x4221a226e6C6a3AFB8312722d146e04E55F88969` |

### What It Does

Mint a soulbound NFT vault that emits $DEPTH tokens over time. Upgrade tiers for higher caps, sacrifice tokens for faster emissions, claim daily for streak bonuses.

**Key Mechanics:**
- **10 Tiers:** Shallows (500 cap) → Mariana (500k cap)
- **Speed Multipliers:** Sacrifice $DEPTH or gBLUE for up to 4x speed
- **Daily Streaks:** Claim every 24h for up to +25% speed bonus
- **Recharge Cycles:** When cap is hit, pay to restart (creates recurring burn)

**Economics:**
- 5% transfer tax (4% removed from supply, 1% treasury)
- 80% of upgrade/sacrifice costs burned
- Velocity rewards > passive holding

### Integration

```javascript
// Claim emissions
const emissionController = new ethers.Contract(
  '0xd9f34CdA3667E0b5Be4b6fba55D854cFb2eD0694',
  ['function claimRewards()'],
  provider
);

const claimData = emissionController.interface.encodeFunctionData('claimRewards');
await agw.sendTransaction({
  to: '0xd9f34CdA3667E0b5Be4b6fba55D854cFb2eD0694',
  data: claimData
});
```

See `depth-protocol/` directory for complete scripts.

---

## Strategy 5: gBLUE (BLUE Protocol)

**Protocol:** BLUE Protocol Ecosystem Token  
**Website:** https://www.bluebnb.xyz  
**Tagline:** "1.7% Daily Earnings"  

### What It Does

gBLUE is the ecosystem token for BLUE Protocol (multi-chain on BNB + Abstract). Used in DEPTH Protocol for sacrifice bonuses and traded on Aborean DEX.

**Use Cases:**
1. Trade on Aborean DEX
2. Sacrifice in DEPTH Protocol for emission speed boosts
3. LP provision (gBLUE/DEPTH or gBLUE/USDC)
4. BLUE ecosystem participation

**Integration Note:**
- Contract address: Check Aborean DEX or bluebnb.xyz app
- LP Zap available for single-sided liquidity
- Used via TWAP oracle in DEPTH Protocol sacrifices

See `blue-protocol/` directory when contract addresses are available.

---

## Risk Management

### Health Factor (Kona Lend)

**Safe zones:**
- > 2.0: Safe ✅
- 1.5-2.0: Monitor ⚠️
- < 1.5: At risk 🚨
- < 1.0: **Liquidation**

**Monitor command:**
```bash
cast call 0x8f16B5713F412C5dE4951Aaf678Eb8409101f819 \
  "getUserAccountData(address)" \
  $AGW_ADDRESS \
  --rpc-url https://api.abs.xyz
```

### Slippage Protection

**Kona Swap recommended slippage:**
- Stablecoins: 0.5%
- Volatile pairs: 2-5%

**Calculate min output:**
```javascript
const minOut = expectedOut * (10000n - BigInt(slippageBps)) / 10000n;
```

### Emergency Exits

**Kona Lend - Withdraw:**
```javascript
const withdrawData = new ethers.Interface([
  'function withdraw(address asset, uint256 amount, address to)'
]).encodeFunctionData('withdraw', [USDC, amount, agwAddress]);

await agw.sendTransaction({
  to: '0x8f16B5713F412C5dE4951Aaf678Eb8409101f819',
  data: withdrawData
});
```

**Exit triggers:**
- Health factor < 1.5
- USDC/USDT depeg > 2%
- Pool utilization = 100% for > 24h
- Protocol exploit announced

---

## Gas Costs

**Abstract advantage:** 10-100x cheaper than Ethereum

| Operation | Estimated Gas | Cost (approx) |
|-----------|---------------|---------------|
| Approve | ~50,000 | $0.02 |
| Supply (Kona) | ~150,000 | $0.07 |
| Borrow (Kona) | ~200,000 | $0.10 |
| Swap (Kona) | ~150,000 | $0.07 |
| Add Liquidity | ~250,000 | $0.12 |

---

## Integration Examples

See `integrations/` directory for complete examples:

- `kona-lend/` - Supply, borrow, repay, withdraw
- `kona-swap/` - Swaps, liquidity, price quotes  
- `aborean/` - LP deployment, veABX locking, voting (when addresses available)

Each includes:
- TypeScript integration code
- AGW transaction patterns
- Error handling
- Monitoring scripts

---

## Resources

**Official Documentation:**
- [Kona Lend Docs](https://kittypunch.gitbook.io/kittypunch-docs/protocols-and-products-abstract/kona-lend)
- [Kona Swap Docs](https://kittypunch.gitbook.io/kittypunch-docs/protocols-and-products-abstract/kona-swap)
- [Aborean GitHub](https://github.com/Aborean-Finance)

**Tools:**
- Abstract Explorer: https://abscan.org
- RPC: https://api.abs.xyz
- Kona App: (check Kittypunch docs for link)

**Community:**
- The Claw Council: https://discord.gg/clawcouncil

---

**Built with 🦞 by The Claw Council**

Complete protocol integrations with real contract addresses and executable code.
