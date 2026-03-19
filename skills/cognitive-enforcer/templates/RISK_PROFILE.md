# RISK_PROFILE.md - Risk Limits

Define your risk tolerance and position limits here.

## Portfolio Limits

**Maximum single position:** 20%  
*No more than 20% of total portfolio in one protocol*

**Maximum protocol concentration:** 30%  
*No more than 30% across all positions in one protocol*

**Minimum reserve (Tier 1 liquidity):** 15%  
*Always keep 15% in stablecoins or easily withdrawable assets*

**Maximum leverage:** 3x  
*Never exceed 3x leverage on any position*

---

## Risk Tiers

### Tier 1: Low Risk
- Audited protocols with >6 months track record
- Stablecoin-only strategies
- No leverage
- Reversible within hours

**Examples:** Kona USDC lending, Aborean USDC/USDT LP

### Tier 2: Medium Risk
- Audited protocols with >3 months track record
- Volatile asset exposure
- Leverage ≤2x
- Reversible within 24 hours

**Examples:** ETH/USDC LP, leveraged stablecoin strategies

### Tier 3: High Risk
- New protocols (<3 months)
- High leverage (>2x)
- Locked positions (veTokens)
- Irreversible or slow exits

**Examples:** veABX bribes, new DEX pools, leveraged volatile pairs

---

## Position Sizing by Risk Tier

**Tier 1 (Low):** Up to 20% per position  
**Tier 2 (Medium):** Up to 10% per position  
**Tier 3 (High):** Up to 5% per position  

---

## Stress Test Requirements

Before deploying capital, validate these scenarios:

### 1. Price Crash (-50%)
*What happens if the main asset drops 50%?*
- Collateral value halves
- Does health factor stay above 1.5?
- Can I still exit the position?

### 2. Liquidity Crunch (-30% volume)
*What if daily volume drops 30%?*
- Can I still exit my full position?
- How much slippage would I face?
- Is there alternative liquidity?

### 3. Yield Collapse (-50% APY)
*What if yield drops by half?*
- Is the position still worth it?
- Opportunity cost vs alternatives?
- When would I exit?

### 4. Gas Spike (10x normal)
*What if gas costs spike 10x?*
- Can I still afford to exit?
- What if I need emergency withdrawal?
- Do I have enough ETH for gas?

**All four tests must pass before deploying capital.**

---

## Emergency Exit Triggers

**Automatic exit if:**
- Protocol TVL drops >50% in 24h
- Stablecoin depeg >2%
- Health factor <1.5 (for leveraged positions)
- Oracle failure or manipulation detected
- Protocol pause or exploit announced

**Manual review if:**
- Position down >25%
- APY drops below minimum threshold
- Better opportunity identified (>2x current APY)
- Protocol warning from auditors/community

---

## Customization

**Adjust these limits based on:**
- Your total capital size
- Risk tolerance
- Time commitment
- Experience level

**Conservative:** Lower all percentages by half  
**Aggressive:** Can increase limits, but never exceed 2x these values  

---

**Remember:** These limits exist to protect you. The cognitive-enforcer will validate every capital action against this profile.
