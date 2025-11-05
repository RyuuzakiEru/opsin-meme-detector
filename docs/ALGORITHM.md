# Detection Algorithm Documentation

## Overview

The meme token detection algorithm analyzes real-time token transaction data to identify tokens showing early meme characteristics. The system tracks multiple metrics over time windows and calculates a weighted score indicating meme potential.

## Data Types

**Important**: Understanding the data format is crucial for interpreting metrics correctly:

- **Integer Counts**: `holders`, `proTraders` - Whole numbers representing counts
- **Percentages**: `top10Holders`, `devHolders`, `snipers` - Values from 0-100 representing percentages
- **Booleans**: `devSoldAll` - True/false flag indicating developer exit status
- **Rates**: All velocity/growth metrics are calculated as per-minute rates

## Detection Metrics

### 1. Transaction Velocity (30% weight)

**What it measures**: Rate of transaction increase over time  
**Calculation**: `(current_txs - initial_txs) / time_window_minutes`  
**Threshold**: Minimum 5 txs/min to be considered  
**Rationale**: High transaction frequency indicates viral activity and community engagement

**Example**: Token with txs going from 859 → 860 → 861 → 862 in seconds shows high velocity

### 2. Holder Accumulation Rate (25% weight)

**What it measures**: Rate of new holder growth  
**Calculation**: `(current_holders - initial_holders) / time_window_minutes`  
**Threshold**: Minimum 2 holders/min growth  
**Rationale**: Rapid holder accumulation suggests organic growth and adoption

**Example**: Token with holders increasing from 205 → 209 in ~2 seconds indicates rapid adoption

### 3. Buy/Sell Pressure Ratio (20% weight)

**What it measures**: Ratio of buys to sells indicating accumulation pressure  
**Calculation**: `buys / sells` (with protection for divide-by-zero)  
**Threshold**: Minimum 1.2x ratio  
**Rationale**: Higher buy ratio suggests holders are accumulating rather than selling, a positive signal

**Example**: 496 buys vs 368 sells = 1.35 ratio indicates strong buy pressure

### 4. Volume Momentum (15% weight)

**What it measures**: Rate of volume increase over time  
**Calculation**: `(current_volume - initial_volume) / time_window_minutes`  
**Threshold**: Normalized by $1000/min  
**Rationale**: Sustained volume growth indicates increasing interest and liquidity

### 5. Hit Rate Significance (10% weight)

**What it measures**: Percentage of successful trades  
**Calculation**: Direct value from token data (0-1 range)  
**Rationale**: Non-zero hitRate suggests traders are finding value, distinguishing from tokens with 0% hit rate

**Example**: Token with 0.08 hitRate (8%) vs 0% indicates active profitable trading

### 6. Update Frequency (bonus signal)

**What it measures**: How frequently a token receives updates  
**Calculation**: Count of updates in last 60 seconds  
**Rationale**: High update frequency itself indicates active trading and system interest

## Scoring Algorithm

### Weighted Score Calculation

The base score is calculated from detection metrics:

```
baseScore = (txsScore * 0.30) + 
            (holderScore * 0.25) + 
            (buyRatioScore * 0.20) + 
            (volumeScore * 0.15) + 
            (hitRateScore * 0.10)
```

Each component is normalized to 0-1 range before weighting.

### Threshold Enforcement

The algorithm applies penalty multipliers if minimum thresholds aren't met:
- If `txsVelocity < 5`: score *= 0.5
- If `holderGrowthRate < 2`: score *= 0.5  
- If `buySellRatio < 1.2`: score *= 0.5

### Holder-Based Score Modifiers

After calculating the base score, the algorithm applies modifiers based on holder distribution:

**Penalties (reduce score):**
- **Top 10 Holders Concentration**: Up to 50% reduction
  - Formula: `penalty = min(top10Holders% / 50, 0.5)`
  - Example: 50% top10Holders → 50% score reduction
- **Developer Holders**: Up to 50% reduction
  - Formula: `penalty = min(devHolders% / 10, 0.5)`
  - Example: 10% devHolders → 50% score reduction
- **Snipers**: Up to 50% reduction
  - Formula: `penalty = min(snipers% / 20, 0.5)`
  - Example: 20% snipers → 50% score reduction

**Bonuses (increase score):**
- **Pro Traders**: Up to 30% increase
  - Formula: `bonus = min(proTraders / 30, 0.3)`
  - Example: 30 pro traders → 30% score increase

**Note**: `top10Holders`, `devHolders`, and `snipers` are percentages (0-100), while `proTraders` is an integer count.

**Final Score Calculation:**
```
score = baseScore * (1 - top10Penalty) * (1 - devPenalty) * (1 - snipersPenalty) * (1 + proTradersBonus)
score = min(max(score, 0), 100)
```

### Alert Threshold

- **Alert Level**: Score >= 70/100
- Tokens below this threshold are tracked but not alerted
- Top 10 candidates are always displayed regardless of threshold

### Alert Reasons

When a token triggers an alert, a reason string is generated that includes:

1. **Activity Metrics** (if above thresholds):
   - Transaction velocity (e.g., "5.2 txs/min")
   - Holder growth rate (e.g., "2.1 holders/min")
   - Buy/sell ratio (e.g., "1.5x buy ratio")
   - Volume momentum (e.g., "$1000/min volume")
   - Hit rate (e.g., "8.5% hit rate")

2. **Holder Metrics** (always included):
   - Total holders count
   - Pro traders count
   - Top 10 holders percentage
   - Developer holders percentage
   - Snipers percentage

**Example Reason String:**
```
5.2 txs/min, 2.1 holders/min, 1.5x buy ratio, [150 holders, 5 pro traders, 3 top10, 2 dev, 1 snipers]
```

## Filtering Criteria

### Exclusions

Tokens are excluded from detection if:
- `devHolders > 5%`: Too much developer ownership suggests low meme potential (filtered before scoring)
- `devSoldAll === true`: Developer has exited, potential red flag (filtered before scoring)

**Note**: These filters are applied before any scoring or analysis occurs.

### Time Windows

- **Primary Window**: 1 minute (for velocity calculations)
- **History Window**: 15 minutes (maximum data retention)
- **Analysis Window**: From first seen to current time

## Pattern Observations

From analyzing live data:

1. **Update Patterns**: Active tokens receive updates every few seconds
2. **Incremental Changes**: Metrics increase incrementally (not large jumps)
3. **Buy Pressure**: Meme tokens often show consistent buy/sell ratios > 1.2
4. **Velocity Spikes**: Successful tokens show 5-10+ txs/min during growth phases
5. **Holder Growth**: Rapid adoption shows 2-5+ holders/min during viral phases

## Trade-offs and Limitations

### Limitations

1. **Time Window Dependency**: Algorithm needs 2+ updates to calculate rates accurately
2. **Cold Start**: New tokens need time to accumulate enough data
3. **Noise Filtering**: High-frequency updates can create false positives
4. **Historical Context**: Only tracks 15 minutes of history (memory constraint)

### Assumptions

1. **Meme Characteristics**: Assumes meme tokens show rapid, sustained growth
2. **Developer Signals**: Assumes dev ownership >5% is negative signal
3. **Buy Pressure**: Assumes accumulation (buys > sells) is positive
4. **Velocity**: Assumes high transaction frequency indicates virality

### Improvements for Production

1. **Machine Learning**: Train on historical meme token data
2. **Social Signals**: Integrate Twitter/Discord activity
3. **Longer Windows**: Track over hours/days for better context
4. **Dynamic Thresholds**: Adjust thresholds based on market conditions
5. **Chain Analysis**: Different thresholds per blockchain
6. **Volume Normalization**: Account for token price in volume calculations

## Data-Driven Thresholds

Thresholds were determined by analyzing live data patterns:

- **5 txs/min**: Observed tokens showing rapid growth had this minimum
- **2 holders/min**: Successful tokens showed this growth rate during viral phases
- **1.2 buy ratio**: Meme tokens consistently showed accumulation patterns
- **70 score**: Balanced threshold to reduce false positives while catching early signals

## Holder Distribution Impact

The algorithm penalizes tokens with concentrated ownership and rewards those with diverse, professional trader participation:

**High Concentration (Bad Signs):**
- High top 10 holder percentage (>25%) indicates whale control
- High developer holder percentage (>5%) suggests insider manipulation
- High sniper percentage (>20%) indicates bot-heavy activity

**Diverse Participation (Good Signs):**
- High pro trader count indicates legitimate trading interest
- Low concentration metrics suggest organic, distributed ownership
- Balanced holder distribution suggests genuine community adoption

The scoring system reflects these patterns through multiplicative penalties and bonuses, making the algorithm stricter for tokens with concerning holder characteristics.

