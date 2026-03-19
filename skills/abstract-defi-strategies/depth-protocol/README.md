# DEPTH Protocol Integration

**Documentation:** https://www.depthsoul.com/docs  
**Type:** Soulbound NFT Vault with emission farming  
**Tokens:** $DEPTH + gBLUE sacrifices  

## Contract Addresses (Abstract Mainnet)

| Contract | Address |
|----------|---------|
| DEPTH Token | `0xF3D2e788c24497e395197329c82117bB8D663175` |
| DepthSoul NFT | `0x7C0bab11b67Ac041C2Ff870ef2f7807428aE4CB2` |
| EmissionController (Proxy) | `0xd9f34CdA3667E0b5Be4b6fba55D854cFb2eD0694` |
| Treasury | `0x4221a226e6C6a3AFB8312722d146e04E55F88969` |

## Overview

DEPTH is a soulbound NFT vault protocol. Each user gets one non-transferable NFT that emits $DEPTH tokens over time.

**Key Mechanics:**
- **Tiers:** Upgrade through 10 ocean tiers (Shallows → Mariana) to increase emission cap
- **Speed:** Sacrifice $DEPTH or gBLUE to earn faster (up to 4x)
- **Streaks:** Claim daily for speed bonuses (up to +25%)
- **Recharge:** When cap is hit, recharge to start new cycle

**Revenue Model:**
- 5% transfer tax (2% burn, 2% locked, 1% treasury)
- Tier upgrades: 80% burned
- Sacrifices: 80% burned (DEPTH) or 100% treasury (gBLUE)
- Recharge fees: 80% burned

## Integration

See scripts for:
- Minting DEPTH SOUL NFT
- Claiming emissions
- Sacrificing for speed
- Tier upgrades
- Recharging cycles

**gBLUE Integration:**
- Sacrifice gBLUE for speed bonuses
- gBLUE value determined by 30-min TWAP from Aborean pool
- 100% of gBLUE sacrifices go to treasury

## Resources

- [DEPTH Docs](https://www.depthsoul.com/docs)
- [DEPTH Token on Abscan](https://abscan.org/token/0xF3D2e788c24497e395197329c82117bB8D663175)
- [Aborean DEX](https://aborean.finance) - Trade DEPTH and gBLUE
