---
name: portfolio-monitor
description: Unified on-chain portfolio monitoring, reporting, and alerting system for Abstract Chain. Runs daily snapshots, weekly reports, risk audits, and monthly statements via OpenClaw cron jobs. Includes tiered alerts (critical/warning/informational) and multi-protocol support. Use when checking portfolio monitoring status, reviewing scheduled reports, or managing the portfolio reporting system.
---

# Portfolio Monitor Skill

## Purpose
Unified portfolio monitoring, reporting, and alerting system for Abstract Chain. Track positions across multiple DeFi protocols, get alerts on risk thresholds, and generate automated reports.

## Architecture
```
OpenClaw Cron Jobs
├── Daily Portfolio Snapshot (10:00 UTC) → portfolio-reporter subagent
├── Weekly Portfolio Report (Sunday 18:00 UTC) → portfolio-reporter subagent
├── Weekly Risk Audit (Sunday 18:00 UTC) → risk-auditor subagent
└── Monthly Statements (1st Sunday 09:00 UTC) → portfolio-reporter subagent
```

## Components

### portfolio_query.js
On-chain data fetcher. Queries live balances, prices, and protocol positions. Outputs structured JSON. **Never hardcodes balances** — always queries on-chain.

Run: `node skills/portfolio-monitor/portfolio_query.js`

### config.json
Centralized configuration: wallet addresses, contracts, alert thresholds, file paths.

Example structure:
```json
{
  "wallets": {
    "agw": "0xYourAGWAddress...",
    "eoa": "0xYourEOAAddress..."
  },
  "protocols": {
    "kona": "0xKonaAddress...",
    "aborean": "0xAboreanAddress..."
  },
  "thresholds": {
    "healthFactor": 1.5,
    "reserveMin": 0.15,
    "protocolMax": 0.20
  }
}
```

## Alert Tiers

### Tier 1: Critical (Immediate Alert)
- Lending health factor < 1.5
- Protocol exploit detected
- Accounting reconciliation >1% discrepancy
- Portfolio drawdown >25%

### Tier 2: Warning (Next Report)
- Lending health factor < 2.0
- Stablecoin reserve < 15%
- Protocol concentration >20%
- Unusual price movements

### Tier 3: Informational (Scheduled Reports)
- Daily snapshots
- Weekly performance
- Monthly statements

## Supported Protocols

**Current:**
- Kona Lend (lending/borrowing)
- Aborean Finance (LP, staking, bribes)
- gBlue (liquidity pools)

**Extensible:** Add new protocols by updating `portfolio_query.js` and `config.json`

## Monitoring Schedule

### Daily (10:00 UTC)
```
- Query all balances
- Calculate position values
- Check alert thresholds
- Save snapshot to reports/
- Send alerts if triggered
```

### Weekly (Sunday 18:00 UTC)
```
- Performance review
- Compare actual vs expected returns
- Risk compliance check
- Generate weekly report
```

### Monthly (1st Sunday 09:00 UTC)
```
- Full accounting statement
- Tax lot tracking
- Monthly P&L
- Archive to reports/YYYY-MM/
```

## Reporting

Reports saved to `reports/` directory:

```
reports/
├── daily/
│   └── YYYY-MM-DD-snapshot.json
├── weekly/
│   └── YYYY-MM-DD-report.md
└── monthly/
    └── YYYY-MM-statement.md
```

## Alert Delivery

Configure alert delivery via OpenClaw channels:

**Discord:**
```bash
message --action=send --channel=discord --target=#alerts --message="..."
```

**Telegram:**
```bash
message --action=send --channel=telegram --target=@YourChannel --message="..."
```

**Email/Slack:** Configure similarly via message tool

## Integration with Risk Management

- All reports respect portfolio risk limits (configurable)
- Position sizing validated against thresholds
- Emergency exit triggers defined per protocol
- Audit trail for compliance

## Setup

1. **Install skill:**
   ```bash
   cp -r portfolio-monitor ~/.openclaw/workspace/skills/
   ```

2. **Configure:**
   Edit `config.json` with your wallet addresses and thresholds

3. **Set up cron jobs:**
   ```bash
   # Daily snapshot
   openclaw cron add --schedule="0 10 * * *" --task="Run portfolio snapshot"
   
   # Weekly report
   openclaw cron add --schedule="0 18 * * 0" --task="Generate weekly report"
   
   # Monthly statement
   openclaw cron add --schedule="0 9 1-7 * 0" --task="Generate monthly statement"
   ```

4. **Test:**
   ```bash
   node skills/portfolio-monitor/portfolio_query.js
   ```

## Customization

**Add new protocols:**
1. Add contract address to `config.json`
2. Add query logic to `portfolio_query.js`
3. Update alert thresholds if needed

**Adjust alert thresholds:**
Edit `config.json` thresholds section

**Change schedule:**
Modify cron job schedules via `openclaw cron list` and `openclaw cron edit`

## Example Output

**Daily Snapshot:**
```json
{
  "timestamp": "2026-03-19T10:00:00Z",
  "totalValue": 50000,
  "positions": [
    {
      "protocol": "kona",
      "type": "lending",
      "collateral": 10000,
      "debt": 0,
      "healthFactor": null
    },
    {
      "protocol": "aborean",
      "type": "lp",
      "value": 15000,
      "apy": 45.2
    }
  ],
  "alerts": []
}
```

**Weekly Report:**
```markdown
# Portfolio Report — Week of 2026-03-17

## Summary
Total Value: $XX,XXX (+5.2% WoW)
Active Protocols: 2
Alerts: 0 critical, 1 warning

## Performance
- Kona USDC: +1.2% (6.5% APY)
- Aborean LP: +8.5% (45% APY)

## Risk Status
- Health Factor: N/A (no leverage)
- Reserve: 20% ✅
- Protocol Concentration: 15% ✅

## Actions
None required
```

---

**Built with 🦞 by The Claw Council**

Track your Abstract portfolio. Stay informed. Deploy confidently.
