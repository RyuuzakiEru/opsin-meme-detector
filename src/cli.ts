import { GetAuthTokenService } from "./auth/get-token.js";
import { WebSocketClient, type TokenEvent } from "./websocket-client.js";
import { parseTokenEvent } from "./message-parser.js";
import { MemeDetector } from "./meme-detector.js";
import { Monitor } from "./monitor.js";
import { TokenRepository } from "./meme-detector/token-repository.js";
import { TokenFilter } from "./meme-detector/token-filter.js";
import { MetricsCalculator } from "./meme-detector/metrics-calculator.js";
import { ScoreCalculator } from "./meme-detector/score-calculator.js";
import { ReasonBuilder } from "./meme-detector/reason-builder.js";
import dotenv from "dotenv";

dotenv.config();

process.on("uncaughtException", (error) => {
  console.error("Uncaught Exception:", error);
  if (error instanceof Error) {
    console.error("Message:", error.message);
    console.error("Stack:", error.stack);
  }
  process.exit(1);
});

process.on("unhandledRejection", (reason) => {
  console.error("Unhandled Rejection:", reason);
  if (reason instanceof Error) {
    console.error("Message:", reason.message);
    console.error("Stack:", reason.stack);
  }
  process.exit(1);
});

async function main() {
  const WSS_ENDPOINT = process.env.WSS_ENDPOINT;

  if (!WSS_ENDPOINT) {
    throw new Error("WSS_ENDPOINT is not set");
  }

  if (typeof WSS_ENDPOINT !== "string") {
    throw new Error("WSS_ENDPOINT is not a string");
  }

  try {
    const repository = new TokenRepository(15 * 60 * 1000);
    const filter = new TokenFilter();
    const metricsCalculator = new MetricsCalculator();
    const scoreCalculator = new ScoreCalculator();
    const reasonBuilder = new ReasonBuilder();
    const detector = new MemeDetector({
      repository,
      filter,
      metricsCalculator,
      scoreCalculator,
      reasonBuilder,
    });
    const monitor = new Monitor(detector);

    monitor.start();

    const client = new WebSocketClient({
      url: WSS_ENDPOINT,
      getAuthToken: GetAuthTokenService,
      onEvent: (event: TokenEvent) => {
        const tokenData = parseTokenEvent(event);
        if (!tokenData) {
          return;
        }

        const timestamp = new Date(event.timestamp).getTime();
        const alert = detector.analyze(tokenData, timestamp);

        if (alert) {
          monitor.onAlert(alert);
        }

        monitor.setConnectionStatus("Connected");
      },
      onDisconnect: () => {
        monitor.setConnectionStatus("Disconnected");
      },
      onError: (error: unknown) => {
        if (error instanceof Error) {
          console.error("Error:", error.message);
          console.error(error.stack);
        } else {
          console.error("Error:", JSON.stringify(error, null, 2));
        }
      },
      subscriptions: [
        "minted-tokens",
        "bonding-tokens",
        "migrated-tokens",
      ],
    });

    await client.connect();
    monitor.setConnectionStatus("Connected");

    process.on("SIGINT", () => {
      monitor.stop();
      client.close();
      process.exit(0);
    });
  } catch (error) {
    if (error instanceof Error) {
      console.error("Failed to start:", error.message);
      console.error(error.stack);
    } else {
      console.error("Failed to start:", error);
    }
    process.exit(1);
  }
}

main();
