import type { TokenData } from "../types.js";

export interface FilterCriteria {
  check(tokenData: TokenData): boolean;
}

export class MaxDevHoldersCriteria implements FilterCriteria {
  constructor(private readonly maxDevHolders: number) {}

  check(tokenData: TokenData): boolean {
    return tokenData.devHolders <= this.maxDevHolders;
  }
}

export class DevSoldAllCriteria implements FilterCriteria {
  check(tokenData: TokenData): boolean {
    return !tokenData.devSoldAll;
  }
}

export class TokenFilter {
  private readonly criteria: FilterCriteria[];

  constructor(maxDevHolders: number = 5) {
    this.criteria = [
      new MaxDevHoldersCriteria(maxDevHolders),
      new DevSoldAllCriteria(),
    ];
  }

  shouldInclude(tokenData: TokenData): boolean {
    return this.criteria.every((criterion) => criterion.check(tokenData));
  }
}

