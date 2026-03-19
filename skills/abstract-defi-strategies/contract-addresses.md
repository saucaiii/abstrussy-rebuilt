# Abstract DeFi Protocol Addresses (Mainnet)

**Network:** Abstract (Chain ID: 2741)  
**RPC:** https://api.abs.xyz  
**Explorer:** https://abscan.org  

---

## Core Tokens

| Token | Address | Decimals |
|-------|---------|----------|
| USDC | `0x84A71ccD554Cc1b02749b35d22F684CC8ec987e1` | 6 |
| USDT | `0x0709F39376dEEe2A2dfC94A58EdEb2Eb9DF012bD` | 6 |
| WETH | `0x3439153EB7AF838Ad19d56E1571FBD09333C2809` | 18 |

---

## Kona Finance

**Type:** Aave V3 Fork (Lending/Borrowing)

| Contract | Address |
|----------|---------|
| Pool | `0x8f16B5713F412C5dE4951Aaf678Eb8409101f819` |
| Router | `0x441E0627Db5173Da098De86b734d136b27925250` |

**Resources:**
- Docs: https://kona.finance/docs
- Explorer: Check Abscan for verified contracts

---

## Aborean Finance

**Type:** Solidly Fork (DEX + veTokenomics)

| Contract | Address |
|----------|---------|
| Router | `0xE8142D2f82036B6FC1e79E4aE85cF53FBFfDC998` |
| PoolFactory | `0xF6cDfFf7Ad51caaD860e7A35d6D4075d74039a6B` |
| CLFactory | `0x8cfE21F272FdFDdf42851f6282c0f998756eEf27` |
| VotingEscrow (veABX) | `0x27B04370D8087e714a9f557c1EFF7901cea6bB63` |
| Voter | `0xC0F53703e9f4b79fA2FB09a2aeBA487FA97729c9` |
| NFT Position Manager | `0xa4890B89dC628baE614780079ACc951Fb0ECdC5F` |

**Resources:**
- Docs: https://aborean.fi/docs
- App: https://aborean.fi

---

## gBlue Protocol

**Type:** Liquidity Protocol

| Contract | Address |
|----------|---------|
| Router | `0x...` (verify from gBlue docs) |
| Factory | `0x...` |

**Resources:**
- Docs: https://gblue.fi/docs
- App: https://gblue.fi

---

## Important Notes

1. **ALWAYS VERIFY ADDRESSES** from official protocol docs before using
2. These addresses are for Abstract mainnet (Chain ID: 2741)
3. For testnet addresses, check protocol documentation
4. Contract addresses may change with protocol upgrades
5. Use block explorer (abscan.org) to verify contract is audited/verified

---

## How to Verify Addresses

```bash
# Check if contract is verified on Abscan
curl "https://api.abscan.org/api?module=contract&action=getabi&address=0x..."

# Check contract name/symbol for tokens
cast call <ADDRESS> "symbol()(string)" --rpc-url https://api.abs.xyz
cast call <ADDRESS> "name()(string)" --rpc-url https://api.abs.xyz
```

---

**Last Updated:** 2026-03-19  
**Status:** Verify all addresses from official protocol documentation before use
