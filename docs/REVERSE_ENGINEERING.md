# Reverse Engineering Documentation

## Discovery Process

### Initial Reconnaissance

1. **Platform Access**: Opened https://dev.opsin-dev.finance/ in browser
2. **Network Analysis**: Used browser DevTools Network tab with WebSocket filter
3. **Connection Observation**: Identified WebSocket connection to `wss://wss-dev.opsin.cloud:443/app`
4. **REST API** Available at https://api-dev.opsin.cloud/docs
5. **LocalStorage** Observed authToken present at Cookie

### WebSocket Endpoint Discovery

- **Endpoint**: `wss://wss-dev.opsin.cloud:443/app`
- **Protocol**: Standard WebSocket (WSS)
- **Authentication**: Uses subprotocol array with `["authorization", token]` format

### Authentication Flow

The authentication process involves wallet-based login:

1. **Get Login Message**:
   - Endpoint: `GET ${API_URL}/login-message?address=${walletAddress}`
   - Response: `{ message: string }` - A message to sign

2. **Wallet Login**:
   - Endpoint: `POST ${API_URL}/login/wallet`
   - Body: `{ address: string, signature: string, message: string }`
   - Response: `{ accessToken: string }`

3. **WebSocket Connection**:
   - Uses the `accessToken` as a subprotocol: `new WebSocket(url, ["authorization", token])`
   - Token is passed in the subprotocol array, not as a header

### Message Format

Messages are JSON-encoded strings sent/received over WebSocket.

**Incoming Messages**:
- Can be single event object or array of events in `events` property
- Format: `{ events: [{ id, topic, type, success, timestamp, data }] }` or `{ id, topic, type, success, timestamp, data }`

**Outgoing Messages** (Subscriptions):
```json
{
  "events": [
    {
      "id": "uuid",
      "topic": "topic-name",
      "type": "subscribe",
      "payload": {}
    }
  ]
}
```

### Subscription Protocol

To subscribe to a topic, send a message with:
- `id`: Random UUID (using `crypto.randomUUID()`)
- `topic`: One of: `"composition"`, `"notifications"`, `"minted-tokens"`, `"bonding-tokens"`, `"migrated-tokens"`
- `type`: `"subscribe"`
- `payload`: Topic-specific payload (usually empty object `{}`, except `notifications` which uses `{ dateRange: [], categories: [], unreadOnly: false }`)

### Event Types Discovered

1. **bonding-tokens** (`update-bonding-tokens`):
   - Contains token data with bonding curve metrics
   - Fields: address, chain, txs, buys, sells, volume, marketCap, holders, hitRate, bondingCurvePercent, etc.

2. **migrated-tokens** (`update-migrated-tokens`):
   - Tokens that have migrated from bonding curve
   - Similar structure but without bondingCurvePercent

3. **minted-tokens** (`update-minted-tokens`):
   - Newly minted tokens on bonding curve
   - Includes totalTokens and bondingCurvePercent

4. **composition** (`full-compositions`):
   - Portfolio composition data
   - Contains aggregated positions and multichain tokens

5. **notifications**:
   - User notifications (not used in detection)

### Connection Lifecycle

1. **Connection**: WebSocket connects with authorization token
2. **onopen**: Automatically subscribe to desired topics
3. **onmessage**: Parse JSON and handle events
4. **onclose**: Handle reconnection on code 1008 (unauthorized) or if reason contains "unauthorized"
5. **Reconnection**: Automatically reconnects and re-subscribes on token expiration

### Challenges Faced

1. **Token Expiration**: Initial connection worked but would disconnect after token expiry
   - Solution: Implemented automatic reconnection with token refresh in `onclose` handler

2. **Message Format Variations**: Some messages come as single objects, others as arrays
   - Solution: Check for `events` property, handle both cases

3. **Subscription Payload**: Initially didn't know payload format for notifications
   - Solution: Observed browser network traffic to see exact payload structure

4. **Type Safety**: Unknown data structures from events
   - Solution: Created comprehensive type definitions based on observed data patterns

### Key Discoveries

- WebSocket uses subprotocol array for authentication (not headers)
- Multiple events can arrive in single message via `events` array
- Events update frequently (multiple updates per second for active tokens)
- Token addresses serve as unique identifiers across chains
- Real-time updates provide incremental changes (txs++, holders++, etc.)

