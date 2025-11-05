export interface BaseTokenData {
  address: string;
  chain: string;
  name?: string;
  symbol?: string;
  txs: number;
  buys: number;
  sells: number;
  volume: number;
  marketCap: number;
  top10Holders: number;
  devHolders: number;
  snipers: number;
  holders: number;
  proTraders: number;
  devSoldAll: boolean;
  hitRate: number;
}

export interface BondingTokenData extends BaseTokenData {
  logo: string | null;
  totalTokens: number;
  devMigrations: number;
  bondingCurvePercent: number;
}

export interface MigratedTokenData extends BaseTokenData {}

export interface MintedTokenData extends BaseTokenData {
  logo: string | null;
  totalTokens: number;
  devMigrations: number;
  bondingCurvePercent: number;
}

export type TokenData = BondingTokenData | MigratedTokenData | MintedTokenData;

export interface TokenState {
  address: string;
  chain: string;
  data: TokenData;
  timestamp: number;
  firstSeen: number;
  updates: Array<{
    timestamp: number;
    data: TokenData;
  }>;
}

export interface MemeAlert {
  tokenAddress: string;
  chain: string;
  tokenName?: string;
  detectedAt: number;
  lastActivity: number;
  score: number;
  reason: string;
  metrics: {
    txsVelocity: number;
    holderGrowthRate: number;
    buySellRatio: number;
    volumeMomentum: number;
    hitRate: number;
    updateFrequency: number;
  };
  holders: number;
  proTraders: number;
  top10Holders: number;
  devHolders: number;
  snipers: number;
}

export interface DetectionMetrics {
  txsVelocity: number;
  holderGrowthRate: number;
  buySellRatio: number;
  volumeMomentum: number;
  hitRate: number;
  updateFrequency: number;
}

