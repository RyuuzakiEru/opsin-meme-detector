import type { TokenEvent } from "./websocket-client.js";
import type { BondingTokenData, MigratedTokenData, MintedTokenData, TokenData } from "./types.js";

export function parseTokenEvent(event: TokenEvent): TokenData | null {
  if (!event.success || !event.data || typeof event.data !== "object") {
    return null;
  }

  const data = event.data as Record<string, unknown>;

  if (event.topic === "bonding-tokens" && event.type === "update-bonding-tokens") {
    return parseBondingToken(data);
  }

  if (event.topic === "migrated-tokens" && event.type === "update-migrated-tokens") {
    return parseMigratedToken(data);
  }

  if (event.topic === "minted-tokens" && event.type === "update-minted-tokens") {
    return parseMintedToken(data);
  }

  return null;
}

function parseBondingToken(data: Record<string, unknown>): BondingTokenData | null {
  if (
    typeof data.address !== "string" ||
    typeof data.chain !== "string" ||
    typeof data.txs !== "number" ||
    typeof data.buys !== "number" ||
    typeof data.sells !== "number" ||
    typeof data.volume !== "number" ||
    typeof data.marketCap !== "number" ||
    typeof data.top10Holders !== "number" ||
    typeof data.devHolders !== "number" ||
    typeof data.snipers !== "number" ||
    typeof data.holders !== "number" ||
    typeof data.proTraders !== "number" ||
    typeof data.devSoldAll !== "boolean" ||
    typeof data.hitRate !== "number" ||
    typeof data.totalTokens !== "number" ||
    typeof data.devMigrations !== "number" ||
    typeof data.bondingCurvePercent !== "number"
  ) {
    return null;
  }

  const result: BondingTokenData = {
    address: data.address,
    chain: data.chain,
    txs: data.txs,
    buys: data.buys,
    sells: data.sells,
    volume: data.volume,
    marketCap: data.marketCap,
    top10Holders: data.top10Holders,
    devHolders: data.devHolders,
    snipers: data.snipers,
    holders: data.holders,
    proTraders: data.proTraders,
    devSoldAll: data.devSoldAll,
    hitRate: data.hitRate,
    logo: data.logo === null ? null : typeof data.logo === "string" ? data.logo : null,
    totalTokens: data.totalTokens,
    devMigrations: data.devMigrations,
    bondingCurvePercent: data.bondingCurvePercent,
  };

  if (typeof data.name === "string") {
    result.name = data.name;
  }
  if (typeof data.symbol === "string") {
    result.symbol = data.symbol;
  }

  return result;
}

function parseMigratedToken(data: Record<string, unknown>): MigratedTokenData | null {
  if (
    typeof data.address !== "string" ||
    typeof data.chain !== "string" ||
    typeof data.txs !== "number" ||
    typeof data.buys !== "number" ||
    typeof data.sells !== "number" ||
    typeof data.volume !== "number" ||
    typeof data.marketCap !== "number" ||
    typeof data.top10Holders !== "number" ||
    typeof data.devHolders !== "number" ||
    typeof data.snipers !== "number" ||
    typeof data.holders !== "number" ||
    typeof data.proTraders !== "number" ||
    typeof data.devSoldAll !== "boolean" ||
    typeof data.hitRate !== "number"
  ) {
    return null;
  }

  const result: MigratedTokenData = {
    address: data.address,
    chain: data.chain,
    txs: data.txs,
    buys: data.buys,
    sells: data.sells,
    volume: data.volume,
    marketCap: data.marketCap,
    top10Holders: data.top10Holders,
    devHolders: data.devHolders,
    snipers: data.snipers,
    holders: data.holders,
    proTraders: data.proTraders,
    devSoldAll: data.devSoldAll,
    hitRate: data.hitRate,
  };

  if (typeof data.name === "string") {
    result.name = data.name;
  }
  if (typeof data.symbol === "string") {
    result.symbol = data.symbol;
  }

  return result;
}

function parseMintedToken(data: Record<string, unknown>): MintedTokenData | null {
  if (
    typeof data.address !== "string" ||
    typeof data.chain !== "string" ||
    typeof data.txs !== "number" ||
    typeof data.buys !== "number" ||
    typeof data.sells !== "number" ||
    typeof data.volume !== "number" ||
    typeof data.marketCap !== "number" ||
    typeof data.top10Holders !== "number" ||
    typeof data.devHolders !== "number" ||
    typeof data.snipers !== "number" ||
    typeof data.holders !== "number" ||
    typeof data.proTraders !== "number" ||
    typeof data.devSoldAll !== "boolean" ||
    typeof data.hitRate !== "number" ||
    typeof data.totalTokens !== "number" ||
    typeof data.devMigrations !== "number" ||
    typeof data.bondingCurvePercent !== "number"
  ) {
    return null;
  }

  const result: MintedTokenData = {
    address: data.address,
    chain: data.chain,
    txs: data.txs,
    buys: data.buys,
    sells: data.sells,
    volume: data.volume,
    marketCap: data.marketCap,
    top10Holders: data.top10Holders,
    devHolders: data.devHolders,
    snipers: data.snipers,
    holders: data.holders,
    proTraders: data.proTraders,
    devSoldAll: data.devSoldAll,
    hitRate: data.hitRate,
    logo: data.logo === null ? null : typeof data.logo === "string" ? data.logo : null,
    totalTokens: data.totalTokens,
    devMigrations: data.devMigrations,
    bondingCurvePercent: data.bondingCurvePercent,
  };

  if (typeof data.name === "string") {
    result.name = data.name;
  }
  if (typeof data.symbol === "string") {
    result.symbol = data.symbol;
  }

  return result;
}

