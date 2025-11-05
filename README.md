# Real-Time Meme Token Detection

A real-time system that detects potential meme tokens by analyzing live blockchain transaction data via WebSocket streams.

## Features

- Real-time WebSocket connection to token data streams
- Multi-metric detection algorithm (transaction velocity, holder growth, buy pressure, volume momentum)
- Live CLI dashboard with alerts and top candidates
- Automatic reconnection and error handling
- Support for multiple token types (bonding, migrated, minted)

## Setup

### Prerequisites

**Option 1: Local Development**
- Node.js 18+
- npm or yarn
- Wallet private key for authentication
- TypeScript 5.9+

**Option 2: Docker**
- Docker
- Wallet private key for authentication

### Installation

```bash
npm install
```

### Environment Variables

Create a `.env` file in the project root:

```env
API_URL=https://api-dev.opsin-dev.finance
AUTH_PRIVATE_KEY=<PK of the wallet you use for login>
```

**Note**: The `.env` file is gitignored. Never commit your private key.

### Running

The `start` script will automatically build TypeScript and run the compiled code:

```bash
npm start
```

To build only:

```bash
npm run build
```

### Running with Docker

Build and start the application in a Docker container:

```bash
make start
```

This will:
1. Build the Docker image
2. Start a container with your `.env` file loaded
3. Automatically remove the container when stopped

**Note**: Ensure your `.env` file exists in the project root before running `make start`.

To build the Docker image without starting:

```bash
make build
```

To stop a running container:

```bash
make stop
```

## Usage

Once running, the CLI dashboard will:

1. Connect to WebSocket stream
2. Subscribe to token update topics
3. Display real-time alerts when meme tokens are detected
4. Show table of top candidates sorted by score

**Keyboard**: Press `Ctrl+C` to exit gracefully

## Project Structure

```
/
├── src/
│   ├── auth/                      # Authentication logic
│   │   ├── get-account.ts
│   │   └── get-token.ts
│   ├── meme-detector/             # Detection algorithm modules
│   │   ├── metrics-calculator.ts  # Calculate detection metrics
│   │   ├── reason-builder.ts      # Build alert reasons
│   │   ├── score-calculator.ts    # Calculate meme scores
│   │   ├── token-filter.ts        # Filter tokens for analysis
│   │   └── token-repository.ts    # Manage token state
│   ├── websocket-client.ts        # WebSocket connection management
│   ├── message-parser.ts          # Parse incoming events
│   ├── meme-detector.ts           # Main detection orchestrator
│   ├── monitor.ts                 # CLI dashboard
│   ├── types.ts                   # TypeScript type definitions
│   └── cli.ts                     # Main entry point
├── docs/
│   ├── REVERSE_ENGINEERING.md     # Discovery process
│   ├── ALGORITHM.md               # Detection logic
│   └── API_SPEC.md                # WebSocket protocol
├── dist/                          # Compiled JavaScript (generated)
├── Dockerfile                     # Docker configuration
├── Makefile                       # Build and run commands
├── package.json
├── tsconfig.json
└── README.md
```

## Detection Metrics

The algorithm tracks 6 key metrics:

1. **Transaction Velocity** (30%): Rate of transaction increase
2. **Holder Growth Rate** (25%): Rate of new holder accumulation  
3. **Buy/Sell Ratio** (20%): Accumulation pressure indicator
4. **Volume Momentum** (15%): Sustained volume increase
5. **Hit Rate** (10%): Percentage of successful trades
6. **Update Frequency**: Active trading indicator

See `docs/ALGORITHM.md` for detailed explanation.

## Time Spent

- Reverse engineering: ~2 hours
- Implementation: ~3 hours
- Documentation: ~1 hour
- Testing and refinement: ~1 hour
- **Total: ~7 hours**

## Challenges Faced

1. **WebSocket Authentication**: Discovering that authentication uses subprotocol array instead of headers required analyzing browser network traffic
2. **Token Expiration**: Implementing automatic reconnection when tokens expire (code 1008)
3. **Message Format Variations**: Handling both single events and arrays of events in messages
4. **Type Safety**: Creating comprehensive types from observed data patterns without documentation
5. **Real-time Rate Calculation**: Calculating accurate rates from incremental updates over variable time windows
6. **CLI Dashboard**: Creating a non-scrolling terminal UI that updates in place

## What I Would Do With More Time

1. **Machine Learning Integration**: Train ML model on historical meme token data for better predictions
2. **Social Signals**: Integrate Twitter/Discord activity metrics
3. **Historical Analysis**: Track tokens over longer periods (hours/days) for better context
4. **Chain-Specific Thresholds**: Different detection parameters per blockchain
5. **Backtesting**: Validate algorithm against known meme token launches
6. **Database Storage**: Persist alerts and metrics for analysis
7. **Web Dashboard**: Create web UI with charts and visualizations
8. **Notification System**: Email/SMS alerts for high-score tokens

## Documentation

- `docs/REVERSE_ENGINEERING.md`: How the WebSocket API was discovered
- `docs/ALGORITHM.md`: Detailed explanation of detection metrics and scoring
- `docs/API_SPEC.md`: Complete WebSocket protocol specification

## License

ISC

