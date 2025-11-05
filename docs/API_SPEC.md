# WebSocket API Specification

## Connection

### Endpoint
```
wss://wss-dev.opsin.cloud:443/app
```

### Protocol
- Standard WebSocket (WSS)
- JSON message encoding
- Authentication via subprotocol array

### Authentication

**Method**: Subprotocol-based authentication

**Connection**:
```javascript
new WebSocket(url, ["authorization", accessToken])
```

**Token Acquisition**:
1. `GET ${API_URL}/login-message?address=${walletAddress}`
   - Returns: `{ message: string }`
2. Sign message with wallet
3. `POST ${API_URL}/login/wallet`
   - Body: `{ address: string, signature: string, message: string }`
   - Returns: `{ accessToken: string }`

### Connection Lifecycle

1. Connect with authorization token in subprotocol
2. On `onopen`: Subscribe to desired topics
3. Receive events via `onmessage`
4. On `onclose` with code 1008 or "unauthorized": Reconnect with fresh token

## Message Format

### Incoming Messages

**Single Event**:
```json
{
  "id": "uuid",
  "topic": "bonding-tokens",
  "type": "update-bonding-tokens",
  "success": true,
  "timestamp": "2025-11-04T22:57:22.478Z",
  "data": { ... }
}
```

**Multiple Events**:
```json
{
  "events": [
    {
      "id": "uuid",
      "topic": "bonding-tokens",
      "type": "update-bonding-tokens",
      "success": true,
      "timestamp": "2025-11-04T22:57:22.478Z",
      "data": { ... }
    }
  ]
}
```

### Outgoing Messages (Subscriptions)

```json
{
  "events": [
    {
      "id": "random-uuid",
      "topic": "topic-name",
      "type": "subscribe",
      "payload": {}
    }
  ]
}
```

## Topics

### Available Topics

1. **bonding-tokens**: Tokens on bonding curve
2. **migrated-tokens**: Tokens migrated from bonding curve
3. **minted-tokens**: Newly minted tokens
4. **composition**: Portfolio composition data
5. **notifications**: User notifications

### Subscription Payloads

**Default** (most topics):
```json
{
  "events": [
    {
      "id": "uuid",
      "topic": "bonding-tokens",
      "type": "subscribe",
      "payload": {}
    }
  ]
}
```

**Notifications**:
```json
{
  "events": [
    {
      "id": "uuid",
      "topic": "notifications",
      "type": "subscribe",
      "payload": {
        "dateRange": [],
        "categories": [],
        "unreadOnly": false
      }
    }
  ]
}
```

## Event Types

### bonding-tokens / update-bonding-tokens

**Data Structure**:
```typescript
{
  address: string;
  chain: string;
  txs: number;
  buys: number;
  sells: number;
  volume: number;
  marketCap: number;
  top10Holders: number;
  devHolders: number;
  snipers: number;
  logo: string | null;
  totalTokens: number;
  devMigrations: number;
  holders: number;
  proTraders: number;
  devSoldAll: boolean;
  hitRate: number;
  bondingCurvePercent: number;
}
```

### migrated-tokens / update-migrated-tokens

**Data Structure**:
```typescript
{
  address: string;
  chain: string;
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
```

### minted-tokens / update-minted-tokens

**Data Structure**:
```typescript
{
  address: string;
  chain: string;
  txs: number;
  buys: number;
  sells: number;
  volume: number;
  marketCap: number;
  top10Holders: number;
  devHolders: number;
  snipers: number;
  logo: string | null;
  totalTokens: number;
  devMigrations: number;
  holders: number;
  proTraders: number;
  devSoldAll: boolean;
  hitRate: number;
  bondingCurvePercent: number;
}
```

### composition / full-compositions

**Data Structure**:
```typescript
{
  totalUsdValue: number;
  aggregatedPositions: {
    totalUsdValue: number;
    totalRealizedPNLUSD: number;
    totalRealizedPNLUSDPercentChange: number;
    totalUnrealizedPNLUSD: number;
    totalUnrealizedPNLUSDPercentChange: number;
    totalPNLUSD: number;
    totalPNLPercentChange: number;
  };
  multichainTokens: Array<object>;
  compositions: Array<object>;
}
```

## Error Handling

### Connection Errors

- **Code 1008**: Unauthorized - Token expired, reconnect with fresh token
- **Other codes**: Normal disconnection, may reconnect based on application logic

### Message Errors

- Invalid JSON: Logged but not fatal
- Missing fields: Parser returns null, event skipped
- Type mismatches: Validation fails, event skipped

## Rate Limiting

- No explicit rate limiting observed
- Subscriptions sent once on connection
- Events arrive at variable rates (1-10+ per second for active tokens)

## Best Practices

1. **Connection Management**: Always handle reconnection on token expiration
2. **Message Parsing**: Validate all fields before processing
3. **Subscription Timing**: Subscribe in `onopen` handler
4. **Error Handling**: Gracefully handle malformed messages
5. **Resource Management**: Clean up old data to prevent memory leaks

