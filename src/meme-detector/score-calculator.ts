import type { DetectionMetrics, TokenData } from "../types.js";

export interface ScoreWeights {
  txsVelocity: number;
  holderGrowthRate: number;
  buySellRatio: number;
  volumeMomentum: number;
  hitRate: number;
}

export interface ScoreThresholds {
  minTxsVelocity: number;
  minHolderGrowthRate: number;
  minBuySellRatio: number;
  volumeNormalizer: number;
  hitRateMultiplier: number;
}

export class ScoreCalculator {
  private readonly weights: ScoreWeights;
  private readonly thresholds: ScoreThresholds;

  constructor(
    weights: ScoreWeights = {
      txsVelocity: 0.3,
      holderGrowthRate: 0.25,
      buySellRatio: 0.2,
      volumeMomentum: 0.15,
      hitRate: 0.1,
    },
    thresholds: ScoreThresholds = {
      minTxsVelocity: 5,
      minHolderGrowthRate: 2,
      minBuySellRatio: 1.2,
      volumeNormalizer: 1000,
      hitRateMultiplier: 10,
    }
  ) {
    this.weights = weights;
    this.thresholds = thresholds;
  }

  calculate(metrics: DetectionMetrics, tokenData: TokenData): number {
    const txsScore = this.calculateTxsScore(metrics.txsVelocity);
    const holderScore = this.calculateHolderScore(metrics.holderGrowthRate);
    const buyRatioScore = this.calculateBuyRatioScore(metrics.buySellRatio);
    const volumeScore = this.calculateVolumeScore(metrics.volumeMomentum);
    const hitRateScore = this.calculateHitRateScore(metrics.hitRate);

    let score =
      txsScore * this.weights.txsVelocity +
      holderScore * this.weights.holderGrowthRate +
      buyRatioScore * this.weights.buySellRatio +
      volumeScore * this.weights.volumeMomentum +
      hitRateScore * this.weights.hitRate;

    score = this.applyThresholdPenalties(score, metrics);
    score = this.applyTokenDataModifiers(score, tokenData);

    return Math.min(Math.max(score, 0), 100);
  }

  private calculateTxsScore(txsVelocity: number): number {
    return Math.min(txsVelocity / this.thresholds.minTxsVelocity, 1) * 100;
  }

  private calculateHolderScore(holderGrowthRate: number): number {
    return Math.min(holderGrowthRate / this.thresholds.minHolderGrowthRate, 1) * 100;
  }

  private calculateBuyRatioScore(buySellRatio: number): number {
    const normalizedRatio = (buySellRatio - 1) / (this.thresholds.minBuySellRatio - 1);
    return Math.min(normalizedRatio, 1) * 100;
  }

  private calculateVolumeScore(volumeMomentum: number): number {
    return Math.min(volumeMomentum / this.thresholds.volumeNormalizer, 1) * 100;
  }

  private calculateHitRateScore(hitRate: number): number {
    return Math.min(hitRate * this.thresholds.hitRateMultiplier, 1) * 100;
  }

  private applyThresholdPenalties(score: number, metrics: DetectionMetrics): number {
    if (metrics.txsVelocity < this.thresholds.minTxsVelocity) {
      score *= 0.5;
    }
    if (metrics.holderGrowthRate < this.thresholds.minHolderGrowthRate) {
      score *= 0.5;
    }
    if (metrics.buySellRatio < this.thresholds.minBuySellRatio) {
      score *= 0.5;
    }
    return score;
  }

  private applyTokenDataModifiers(score: number, tokenData: TokenData): number {
    const top10Penalty = Math.min(tokenData.top10Holders / 50, 0.5);
    const devHoldersPenalty = Math.min(tokenData.devHolders / 10, 0.5);
    const snipersPenalty = Math.min(tokenData.snipers / 20, 0.5);
    const proTradersBonus = Math.min(tokenData.proTraders / 30, 0.3);

    score *= (1 - top10Penalty);
    score *= (1 - devHoldersPenalty);
    score *= (1 - snipersPenalty);
    score *= (1 + proTradersBonus);

    return score;
  }
}

