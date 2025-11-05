import type { TokenData, MemeAlert, TokenState, DetectionMetrics } from "./types.js";
import { TokenRepository } from "./meme-detector/token-repository.js";
import { TokenFilter } from "./meme-detector/token-filter.js";
import { MetricsCalculator } from "./meme-detector/metrics-calculator.js";
import { ScoreCalculator } from "./meme-detector/score-calculator.js";
import { ReasonBuilder } from "./meme-detector/reason-builder.js";

export interface MemeDetectorConfig {
  repository: TokenRepository;
  filter: TokenFilter;
  metricsCalculator: MetricsCalculator;
  scoreCalculator: ScoreCalculator;
  reasonBuilder: ReasonBuilder;
  alertThreshold?: number;
  minUpdatesRequired?: number;
}

export class MemeDetector {
  private readonly repository: TokenRepository;
  private readonly filter: TokenFilter;
  private readonly metricsCalculator: MetricsCalculator;
  private readonly scoreCalculator: ScoreCalculator;
  private readonly reasonBuilder: ReasonBuilder;
  private readonly alertThreshold: number;
  private readonly minUpdatesRequired: number;

  constructor(config: MemeDetectorConfig) {
    this.repository = config.repository;
    this.filter = config.filter;
    this.metricsCalculator = config.metricsCalculator;
    this.scoreCalculator = config.scoreCalculator;
    this.reasonBuilder = config.reasonBuilder;
    this.alertThreshold = config.alertThreshold ?? 70;
    this.minUpdatesRequired = config.minUpdatesRequired ?? 2;
  }

  analyze(tokenData: TokenData, timestamp: number): MemeAlert | null {
    if (!this.filter.shouldInclude(tokenData)) {
      return null;
    }

    const key = this.createKey(tokenData);
    const state = this.repository.get(key);

    if (!state) {
      this.repository.create(key, tokenData, timestamp);
      return null;
    }

    this.repository.update(key, tokenData, timestamp);
    const updatedState = this.repository.get(key);

    if (!updatedState || updatedState.updates.length < this.minUpdatesRequired) {
      return null;
    }

    return this.evaluateToken(updatedState, timestamp);
  }

  getTopCandidates(limit: number): MemeAlert[] {
    const now = Date.now();
    this.repository.cleanup(now);

    const candidates: MemeAlert[] = [];

    for (const state of this.repository.getAll()) {
      if (state.updates.length < this.minUpdatesRequired) {
        continue;
      }

      const alert = this.evaluateTokenForCandidates(state, now);
      if (alert) {
        candidates.push(alert);
      }
    }

    return candidates.sort((a, b) => b.score - a.score).slice(0, limit);
  }

  getTokenCount(): number {
    return this.repository.size();
  }

  private createKey(tokenData: TokenData): string {
    return `${tokenData.address}-${tokenData.chain}`;
  }

  private evaluateToken(state: TokenState, now: number): MemeAlert | null {
    const metrics = this.metricsCalculator.calculate(state, now);
    const score = this.scoreCalculator.calculate(metrics, state.data);

    if (score < this.alertThreshold) {
      return null;
    }

    return this.createAlert(state, metrics, score, now);
  }

  private evaluateTokenForCandidates(state: TokenState, now: number): MemeAlert | null {
    const metrics = this.metricsCalculator.calculate(state, now);
    const score = this.scoreCalculator.calculate(metrics, state.data);

    return this.createAlert(state, metrics, score, now);
  }

  private createAlert(state: TokenState, metrics: DetectionMetrics, score: number, now: number): MemeAlert {
    const key = `${state.address}-${state.chain}`;
    const detectedAt = this.repository.getAlertDetectedAt(key) ?? now;
    this.repository.setAlertDetectedAt(key, detectedAt);

    // Get the latest token data from the most recent update
    const latestUpdate = state.updates[state.updates.length - 1];
    const latestData = latestUpdate ? latestUpdate.data : state.data;

    const reason = this.reasonBuilder.build(metrics, latestData);

    const tokenName = latestData.name || latestData.symbol;

    return {
      tokenAddress: state.address,
      chain: state.chain,
      ...(tokenName && { tokenName }),
      detectedAt,
      lastActivity: state.timestamp,
      score,
      reason,
      metrics,
      holders: latestData.holders,
      proTraders: latestData.proTraders,
      top10Holders: latestData.top10Holders,
      devHolders: latestData.devHolders,
      snipers: latestData.snipers,
    };
  }
}
