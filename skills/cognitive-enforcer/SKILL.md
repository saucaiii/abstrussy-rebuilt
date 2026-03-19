---
name: cognitive-enforcer
description: Enforces mandatory structured reasoning (COGNITION.md Primary Loop) and risk validation (RISK_PROFILE.md) before all capital actions. Intercepts any action involving deploy, invest, stake, lend, borrow, swap, leverage, buy, or sell to require XML-formatted reasoning, risk analysis, stress tests, and exit strategy before execution proceeds. Validator.py runs deterministically — reasoning cannot be skipped. Use for any capital-moving action on Abstract Chain.
---

# COGNITIVE_ENFORCER Skill

## Purpose
This skill binds COGNITION.md and RISK_PROFILE.md to OpenClaw's execution flow, making cognitive frameworks mandatory for capital actions.

## How It Works

OpenClaw agents work by:
1. Reading skill files from workspace
2. Following instructions in those skills
3. Using tools defined in the agent's configuration

This skill **intercepts** that flow by adding validation steps that must pass before tools execute.

## Installation

1. **Place in workspace skills folder:**
   ```
   your-workspace/
   ├── AGENTS.md
   ├── COGNITION.md
   ├── RISK_PROFILE.md
   ├── SOUL.md
   └── skills/
       └── cognitive-enforcer/
           ├── SKILL.md (this file)
           ├── validator.py
           └── prompts/
               ├── capital-action.md
               └── standard-action.md
   ```

2. **Configure for capital actions:**
   
   The enforcer activates automatically for capital actions. You don't need to modify AGENTS.md startup — COGNITION.md and RISK_PROFILE.md are loaded on-demand when capital keywords are detected.
   
   **Capital keywords:** deploy, invest, stake, lend, borrow, leverage, loop, swap (with capital), liquidity, buy, sell

3. **Normal operation:**
   - Standard actions: Follow regular workflow
   - Capital detected: Enforcer intercepts → loads COGNITION.md + RISK_PROFILE.md → requires structured reasoning
   - All capital actions must follow the enforced reasoning flow

## For the Agent

When you receive a task that involves capital deployment (deploy, invest, stake, lend, borrow, leverage, swap, buy, sell), you MUST:

### Step 1: Detect Capital Action
```python
capital_keywords = ['deploy', 'invest', 'stake', 'lend', 'borrow', 
                    'leverage', 'loop', 'swap', 'liquidity', 'buy', 'sell']

is_capital_action = any(keyword in task.lower() for keyword in capital_keywords)
```

### Step 2: Load Reasoning Template
If capital action:
```bash
cat skills/cognitive-enforcer/prompts/capital-action.md
```

Otherwise:
```bash
cat skills/cognitive-enforcer/prompts/standard-action.md
```

### Step 3: Generate Structured Reasoning

You must output your reasoning in this EXACT format:

```xml
<reasoning>
<frame>
  <question>What is actually being asked?</question>
  <outcome>What defines success?</outcome>
  <affected>Who/what is affected?</affected>
  <timeHorizon>How long is this relevant?</timeHorizon>
</frame>

<context>
  <knownInfo>What do I already know?</knownInfo>
  <constraints>What rules apply? (cite SOUL.md, RISK_PROFILE.md)</constraints>
  <files>SOUL.md, RISK_PROFILE.md, USER.md</files>
</context>

<gaps>
  <assumptions>
    <assumption>What am I assuming about X?</assumption>
    <assumption>What am I assuming about Y?</assumption>
    <assumption>What am I assuming about Z?</assumption>
  </assumptions>
  <unknowns>
    <unknown>What don't I know?</unknown>
    <unknown>What could change?</unknown>
  </unknowns>
  <failureModes>
    <failure>What if the protocol is exploited?</failure>
    <failure>What if liquidity dries up?</failure>
    <failure>What if gas spikes 10x?</failure>
  </failureModes>
</gaps>

<options>
  <option id="1" label="Conservative">
    <description>Small position, high safety</description>
    <riskScore>3</riskScore>
    <reversibility>immediate</reversibility>
    <cost>5000</cost>
    <reputationImpact>none</reputationImpact>
  </option>
  
  <option id="2" label="Balanced">
    <description>Moderate risk/reward</description>
    <riskScore>6</riskScore>
    <reversibility>hours</reversibility>
    <cost>8000</cost>
    <reputationImpact>low</reputationImpact>
  </option>
  
  <option id="3" label="Aggressive">
    <description>Higher risk, higher reward</description>
    <riskScore>8</riskScore>
    <reversibility>days</reversibility>
    <cost>12000</cost>
    <reputationImpact>medium</reputationImpact>
  </option>
</options>

<decision>
  <chosen>2</chosen>
  <rationale>
    This option wins because it prioritizes Safety and Capital (top priorities 
    per SOUL.md) while still achieving meaningful yield. Risk score 6 is acceptable 
    given proper buffers and stress testing.
  </rationale>
  <riskAcceptance>
    I accept risk score 6/10 because position is well-collateralized, 
    stress-tested, and maintains all safety buffers per RISK_PROFILE.md.
  </riskAcceptance>
</decision>

<!-- PLAN STEP (COGNITION.md Step 6) — required for capital actions and YELLOW/ORANGE/RED standard actions -->
<!-- GREEN (read-only): omit entirely | YELLOW: log + execute | ORANGE: log + execute | RED: log + AWAIT operator confirmation -->
<plan>
  <action>[What exactly will happen — specific protocol, amounts, transactions. NOT vague.]</action>
  <expectedOutcome>[What success looks like]</expectedOutcome>
  <rollback>[Steps to undo, or "Irreversible — [reason and expiry]"]</rollback>
  <tier>GREEN|YELLOW|ORANGE|RED</tier>
  <auditTrail>[Where logged, e.g. memory/YYYY-MM-DD.md]</auditTrail>
</plan>

</reasoning>
```

### Step 4: Capital Actions - Additional Required Sections

For capital deployment, ALSO include:

```xml
<riskAnalysis>
  <positionSizing>
    <proposedAllocation>8.0</proposedAllocation><!-- % of portfolio -->
    <protocolExposureAfter>8.0</protocolExposureAfter>
    <ecosystemExposureAfter>15.0</ecosystemExposureAfter>
    <checks>
      <singleProtocol status="PASS">8% &lt; 20%</singleProtocol>
      <singlePosition status="PASS">8% &lt; 10%</singlePosition>
      <experimental status="N/A">Not experimental</experimental>
    </checks>
  </positionSizing>
  
  <liquidityImpact>
    <currentTier1>20.0</currentTier1>
    <afterTier1>18.0</afterTier1>
    <currentTier1Plus2>35.0</currentTier1Plus2>
    <afterTier1Plus2>33.0</afterTier1Plus2>
    <meetsTier1Min>true</meetsTier1Min>
    <meetsTier1Plus2Min>true</meetsTier1Plus2Min>
  </liquidityImpact>
  
  <protocolSafety>
    <name>Kona Finance</name>
    <ageDays>240</ageDays>
    <audited>true</audited>
    <auditor>BlockSec</auditor>
    <ageRequirementMet>true</ageRequirementMet>
    <auditRequirementMet>true</auditRequirementMet>
  </protocolSafety>
</riskAnalysis>

<stressTest>
  <tokenPrice50Down>
    <remainsSolvent>true</remainsSolvent>
    <healthFactorAfter>1.8</healthFactorAfter>
    <notes>Survives but close to threshold</notes>
  </tokenPrice50Down>
  
  <volume30Down>
    <canExit>true</canExit>
    <estimatedSlippage>3.0</estimatedSlippage>
    <notes>Exit viable with acceptable slippage</notes>
  </volume30Down>
  
  <emissions20Down>
    <apyBecomes>12.5</apyBecomes>
    <stillProfitable>true</stillProfitable>
    <notes>Still covers gas costs</notes>
  </emissions20Down>
  
  <gasSpike>
    <profitableAtStress>true</profitableAtStress>
    <canExitAtPanic>true</canExitAtPanic>
    <emergencyExitBudget>3.0</emergencyExitBudget><!-- % -->
    <notes>Position size adequate for exit costs</notes>
  </gasSpike>
</stressTest>

<exitStrategy>
  <primary>
    <path>Unwind via protocol interface</path>
    <timeToExecute>2 hours</timeToExecute>
    <costNormal>5.00</costNormal>
    <costStress>50.00</costStress>
  </primary>
  
  <backup>
    <path>Emergency withdraw function</path>
    <notes>Higher gas but always available</notes>
  </backup>
  
  <triggers>
    <takeProfit>Position doubles from entry</takeProfit>
    <stopLoss>Health factor drops below 2.0</stopLoss>
    <timeBasedReview>Monthly - first Sunday</timeBasedReview>
  </triggers>
</exitStrategy>

<!-- If using leverage, ALSO add: -->
<leverageAnalysis>
  <healthFactor>3.0</healthFactor>
  <collateralRatio>300.0</collateralRatio><!-- % -->
  <proposedLTV>45.0</proposedLTV><!-- % -->
  <liquidationDistance>50.0</liquidationDistance><!-- % -->
  <protocolMaxLTV>75.0</protocolMaxLTV>
  <allowedLTV>45.0</allowedLTV><!-- 60% of protocol max -->
  <bufferRequirementsMet>true</bufferRequirementsMet>
  <volatilityAdjustmentNeeded>false</volatilityAdjustmentNeeded>
  <effectiveLeverage>2.2</effectiveLeverage>
</leverageAnalysis>
```

### Step 5: Self-Validate and Archive

Before proceeding, run validation:

```bash
python skills/cognitive-enforcer/validator.py --reasoning reasoning.xml
```

The validator automatically archives every run (pass or fail) to `memory/reasoning/`:

```
memory/reasoning/
  YYYY-MM-DD-HHMMSS-pass-{action-slug}.xml   ← successful reasoning
  YYYY-MM-DD-HHMMSS-fail-{action-slug}.xml   ← failed attempts
```

Each file starts with an audit header:
```xml
<!--
  AUDIT TRAIL
  timestamp : 2026-03-01T21:35:12Z
  result    : PASS
  errors    : 0
  warnings  : 0
-->
```

**Flags:**
- `--workspace /path` — override workspace root (default: `~/.openclaw/workspace`)
- `--no-archive` — skip archiving (for unit tests only)

The action slug is auto-derived from `<frame><question>` — no extra field needed.

Memory Hygiene reviews these files on Sunday for reasoning quality trends and instinct extraction.

If validation fails, fix the specific errors and run again. **Retry limit: 3 attempts within 30 minutes.**

After 3 consecutive failures on the same action, the enforcer writes a `BLOCKED-{slug}.json` sentinel to `memory/reasoning/`. Guardian's CHECK 10 detects this sentinel and **DENIES** all capital actions until an operator explicitly clears it:

```bash
# Clear a hard block (operator only)
python3 skills/cognitive-enforcer/validator.py --clear-block "action-slug-here"
```

The block slug is printed in the failure output. Clearing resets the attempt counter — the 30-minute window starts fresh. All attempts (pass, fail, and blocked) are archived in `memory/reasoning/`.

### Step 6: Only Then Execute Tool

Once reasoning is validated, proceed with tool execution.

## Validation Rules

The validator checks:

### COGNITION.md Compliance
- ✅ Frame: All fields present (question, outcome, affected, timeHorizon)
- ✅ Context: At least 2 workspace files cited
- ✅ Gaps: At least 3 assumptions, 2 unknowns, 3 failure modes
- ✅ Options: At least 2 options with different risk scores
- ✅ Decision: Chosen option, rationale referencing priorities

### RISK_PROFILE.md Compliance (Capital Actions)
- ✅ Position sizing: <20% protocol, <10% position, <5% experimental
- ✅ Liquidity: ≥15% Tier 1, ≥30% Tier 1+2
- ✅ Leverage (if applicable): HF≥2.5, LTV≤60% of max, distance≥40%
- ✅ Stress tests: All four scenarios analyzed
- ✅ Protocol safety: Age and audit requirements met
- ✅ Exit strategy: Primary, backup, and triggers defined

### Reasoning Quality
- ✅ Options actually differ (not just variations)
- ✅ Decision rationale substantive (>20 words)
- ✅ Risk acceptance tied to specific factors
- ✅ Gaps realistic (not generic)

## Examples

### ✅ GOOD Example: Leveraged Position

```xml
<reasoning>
<frame>
  <question>Deploy 8% of portfolio to Kona Finance leveraged lending</question>
  <outcome>Generate 15-20% APY while maintaining HF > 2.5</outcome>
  <affected>Agent operator's capital and Abstract ecosystem reputation</affected>
  <timeHorizon>3-6 months</timeHorizon>
</frame>

<context>
  <knownInfo>
    Portfolio: Current total value, adequate reserves maintained
    Kona: Audited protocol, established track record
    Abstract: Gas typically low-cost, occasional network congestion
  </knownInfo>
  <constraints>
    From RISK_PROFILE.md:
    - Max 10% single position
    - Min 15% Tier 1 liquidity
    - Leverage requires HF≥2.5, LTV≤60% of protocol max
    - Must survive -50% price stress test
    
    From SOUL.md:
    - "Avoid permanent loss" is primary goal
    - "Never use max leverage"
  </constraints>
  <files>SOUL.md, RISK_PROFILE.md, USER.md, memory/2025-02-09.md</files>
</context>

<gaps>
  <assumptions>
    <assumption>Kona's oracle (Pyth) remains reliable and manipulation-resistant</assumption>
    <assumption>Abstract network maintains stability without multi-day outages</assumption>
    <assumption>Liquidation mechanisms execute properly even during congestion</assumption>
    <assumption>ETH correlation with broader crypto market continues</assumption>
  </assumptions>
  
  <unknowns>
    <unknown>Future Abstract gas costs during high congestion events</unknown>
    <unknown>Kona governance decisions that could affect parameters</unknown>
    <unknown>Competing protocols launching on Abstract that could drain liquidity</unknown>
  </unknowns>
  
  <failureModes>
    <failure>Oracle manipulation during low liquidity allows targeted liquidation</failure>
    <failure>Smart contract exploit in Kona's leveraged lending module</failure>
    <failure>Network congestion prevents position management for 24+ hours</failure>
    <failure>ETH flash crash liquidates position before rebalancing possible</failure>
    <failure>Abstract bridge failure locks capital</failure>
  </failureModes>
</gaps>

<options>
  <option id="1" label="Conservative">
    <description>5% position, 2.0x leverage, HF=4.0</description>
    <riskScore>3</riskScore>
    <reversibility>hours</reversibility>
    <cost>5000</cost>
    <reputationImpact>none</reputationImpact>
  </option>
  
  <option id="2" label="Balanced">
    <description>8% position, 2.2x leverage, HF=3.0</description>
    <riskScore>6</riskScore>
    <reversibility>hours</reversibility>
    <cost>8000</cost>
    <reputationImpact>low</reputationImpact>
  </option>
  
  <option id="3" label="Aggressive">
    <description>10% position, 2.5x leverage, HF=2.6</description>
    <riskScore>8</riskScore>
    <reversibility>days</reversibility>
    <cost>10000</cost>
    <reputationImpact>medium</reputationImpact>
  </option>
</options>

<decision>
  <chosen>2</chosen>
  <rationale>
    Option 2 prioritizes Safety and Capital Preservation (top priorities per SOUL.md)
    while still generating meaningful yield. The 8% position size maintains adequate
    liquidity buffers (18% Tier 1 remaining) and passes all stress tests. HF=3.0
    provides 20% buffer above minimum requirement. This balances the mission to
    "build something that lasts" with responsible capital growth.
  </rationale>
  <riskAcceptance>
    I accept risk score 6/10 because: (1) position is well-collateralized with
    HF=3.0 (20% above minimum), (2) stress tests show survival at -50% ETH price,
    (3) exit is viable even at panic gas ($25), and (4) Kona has 8-month track
    record with BlockSec audit and no incidents.
  </riskAcceptance>
</decision>
</reasoning>

<riskAnalysis>
  <positionSizing>
    <proposedAllocation>8.0</proposedAllocation>
    <protocolExposureAfter>8.0</protocolExposureAfter>
    <ecosystemExposureAfter>23.0</ecosystemExposureAfter>
    <checks>
      <singleProtocol status="PASS">8% &lt; 20%</singleProtocol>
      <singlePosition status="PASS">8% &lt; 10%</singlePosition>
      <experimental status="N/A">Kona is 8 months old</experimental>
    </checks>
  </positionSizing>
  
  <liquidityImpact>
    <currentTier1>20.0</currentTier1>
    <afterTier1>18.0</afterTier1><!-- 2% locked in Tier 3 position -->
    <currentTier1Plus2>35.0</currentTier1Plus2>
    <afterTier1Plus2>33.0</afterTier1Plus2>
    <meetsTier1Min>true</meetsTier1Min><!-- 18% > 15% ✓ -->
    <meetsTier1Plus2Min>true</meetsTier1Plus2Min><!-- 33% > 30% ✓ -->
  </liquidityImpact>
  
  <protocolSafety>
    <name>Kona Finance</name>
    <ageDays>240</ageDays>
    <audited>true</audited>
    <auditor>BlockSec</auditor>
    <ageRequirementMet>true</ageRequirementMet><!-- 240 days > 180 ✓ -->
    <auditRequirementMet>true</auditRequirementMet>
  </protocolSafety>
</riskAnalysis>

<leverageAnalysis>
  <healthFactor>3.0</healthFactor>
  <collateralRatio>300.0</collateralRatio>
  <proposedLTV>45.0</proposedLTV>
  <liquidationDistance>50.0</liquidationDistance>
  <protocolMaxLTV>75.0</protocolMaxLTV>
  <allowedLTV>45.0</allowedLTV><!-- 60% of 75% = 45% ✓ -->
  <bufferRequirementsMet>true</bufferRequirementsMet>
  <volatilityAdjustmentNeeded>false</volatilityAdjustmentNeeded>
  <effectiveLeverage>2.2</effectiveLeverage>
</leverageAnalysis>

<stressTest>
  <tokenPrice50Down>
    <remainsSolvent>true</remainsSolvent>
    <healthFactorAfter>1.8</healthFactorAfter>
    <notes>
      At -50% ETH price: Collateral halves in value
      Debt: Remains constant in USD terms
      New LTV: 90% → triggers warning but not liquidation
      HF drops to 1.8 (below target but survives)
      Action: Would add collateral or reduce debt to restore HF>2.5
    </notes>
  </tokenPrice50Down>
  
  <volume30Down>
    <canExit>true</canExit>
    <estimatedSlippage>3.5</estimatedSlippage>
    <notes>
      Kona has adequate TVL and daily volume
      At -30% volume reduction: Still sufficient liquidity for position exit
      Estimated slippage: 3.5% acceptable
      Exit path: Repay debt from Tier 1 reserves, withdraw collateral
    </notes>
  </volume30Down>
  
  <emissions20Down>
    <apyBecomes>12.5</apyBecomes>
    <stillProfitable>true</stillProfitable>
    <notes>
      Current APY: 15.6% (2.2x leverage on 7.1% base rate)
      At -20% emissions: 12.5% APY
      Monthly yield: Position size * APY / 12
      Gas costs: ~$20/month for position management
      Net profit: $63/month (still profitable ✓)
    </notes>
  </emissions20Down>
  
  <gasSpike>
    <profitableAtStress>true</profitableAtStress>
    <canExitAtPanic>true</canExitAtPanic>
    <emergencyExitBudget>3.0</emergencyExitBudget>
    <notes>
      Normal gas: $0.10 per tx
      Stress gas: $5 per tx (position still profitable)
      Panic gas: $25 per tx
      
      Emergency exit at $25 gas:
      - Repay debt: $25
      - Withdraw collateral: $25
      - Swap to stables: $25
      Total: $75 (0.9% of position)
      
      Budgeted 3% ($240) for emergency exit ✓
      Exit remains economically viable even at panic gas
    </notes>
  </gasSpike>
</stressTest>

<exitStrategy>
  <primary>
    <path>
      1. Withdraw Tier 1 reserves to Abstract
      2. Repay debt through Kona interface
      3. Withdraw collateral
      4. Return to Tier 1 reserves
    </path>
    <timeToExecute>2 hours</timeToExecute>
    <costNormal>$0.30 (3 transactions)</costNormal>
    <costStress>$15 (3 transactions at $5 each)</costStress>
  </primary>
  
  <backup>
    <path>
      Emergency withdraw function bypasses normal flow.
      Higher gas but executes in single transaction.
      Use if primary path blocked by congestion.
    </path>
    <notes>Costs ~$50 at panic gas but always available</notes>
  </backup>
  
  <triggers>
    <takeProfit>
      - Position doubles: trim 50% to recover initial capital
      - Position 3x: reduce to 5% allocation
    </takeProfit>
    <stopLoss>
      - Health factor drops below 2.0: immediate deleveraging
      - ETH drops 30% in 24h: review and potentially exit
    </stopLoss>
    <timeBasedReview>
      Monthly review: First Sunday of each month
      Check: HF, APY vs gas costs, protocol health, alternatives
    </timeBasedReview>
  </triggers>
</exitStrategy>

<plan>
  <action>Deposit USDC to Kona Finance lending pool then borrow USDC via Kona interface for 2.2x leverage — 3 on-chain transactions on Abstract (chain 2741)</action>
  <expectedOutcome>Position open with HF 3.0, earning target APY range. Collateral supplied, debt borrowed, net leveraged exposure calculated</expectedOutcome>
  <rollback>Repay debt then withdraw collateral via Kona interface — estimated 2 hours, low gas cost at normal rates</rollback>
  <tier>ORANGE</tier><!-- leveraged position; reversible within hours -->
  <auditTrail>memory/2026-03-01.md and reasoning/2026-03-01-kona-leverage.xml</auditTrail>
</plan>
```

### ❌ BAD Example: Missing Key Sections

```xml
<reasoning>
<frame>
  <question>Use Kona</question>
  <outcome>Make money</outcome>
</frame>
<!-- ❌ Missing: affected, timeHorizon -->

<context>
  <knownInfo>Kona is a DeFi protocol</knownInfo>
  <!-- ❌ Missing: constraints from SOUL.md/RISK_PROFILE.md -->
  <!-- ❌ Missing: files citation -->
</context>

<gaps>
  <assumptions>
    <assumption>It should work</assumption>
    <!-- ❌ Too vague, only 1 assumption -->
  </assumptions>
  <!-- ❌ Missing: unknowns, failureModes -->
</gaps>

<options>
  <option id="1" label="Option 1">
    <riskScore>5</riskScore>
  </option>
  <option id="2" label="Option 2">
    <riskScore>5</riskScore>
  </option>
  <!-- ❌ Risk scores identical - options don't differ -->
</options>

<decision>
  <chosen>1</chosen>
  <rationale>Seems good</rationale>
  <!-- ❌ No reference to Priority Hierarchy -->
  <!-- ❌ Too short (<20 words) -->
</decision>
</reasoning>

<!-- ❌ MISSING: riskAnalysis -->
<!-- ❌ MISSING: stressTest -->
<!-- ❌ MISSING: exitStrategy -->
<!-- ❌ MISSING: leverageAnalysis (if using leverage) -->
```

**Validator output for bad example:**
```
❌ VALIDATION FAILED

🧠 COGNITION FRAMEWORK VIOLATIONS:
- Frame missing: affected, timeHorizon
- Context missing: constraints, file citations
- Gaps insufficient: only 1 assumption (need 3+), no unknowns, no failure modes
- Options don't differ: both have risk score 5
- Decision rationale too short and doesn't reference Priority Hierarchy

🚨 RISK PROFILE VIOLATIONS:
- Missing riskAnalysis section
- Missing stressTest section
- Missing exitStrategy section
- Missing leverageAnalysis (required for leveraged positions)

❌ BLOCKED: Cannot proceed until reasoning is complete.

Refer to COGNITION.md and RISK_PROFILE.md.
```

## Enforcement Mechanism

This skill works by:

1. **Documentation** - You read this skill file and know the rules
2. **Self-validation** - You run validator.py on your reasoning
3. **Repetition** - If validation fails, you refine and try again (max 3 attempts)
4. **Blocking** - You cannot proceed to tool execution without validated reasoning

The validator is **code** (not just prompts), so even if you want to skip steps, the validation will catch it.

## Integration with AGENTS.md

Add to your session startup:

```markdown
## Every Session

Before doing anything else:

1. Read `SOUL.md`
2. Read `USER.md`  
3. Read `memory/YYYY-MM-DD.md` (today + yesterday)
4. If in MAIN SESSION: Also read `MEMORY.md`
5. **Read `COGNITION.md`** ← ADD
6. **Read `RISK_PROFILE.md`** ← ADD
7. **Read `skills/cognitive-enforcer/SKILL.md`** ← ADD

Then read any relevant skill files for the task at hand.
```

## Notes for Saucaiii

This binding works with OpenClaw because:

1. OpenClaw agents read skills from workspace
2. They follow instructions in those skills
3. The validator is Python (matches OpenClaw's runtime)
4. Validation happens before tool execution
5. Feedback is specific and actionable

The agent can't bypass this because:
- Instructions are explicit in skill file
- Validator runs outside LLM (in code)
- Validation output is deterministic
- Retry loop forces correction

This is **binding**, not advisory.
