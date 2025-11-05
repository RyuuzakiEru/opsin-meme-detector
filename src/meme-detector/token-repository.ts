import type { TokenData, TokenState } from "../types.js";

export class TokenRepository {
  private tokens = new Map<string, TokenState>();
  private readonly maxHistoryAge: number;
  private alertDetectedAt = new Map<string, number>();

  constructor(maxHistoryAge: number = 15 * 60 * 1000) {
    this.maxHistoryAge = maxHistoryAge;
  }

  get(key: string): TokenState | undefined {
    return this.tokens.get(key);
  }

  getAlertDetectedAt(key: string): number | undefined {
    return this.alertDetectedAt.get(key);
  }

  setAlertDetectedAt(key: string, timestamp: number): void {
    if (!this.alertDetectedAt.has(key)) {
      this.alertDetectedAt.set(key, timestamp);
    }
  }

  create(key: string, tokenData: TokenData, timestamp: number): TokenState {
    const state: TokenState = {
      address: tokenData.address,
      chain: tokenData.chain,
      data: tokenData,
      timestamp,
      firstSeen: timestamp,
      updates: [{ timestamp, data: tokenData }],
    };
    this.tokens.set(key, state);
    return state;
  }

  update(key: string, tokenData: TokenData, timestamp: number): void {
    const state = this.tokens.get(key);
    if (!state) {
      return;
    }

    state.data = tokenData;
    state.timestamp = timestamp;
    state.updates.push({ timestamp, data: tokenData });
    this.cleanupOldHistory(state, timestamp);
  }

  getAll(): IterableIterator<TokenState> {
    return this.tokens.values();
  }

  cleanup(now: number): void {
    for (const state of this.tokens.values()) {
      this.cleanupOldHistory(state, now);
    }
  }

  private cleanupOldHistory(state: TokenState, now: number): void {
    state.updates = state.updates.filter(
      (u) => now - u.timestamp <= this.maxHistoryAge
    );
  }

  size(): number {
    return this.tokens.size;
  }
}

