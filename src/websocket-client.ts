import type { IGetAuthTokenService } from "./auth/get-token.js";

export interface TokenEvent {
  id: string;
  topic: string;
  type: string;
  success: boolean;
  timestamp: string;
  data: unknown;
}

export interface SocketClientOptions {
  url: string;
  getAuthToken: IGetAuthTokenService;
  onEvent: (event: TokenEvent) => void;
  onDisconnect: () => void;
  onError: (err: unknown) => void;
  subscriptions?: SubscriptionTopic[];
}

export type SubscriptionTopic =
  | "composition"
  | "notifications"
  | "minted-tokens"
  | "bonding-tokens"
  | "migrated-tokens";

export class WebSocketClient {
  private socket?: WebSocket;
  private reconnecting = false;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = Infinity;
  private reconnectDelay = 1000;
  private maxReconnectDelay = 30000;
  private reconnectTimeout?: NodeJS.Timeout;
  private shouldReconnect = true;

  constructor(private readonly opts: SocketClientOptions) {}

  async connect() {
    try {
      const token = await this.opts.getAuthToken.exec();
      this.socket = new WebSocket(this.opts.url, ["authorization", token]);

      this.socket.onopen = () => {
        console.log("🔌 Connected");
        this.reconnecting = false;
        this.reconnectAttempts = 0;
        this.reconnectDelay = 1000;
        this.subscribeToTopics();
      };

      this.socket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data as string);
          if (data?.events) {
            for (const ev of data.events as TokenEvent[]) {
              this.opts.onEvent(ev);
            }
          } else if (data) {
            this.opts.onEvent(data as TokenEvent);
          }
        } catch (err) {
          console.log("📡 Raw message:", event.data);
        }
      };

      this.socket.onerror = (event) => {
        console.error("⚠️ WebSocket error occurred");
        this.opts.onError?.(new Error("WebSocket error", { cause: event }));
      };

      this.socket.onclose = async (event) => {
        console.log("🔌 Disconnected:", event.code, event.reason || "No reason");
        
        this.opts.onDisconnect?.();
        
        if (
          event.code === 1008 ||
          event.reason?.toLowerCase().includes("unauthorized")
        ) {
          if (!this.reconnecting && this.shouldReconnect) {
            this.reconnecting = true;
            this.reconnectAttempts = 0;
            this.reconnectDelay = 1000;
            console.log("🔁 Token expired — refreshing...");
            try {
              await this.connect();
            } catch (err) {
              const error = err instanceof Error ? err : new Error(String(err));
              console.error("❌ Reconnection failed:", error.message);
              this.opts.onError?.(error);
              this.scheduleReconnect();
            }
          }
          return;
        }
        
        if (this.shouldReconnect && !this.reconnecting) {
          this.scheduleReconnect();
        }
      };
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      console.error("❌ Failed to create WebSocket:", error.message);
      this.opts.onError?.(error);
    }
  }

  private subscribeToTopics() {
    if (
      !this.socket ||
      this.socket.readyState !== WebSocket.OPEN ||
      !this.opts.subscriptions?.length
    ) {
      return;
    }

    for (const topic of this.opts.subscriptions) {
      const message = {
        events: [
          {
            id: crypto.randomUUID(),
            topic,
            type: "subscribe",
            payload: this.buildPayload(topic),
          },
        ],
      };
      console.log(`📨 Subscribing to "${topic}"`);
      this.socket.send(JSON.stringify(message));
    }
  }

  private buildPayload(topic: SubscriptionTopic): object {
    switch (topic) {
      case "notifications":
        return { dateRange: [], categories: [], unreadOnly: false };
      default:
        return {};
    }
  }

  private scheduleReconnect() {
    if (!this.shouldReconnect) {
      return;
    }

    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error(`❌ Max reconnection attempts (${this.maxReconnectAttempts}) reached`);
      process.exit(1);
    }

    this.reconnecting = true;
    this.reconnectAttempts++;

    const delay = Math.min(
      this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1),
      this.maxReconnectDelay
    );

    console.log(`🔁 Reconnecting in ${delay / 1000}s... (attempt ${this.reconnectAttempts})`);

    this.reconnectTimeout = setTimeout(async () => {
      try {
        await this.connect();
      } catch (err) {
        const error = err instanceof Error ? err : new Error(String(err));
        console.error("❌ Reconnection failed:", error.message);
        this.opts.onError?.(error);
        this.scheduleReconnect();
      }
    }, delay);
  }

  close() {
    this.shouldReconnect = false;
    this.reconnecting = false;
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      delete this.reconnectTimeout;
    }
    this.socket?.close();
  }
}