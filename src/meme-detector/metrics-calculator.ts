import type { TokenState, DetectionMetrics } from "../types.js";

export class MetricsCalculator {
  private readonly recentWindowMs: number;

  constructor(recentWindowMs: number = 60000) {
    this.recentWindowMs = recentWindowMs;
  }

  calculate(state: TokenState, now: number): DetectionMetrics {
    const oldestUpdate = state.updates[0];
    const newestUpdate = state.updates[state.updates.length - 1];

    if (!oldestUpdate || !newestUpdate) {
      return this.getZeroMetrics();
    }

    const timeWindow = this.calculateTimeWindow(oldestUpdate.timestamp, now);
    const recentUpdates = this.getRecentUpdates(state.updates, now);

    return {
      txsVelocity: this.calculateTxsVelocity(oldestUpdate, newestUpdate, timeWindow),
      holderGrowthRate: this.calculateHolderGrowthRate(oldestUpdate, newestUpdate, timeWindow),
      buySellRatio: this.calculateBuySellRatio(newestUpdate),
      volumeMomentum: this.calculateVolumeMomentum(oldestUpdate, newestUpdate, timeWindow),
      hitRate: newestUpdate.data.hitRate,
      updateFrequency: recentUpdates.length / 1.0,
    };
  }

  private calculateTimeWindow(oldestTimestamp: number, now: number): number {
    return Math.max((now - oldestTimestamp) / 1000 / 60, 0.01);
  }

  private getRecentUpdates(
    updates: Array<{ timestamp: number; data: unknown }>,
    now: number
  ): Array<{ timestamp: number; data: unknown }> {
    return updates.filter((u) => now - u.timestamp <= this.recentWindowMs);
  }

  private calculateTxsVelocity(
    oldest: { data: { txs: number } },
    newest: { data: { txs: number } },
    timeWindow: number
  ): number {
    const delta = newest.data.txs - oldest.data.txs;
    return delta / timeWindow;
  }

  private calculateHolderGrowthRate(
    oldest: { data: { holders: number } },
    newest: { data: { holders: number } },
    timeWindow: number
  ): number {
    const delta = newest.data.holders - oldest.data.holders;
    return delta / timeWindow;
  }

  private calculateBuySellRatio(newest: { data: { buys: number; sells: number } }): number {
    if (newest.data.sells > 0) {
      return newest.data.buys / newest.data.sells;
    }
    if (newest.data.buys > 0) {
      return 10;
    }
    return 0;
  }

  private calculateVolumeMomentum(
    oldest: { data: { volume: number } },
    newest: { data: { volume: number } },
    timeWindow: number
  ): number {
    const delta = newest.data.volume - oldest.data.volume;
    return delta / timeWindow;
  }

  private getZeroMetrics(): DetectionMetrics {
    return {
      txsVelocity: 0,
      holderGrowthRate: 0,
      buySellRatio: 0,
      volumeMomentum: 0,
      hitRate: 0,
      updateFrequency: 0,
    };
  }
}

