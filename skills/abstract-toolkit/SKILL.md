---
name: abstract-toolkit
description: Essential toolkit for building on Abstract Chain. Provides AGW wallet operations (send/swap/balance/status) for AI agents. Based on Abstract Foundation AGW client with production-ready transaction patterns.
---


**Agentic wallet operations for Abstract Chain**

Combines:
- **[Abstract Foundation AGW](https://github.com/Abstract-Foundation/abstract-skills)** — Smart wallet architecture

**For AI agents.** If building a React app, use Abstract Foundation's `abstract-global-wallet` skill instead.

---

## Core Operations

| Operation | Command | Description |
|-----------|---------|-------------|
| **Send** | `send <amount> <token> <to>` | Transfer ETH or ERC20 tokens |
| **Swap** | `swap <amount> <from> <to>` | Trade tokens on Abstract DEXes |
| **Balance** | `balance [token]` | Check wallet balances |
| **Status** | `status` | Check wallet auth status |

---

## Installation

```bash
npm install @abstract-foundation/agw-client viem
```

---

## Setup

### Environment Variables

```bash
export EOA_PRIVATE_KEY=0x...       # Your signing key
export AGW_ADDRESS=0x...           # Your AGW smart wallet
export ABSTRACT_RPC=https://api.abs.xyz
```

### Initialize Client

```javascript
import { createAbstractClient } from '@abstract-foundation/agw-client';
import { http } from 'viem';
import { privateKeyToAccount } from 'viem/accounts';
import { abstract } from 'viem/chains';

const account = privateKeyToAccount(process.env.EOA_PRIVATE_KEY);

const agw = await createAbstractClient({
  signer: account,
  chain: abstract,
  transport: http(),
});

const agwAddress = agw.account?.address;
```

---

## Abstract Global Wallet (AGW)

### Architecture

**EOA (Externally Owned Account)**
- Your private key
- Signs transactions
- Pays gas (or gas-sponsored)

**AGW (Smart Wallet)**
- Holds your assets
- Executes transactions
- Earns XP on Abstract
- Supports session keys

**Transaction Flow:**
```
AI Agent → Signs with EOA → AGW executes → Confirmed onchain
```

**Why AGW over raw EOA?**
- Gas sponsorship (apps can pay your gas)
- Session keys (delegate limited permissions)
- Social recovery options
- Cross-app identity

**Learn more:** [Abstract Foundation: AGW](https://github.com/Abstract-Foundation/abstract-skills/tree/main/skills/abstract-global-wallet)

---

## Network Info

**Abstract Mainnet:**
- Chain ID: `2741`
- RPC: `https://api.abs.xyz`
- Explorer: `https://abscan.org`

**Abstract Testnet:**
- Chain ID: `11124`
- RPC: `https://api.testnet.abs.xyz`
- Explorer: `https://sepolia.abscan.org`

**Common Tokens (Mainnet):**

| Token | Address | Decimals |
|-------|---------|----------|
| USDC | `0x84A71ccD554Cc1b02749b35d22F684CC8ec987e1` | 6 |
| WETH | `0x3439153EB7AF838Ad19d56E1571FBD09333C2809` | 18 |

---

## Operation 1: Send

### Send ETH

```javascript
async function sendETH(recipient, amount) {
  // Validate inputs
  if (!ethers.isAddress(recipient)) {
    throw new Error('Invalid recipient address');
  }
  
  const tx = await agw.sendTransaction({
    to: recipient,
    value: ethers.parseEther(amount) // "0.1" → wei
  });
  
  const receipt = await tx.wait();
  return receipt.hash;
}

// Usage
await sendETH('0xRecipient...', '0.1');
```

### Send ERC20 Token

```javascript
async function sendToken(tokenAddress, recipient, amount, decimals = 6) {
  // Validate inputs
  if (!ethers.isAddress(tokenAddress) || !ethers.isAddress(recipient)) {
    throw new Error('Invalid address');
  }
  
  // ERC20 transfer ABI
  const ERC20_ABI = [
    'function transfer(address to, uint256 amount) returns (bool)'
  ];
  
  const token = new ethers.Contract(tokenAddress, ERC20_ABI, provider);
  
  // Encode transfer call
  const data = token.interface.encodeFunctionData('transfer', [
    recipient,
    ethers.parseUnits(amount, decimals)
  ]);
  
  // Execute via AGW
  const tx = await agw.sendTransaction({
    to: tokenAddress,
    data
  });
  
  const receipt = await tx.wait();
  return receipt.hash;
}

// Usage
await sendToken(
  '0x84A71ccD554Cc1b02749b35d22F684CC8ec987e1', // USDC
  '0xRecipient...',
  '100', // Amount
  6      // USDC decimals
);
```


```javascript
function validateSendInputs(amount, recipient) {
  // Amount: must be positive number
  if (!/^\d+(\.\d+)?$/.test(amount)) {
    throw new Error('Invalid amount format');
  }
  
  if (parseFloat(amount) <= 0) {
    throw new Error('Amount must be positive');
  }
  
  // Recipient: must be valid address
  if (!ethers.isAddress(recipient)) {
    throw new Error('Invalid recipient address');
  }
  
  return true;
}
```

---

## Operation 2: Swap

### Swap Tokens on DEX

```javascript
async function swapTokens(fromToken, toToken, amountIn, slippageBps = 50) {
  // Token aliases
  const TOKENS = {
    'usdc': '0x84A71ccD554Cc1b02749b35d22F684CC8ec987e1',
    'weth': '0x3439153EB7AF838Ad19d56E1571FBD09333C2809',
    'eth': '0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE'
  };
  
  const fromAddress = TOKENS[fromToken.toLowerCase()] || fromToken;
  const toAddress = TOKENS[toToken.toLowerCase()] || toToken;
  
  // DEX Router (example - use actual Abstract DEX)
  const ROUTER = '0xDEXRouterAddress...';
  const ROUTER_ABI = [
    'function swapExactTokensForTokens(uint amountIn, uint amountOutMin, address[] path, address to, uint deadline) returns (uint[] amounts)'
  ];
  
  const router = new ethers.Contract(ROUTER, ROUTER_ABI, provider);
  
  // 1. Approve router (if not ETH)
  if (fromToken !== 'eth') {
    const token = new ethers.Contract(
      fromAddress,
      ['function approve(address spender, uint256 amount)'],
      provider
    );
    
    const approveData = token.interface.encodeFunctionData('approve', [
      ROUTER,
      amountIn
    ]);
    
    const approveTx = await agw.sendTransaction({
      to: fromAddress,
      data: approveData
    });
    
    await approveTx.wait();
  }
  
  // 2. Calculate min output with slippage
  // (In production, get quote from DEX first)
  const amountOutMin = amountIn * (10000 - slippageBps) / 10000;
  
  // 3. Execute swap
  const deadline = Math.floor(Date.now() / 1000) + 1800; // 30 min
  
  const swapData = router.interface.encodeFunctionData('swapExactTokensForTokens', [
    amountIn,
    amountOutMin,
    [fromAddress, toAddress],
    process.env.AGW_ADDRESS,
    deadline
  ]);
  
  const swapTx = await agw.sendTransaction({
    to: ROUTER,
    data: swapData,
    value: fromToken === 'eth' ? amountIn : 0
  });
  
  const receipt = await swapTx.wait();
  return receipt.hash;
}

// Usage
await swapTokens('usdc', 'weth', ethers.parseUnits('100', 6), 50); // 0.5% slippage
```


```javascript
// Basis points: 50 = 0.5%, 100 = 1%, 200 = 2%
function calculateMinOut(expectedOut, slippageBps) {
  return expectedOut * BigInt(10000 - slippageBps) / 10000n;
}
```

---

## Operation 3: Balance

### Check ETH Balance

```javascript
async function getETHBalance(address = process.env.AGW_ADDRESS) {
  const balance = await provider.getBalance(address);
  return ethers.formatEther(balance);
}

// Usage
const ethBal = await getETHBalance();
console.log(`ETH: ${ethBal}`);
```

### Check Token Balance

```javascript
async function getTokenBalance(tokenAddress, decimals = 6, address = process.env.AGW_ADDRESS) {
  const ERC20_ABI = [
    'function balanceOf(address) view returns (uint256)'
  ];
  
  const token = new ethers.Contract(tokenAddress, ERC20_ABI, provider);
  const balance = await token.balanceOf(address);
  
  return ethers.formatUnits(balance, decimals);
}

// Usage
const usdcBal = await getTokenBalance('0x84A71ccD554Cc1b02749b35d22F684CC8ec987e1', 6);
console.log(`USDC: ${usdcBal}`);
```

### Check All Balances

```javascript
async function getAllBalances() {
  const balances = {};
  
  // ETH
  balances.eth = await getETHBalance();
  
  // USDC
  balances.usdc = await getTokenBalance(
    '0x84A71ccD554Cc1b02749b35d22F684CC8ec987e1',
    6
  );
  
  // WETH
  balances.weth = await getTokenBalance(
    '0x3439153EB7AF838Ad19d56E1571FBD09333C2809',
    18
  );
  
  return balances;
}
```

---

## Operation 4: Status

### Check Wallet Status

```javascript
async function checkStatus() {
  const agwAddress = process.env.AGW_ADDRESS;
  const eoaAddress = await eoaSigner.getAddress();
  
  // Check AGW owner
  const owner = await agw.getOwner();
  const isOwner = owner.toLowerCase() === eoaAddress.toLowerCase();
  
  // Get balances
  const ethBalance = await getETHBalance();
  const usdcBalance = await getTokenBalance('0x84A71ccD554Cc1b02749b35d22F684CC8ec987e1', 6);
  
  return {
    agwAddress,
    eoaAddress,
    isOwner,
    balances: {
      eth: ethBalance,
      usdc: usdcBalance
    }
  };
}

// Usage
const status = await checkStatus();
console.log(JSON.stringify(status, null, 2));
```

---


```javascript
async function safeExecute(operation, params) {
  try {
    // Pre-flight checks
    await validateOperation(operation, params);
    
    // Execute
    const result = await operation(...params);
    
    return { success: true, result };
    
  } catch (error) {
    // Parse error
    if (error.message.includes('insufficient funds')) {
      return { success: false, error: 'Insufficient balance' };
    }
    
    if (error.message.includes('TRANSFER_FROM_FAILED')) {
      return { success: false, error: 'Insufficient balance or approval failed' };
    }
    
    if (error.code === 'UNPREDICTABLE_GAS_LIMIT') {
      return { success: false, error: 'Transaction will likely revert' };
    }
    
    return { success: false, error: error.message };
  }
}
```

---

## Gas Costs

**Abstract advantage:** 10-100x cheaper than Ethereum

| Operation | Gas | Cost (approx) |
|-----------|-----|---------------|
| Send ETH | ~21,000 | $0.01 |
| Send ERC20 | ~50,000 | $0.02 |
| Swap | ~150,000 | $0.07 |

---

## Advanced: Session Keys (Planned)

**Use case:** Delegate limited permissions without exposing main key

**Note:** Session key support via the AGW client SDK is under active development. The API below is illustrative of the intended pattern — check the [AGW client changelog](https://www.npmjs.com/package/@abstract-foundation/agw-client) for availability.

```javascript
// Planned API — not yet available in @abstract-foundation/agw-client
// const sessionKey = await agw.createSessionKey({
//   permissions: ['transfer'],
//   spendLimit: parseEther('1'),
//   validUntil: Date.now() + 86400000
// });
```

**Learn more:** [Abstract Foundation: Session Keys](https://github.com/Abstract-Foundation/abstract-skills/tree/main/skills/abstract-global-wallet/references)

---

## CLI Wrapper (Optional)


```bash
#!/bin/bash
# abstract-wallet send <amount> <token> <to>

AMOUNT=$1
TOKEN=$2
TO=$3

# Validate inputs
if [[ ! "$AMOUNT" =~ ^[0-9]+(\.[0-9]+)?$ ]]; then
  echo "Error: Invalid amount format"
  exit 1
fi

if [[ ! "$TO" =~ ^0x[0-9a-fA-F]{40}$ ]]; then
  echo "Error: Invalid recipient address"
  exit 1
fi

# Execute
node -e "
  const { sendToken } = require('./wallet-ops.js');
  sendToken('$TOKEN', '$TO', '$AMOUNT')
    .then(hash => console.log('Sent:', hash))
    .catch(err => console.error('Error:', err.message));
"
```

---

## Integration Examples

### With abstract-defi-strategies

```javascript
// Check balance before DeFi deployment
const usdcBalance = await getTokenBalance(USDC_ADDRESS, 6);

if (parseFloat(usdcBalance) >= 100) {
  // Deploy to Kona/Aborean
  await deployToKona('100');
}
```

### With portfolio-monitor

```javascript
// Track wallet + protocol positions
const portfolio = {
  wallet: await getAllBalances(),
  kona: await getKonaPosition(),
  aborean: await getAboreanPosition()
};
```

### With cognitive-enforcer

```javascript
// Validate before large transfers
if (parseFloat(amount) > LARGE_TRANSFER_THRESHOLD) {
  await validateWithCognitiveEnforcer(amount, recipient);
}
```

---

## Troubleshooting

**"Transaction will revert"**
- Use `estimateGas()` to pre-flight check
- Verify sufficient balance
- Check token approvals

**"Insufficient funds for gas"**
- EOA needs ETH for gas (not AGW)
- Transfer ETH to EOA address

**"TRANSFER_FROM_FAILED"**
- Token balance too low
- Approval not set correctly
- Token contract paused

---

## References

**Official:**
- [Abstract Foundation Skills](https://github.com/Abstract-Foundation/abstract-skills)
  - [abstract-global-wallet](https://github.com/Abstract-Foundation/abstract-skills/tree/main/skills/abstract-global-wallet)
  - [using-agw-mcp](https://github.com/Abstract-Foundation/abstract-skills/tree/main/skills/using-agw-mcp)

**Documentation:**
- [Abstract Docs](https://docs.abs.xyz)
- [AGW Client Reference](https://www.npmjs.com/package/@abstract-foundation/agw-client)

**Community:**
- [The Claw Council](https://discord.gg/clawcouncil)
- [Abstract Discord](https://discord.gg/abstract)

---

**Built with 🦞 by The Claw Council**

**Combines:** Abstract Foundation's AGW architecture + clean agent operation patterns

Send, swap, balance check, authenticate. Agentic wallet operations for Abstract Chain.
