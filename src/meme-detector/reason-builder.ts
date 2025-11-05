import type { DetectionMetrics, TokenData } from "../types.js";

export interface ReasonThresholds {
  minTxsVelocity: number;
  minHolderGrowthRate: number;
  minBuySellRatio: number;
  minVolumeMomentum: number;
  minHitRate: number;
}

export class ReasonBuilder {
  private readonly thresholds: ReasonThresholds;

  constructor(
    thresholds: ReasonThresholds = {
      minTxsVelocity: 5,
      minHolderGrowthRate: 2,
      minBuySellRatio: 1.2,
      minVolumeMomentum: 1000,
      minHitRate: 0,
    }
  ) {
    this.thresholds = thresholds;
  }

  build(metrics: DetectionMetrics, tokenData: TokenData): string {
    const reasons: string[] = [];

    if (metrics.txsVelocity >= this.thresholds.minTxsVelocity) {
      reasons.push(`${metrics.txsVelocity.toFixed(1)} txs/min`);
    }

    if (metrics.holderGrowthRate >= this.thresholds.minHolderGrowthRate) {
      reasons.push(`${metrics.holderGrowthRate.toFixed(1)} holders/min`);
    }

    if (metrics.buySellRatio >= this.thresholds.minBuySellRatio) {
      reasons.push(`${metrics.buySellRatio.toFixed(2)}x buy ratio`);
    }

    if (metrics.volumeMomentum >= this.thresholds.minVolumeMomentum) {
      reasons.push(`$${metrics.volumeMomentum.toFixed(0)}/min volume`);
    }

    if (metrics.hitRate > this.thresholds.minHitRate) {
      reasons.push(`${(metrics.hitRate * 100).toFixed(1)}% hit rate`);
    }

    const holderMetrics: string[] = [];
    
    if (tokenData.holders > 0) {
      holderMetrics.push(`${tokenData.holders} holders`);
    }
    
    if (tokenData.proTraders > 0) {
      holderMetrics.push(`${tokenData.proTraders} pro traders`);
    }
    
    if (tokenData.top10Holders > 0) {
      holderMetrics.push(`${tokenData.top10Holders} top10`);
    }
    
    if (tokenData.devHolders > 0) {
      holderMetrics.push(`${tokenData.devHolders} dev`);
    }
    
    if (tokenData.snipers > 0) {
      holderMetrics.push(`${tokenData.snipers} snipers`);
    }

    if (holderMetrics.length > 0) {
      reasons.push(`[${holderMetrics.join(", ")}]`);
    }

    return reasons.length > 0 ? reasons.join(", ") : "High activity detected";
  }
}

