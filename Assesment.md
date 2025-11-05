# Technical Task: Real-Time Meme Token Detection

**Time Limit**: 8 hours maximum
**Difficulty**: Senior Level
**Type**: Reverse Engineering + Algorithm Design

---

## The Challenge

Build a system that detects potential meme tokens in real-time by analyzing live blockchain transaction data.

**The catch**: We're not giving you documentation or code access. You'll need to reverse-engineer our WebSocket API and figure out the data structures yourself.

---

## What You're Given

**Platform Access**: https://dev.opsin-dev.finance/

That's it. Everything else you need to discover on your own.

---

## Your Mission

### Phase 1: Reverse Engineering (New-Pairs or Lens)

1. **Connect to the platform** and analyze network traffic
2. **Identify WebSocket connections** and message formats
3. **Understand the data structure** - what events are available?
4. **Map the protocol** - how do you subscribe to token data?
5. **Document your findings** - what did you discover?

### Phase 2: Detection Algorithm (Implementation)

Build a real-time detection system that:
- Connects to the WebSocket
- Subscribes to relevant token data streams
- Analyzes transaction patterns as they happen
- Identifies tokens showing early meme characteristics
- Outputs alerts when potential memes are detected

### Detection Criteria (Minimum 3 metrics)

You decide what signals indicate a potential meme token, but consider:
- Trading velocity spikes
- Rapid holder accumulation
- Buy/sell pressure patterns
- Transaction frequency anomalies
- Any other patterns you discover

---

## Requirements

### 1. WebSocket Client Implementation

Create a client that:
```typescript
// Your implementation
class OpsinWebSocketClient {
  connect(url: string): Promise<void>
  subscribe(params: unknown): void  // You figure out the params
  onMessage(callback: (data: unknown) => void): void
  disconnect(): void
}
```

**Must handle**:
- Authentication (if required - figure it out)
- Subscription management
- Message parsing
- Connection resilience (reconnects, error handling)

### 2. Detection Engine

```typescript
interface MemeAlert {
  tokenAddress: string;
  chain: string;
  detectedAt: number;
  score: number;
  reason: string;  // Why was this flagged?
  metrics: {
    // Your chosen metrics
  };
}

class MemeDetector {
  analyze(transaction: unknown): MemeAlert | null
  getTopCandidates(limit: number): MemeAlert[]
}
```

### 3. Monitoring Dashboard (Simple CLI)

Create a simple terminal interface that shows:
```
=== Real-Time Meme Detection ===
Connected to: wss://...
Monitoring: 45 tokens

🚨 ALERT: Token 0xabc... (Solana)
   Score: 87/100
   Reason: 10x volume spike in 15min, 50+ new holders
   Age: 2.3 hours
   [View Details]

📊 Active Tokens:
   Token          | Chain  | Score | Age  | Volume 1h
   0xdef...       | BNB    | 72    | 5h   | $45.2K
   0x123...       | Solana | 68    | 1h   | $12.8K
```

---

## Deliverables

### 1. Code

**File structure**:
```
/
├── src/
│   ├── websocket-client.ts     # WebSocket connection logic
│   ├── message-parser.ts       # Parse incoming messages
│   ├── meme-detector.ts        # Detection algorithm
│   └── monitor.ts              # CLI dashboard
├── docs/
│   ├── REVERSE_ENGINEERING.md  # What you discovered
│   ├── ALGORITHM.md            # Your detection logic
│   └── API_SPEC.md             # WebSocket protocol you mapped
├── package.json
└── README.md
```

### 2. Documentation

#### `REVERSE_ENGINEERING.md`
Document your discovery process:
- How did you identify the WebSocket endpoint?
- What message format is used? (JSON, binary, etc.)
- How does subscription work?
- What events are available?
- Any authentication/authorization?
- Challenges you faced and how you solved them

#### `ALGORITHM.md`
Explain your detection logic:
- What metrics did you track?
- How did you determine thresholds?
- Why these signals indicate meme potential?
- What patterns did you observe in the live data?
- Trade-offs and limitations

#### `API_SPEC.md`
Document the WebSocket protocol you reverse-engineered:
```markdown
## Connection
- Endpoint: wss://...
- Protocol: ...

## Message Format
### Subscribe
{
  "type": "...",
  "params": {...}
}

### Events
...
```

### 3. Demo Video (5-10 min)

Record a screen capture showing:
1. Your tool connecting to WebSocket
2. Live data flowing in
3. A token being detected (if you catch one live, or simulate)
4. Walk through your code briefly
5. Explain one interesting discovery

---

## Evaluation Criteria

| Criterion | Weight | What We're Looking For |
|-----------|--------|------------------------|
| **Reverse Engineering** | 30% | Successfully connected? Understood the protocol? |
| **Algorithm Design** | 30% | Logical detection criteria? Data-driven thresholds? |
| **Code Quality** | 25% | Clean, maintainable, handles errors gracefully? |
| **Documentation** | 15% | Clear explanation of discoveries and decisions? |

### What Makes a Strong Submission

✅ **Actually connected and analyzed real data** (we can verify from logs)
✅ **Discovered the protocol without asking** (shows problem-solving)
✅ **Thoughtful detection criteria** based on observed patterns
✅ **Handles real-world issues** (disconnects, malformed data, rate limits)
✅ **Clear documentation** of your reverse engineering process
✅ **Working demo** - we can run it and see it work

### Red Flags

❌ Didn't actually connect (faked the documentation)
❌ Asked us for API documentation (the whole point is to figure it out)
❌ Hardcoded message structures without understanding them
❌ Detection algorithm makes no sense or is purely random
❌ Code crashes on edge cases
❌ Can't explain how the WebSocket protocol works

---

## Hints (Read Only If Stuck)

<details>
<summary>Click only if you're truly stuck after 2+ hours</summary>

### General Approach
1. Open the dev platform in browser with DevTools Network tab
2. Look for WebSocket connections (filter by WS)
3. Observe message patterns - what's being sent/received?
4. Try to replicate the connection in your code
5. Start with one event type, then expand

### Tools That Might Help
- Browser DevTools (Network → WS tab)
- Postman (has WebSocket support)
- `wscat` command line tool
- Wireshark (overkill but possible)

### Common WebSocket Patterns
- Many use JSON messages
- Often have subscribe/unsubscribe patterns
- May use rooms or channels
- Could have heartbeat/ping messages

**But**: Don't assume. Observe and verify.

</details>

---

## Getting Started

1. **Reconnaissance**:
   ```bash
   # Open the platform
   open https://dev.opsin-dev.finance/

   # Open browser DevTools
   # Navigate → Network tab → Filter: WS
   # Interact with the platform and observe
   ```

2. **Set up your project**:
   ```bash
   mkdir meme-detector
   cd meme-detector
   npm init -y
   npm install ws  # or socket.io-client, depending on what you find
   npm install typescript @types/node -D
   ```

3. **Start coding**:
   - First goal: Successfully connect
   - Second goal: Parse one message type
   - Third goal: Subscribe to token updates
   - Fourth goal: Implement detection logic

---

## Rules

1. **No asking us for help on the protocol** - that's the test
2. **You CAN ask** clarifying questions about the task itself
3. **Don't DDoS our server** - be reasonable with connection attempts
4. **Time limit is firm** - we value your time, don't exceed 8 hours
5. **Honesty matters** - if you got stuck and couldn't connect, tell us. We'd rather hear that than see fabricated results.

---

## Submission

Send us a ZIP file or GitHub repo with:
- All code (runnable with `npm install && npm start`)
- Documentation (the 3 markdown files)
- Demo video (unlisted YouTube link or MP4 file)
- README with setup instructions

**In your README, include**:
```markdown
## Time Spent
- Reverse engineering: X hours
- Implementation: Y hours
- Documentation: Z hours
- Total: ~N hours

## Challenges Faced
1. ...
2. ...

## What I Would Do With More Time
1. ...
2. ...
```

---

## Why This Task?

We want to see:
- **Problem-solving**: Can you figure things out without documentation?
- **Real-world skills**: WebSocket, real-time data, reverse engineering
- **Algorithm design**: Can you identify patterns in noisy data?
- **Communication**: Can you document your findings clearly?

This mirrors real work: often you'll need to integrate with undocumented systems, analyze live data, and make sense of complex patterns.

---

**Good luck!** We're excited to see your approach.

*Questions about the task structure (not the protocol)? Email: [contact]*

---

**Pro tip**: The best engineers we've hired spent most of their time analyzing and understanding before writing code. If you're stuck, step back and observe more.
