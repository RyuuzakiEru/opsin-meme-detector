import type { MemeAlert } from "./types.js";
import type { MemeDetector } from "./meme-detector.js";

export class Monitor {
  private recentAlerts: MemeAlert[] = [];
  private connectionStatus = "Disconnected";
  private lastUpdate = 0;
  private updateInterval: NodeJS.Timeout | null = null;

  constructor(private detector: MemeDetector) {}

  start() {
    console.clear();
    this.updateInterval = setInterval(() => {
      this.render();
    }, 1000);
  }

  stop() {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
    }
  }

  onAlert(alert: MemeAlert) {
    const existingIndex = this.recentAlerts.findIndex(
      (a) => a.tokenAddress === alert.tokenAddress && a.chain === alert.chain
    );

    if (existingIndex >= 0) {
      this.recentAlerts[existingIndex] = alert;
    } else {
      this.recentAlerts.unshift(alert);
      if (this.recentAlerts.length > 5) {
        this.recentAlerts = this.recentAlerts.slice(0, 5);
      }
    }
    this.render();
  }

  setConnectionStatus(status: string) {
    this.connectionStatus = status;
    this.render();
  }

  private render() {
    const now = Date.now();
    if (now - this.lastUpdate < 500) {
      return;
    }
    this.lastUpdate = now;

    console.clear();
    this.renderHeader();
    this.renderAlerts();
    this.renderTopCandidates();
  }

  private renderHeader() {
    const statusIcon = this.connectionStatus === "Connected" ? "🟢" : "🔴";
    const tokenCount = this.detector.getTokenCount();

    console.log("=".repeat(80));
    console.log("Real-Time Meme Detection");
    console.log(`Connected: ${statusIcon} ${this.connectionStatus}`);
    console.log(`Monitoring: ${tokenCount} tokens`);
    console.log("=".repeat(80));
    console.log();
  }

  private renderAlerts() {
    if (this.recentAlerts.length === 0) {
      return;
    }

    console.log("Recent Alerts:");
    console.log("-".repeat(100));

    for (const alert of this.recentAlerts.slice(0, 3)) {
      const detectedAtStr = this.formatTimestamp(alert.detectedAt);
      const lastActivityStr = this.formatTimestamp(alert.lastActivity);

      console.log(`🚨 ALERT: ${alert.tokenAddress} (${alert.chain})`);
      console.log(`   Score: ${alert.score.toFixed(0)}/100`);
      console.log(`   Reason: ${alert.reason}`);
      console.log(`   Detected At: ${detectedAtStr}`);
      console.log(`   Last Activity: ${lastActivityStr}`);
      console.log();
    }
  }

  private renderTopCandidates() {
    const candidates = this.detector.getTopCandidates(10);

    if (candidates.length === 0) {
      console.log("Active Tokens: No candidates yet");
      return;
    }

    // Column widths - keep these consistent
    const cols = {
      address: 44,
      chain: 8,
      score: 6,
      holders: 9,
      pro: 5,
      top10: 8,
      dev: 6,
      snipers: 9,
      detectedAt: 13,
      lastActivity: 15,
      volume: 12,
    };

    const separator = " | ";
    const totalWidth = Object.values(cols).reduce((sum, w) => sum + w, 0) + (Object.keys(cols).length - 1) * separator.length;

    // Helper function to format columns consistently
    const formatColumn = (value: string, width: number, align: "left" | "right"): string => {
      return align === "right" ? value.padStart(width) : value.padEnd(width);
    };

    console.log("Active Tokens:");
    console.log("-".repeat(totalWidth));
    
    // Header row - ensure all headers match column widths exactly
    const header = [
      formatColumn("Address", cols.address, "left"),
      formatColumn("Chain", cols.chain, "left"),
      formatColumn("Score", cols.score, "right"),
      formatColumn("Holders", cols.holders, "right"),
      formatColumn("Pro", cols.pro, "right"),
      formatColumn("Top10%", cols.top10, "right"),
      formatColumn("Dev%", cols.dev, "right"),
      formatColumn("Snipers%", cols.snipers, "right"),
      formatColumn("Detected At", cols.detectedAt, "left"),
      formatColumn("Last Activity", cols.lastActivity, "left"),
      formatColumn("Volume 1h", cols.volume, "right"),
    ].join(separator);
    
    console.log(header);
    console.log("-".repeat(totalWidth));

    // Data rows - ensure all values match column widths exactly
    for (const candidate of candidates) {
      const volume1h = candidate.metrics.volumeMomentum * 60;
      const detectedAtStr = this.formatTimestampShort(candidate.detectedAt);
      const lastActivityStr = this.formatTimestampShort(candidate.lastActivity);

      const row = [
        formatColumn(candidate.tokenAddress.substring(0, cols.address), cols.address, "left"),
        formatColumn(candidate.chain, cols.chain, "left"),
        formatColumn(candidate.score.toFixed(0), cols.score, "right"),
        formatColumn(Math.floor(candidate.holders).toString(), cols.holders, "right"),
        formatColumn(Math.floor(candidate.proTraders).toString(), cols.pro, "right"),
        formatColumn(`${candidate.top10Holders.toFixed(2)}%`, cols.top10, "right"),
        formatColumn(`${candidate.devHolders.toFixed(2)}%`, cols.dev, "right"),
        formatColumn(`${candidate.snipers.toFixed(2)}%`, cols.snipers, "right"),
        formatColumn(detectedAtStr, cols.detectedAt, "left"),
        formatColumn(lastActivityStr, cols.lastActivity, "left"),
        formatColumn(`$${volume1h.toFixed(2)}K`, cols.volume, "right"),
      ].join(separator);

      console.log(row);
    }
  }

  private formatTimestamp(timestamp: number): string {
    const now = Date.now();
    const diff = Math.floor((now - timestamp) / 1000);

    if (diff < 60) {
      return `${diff}s ago`;
    } else if (diff < 3600) {
      return `${Math.floor(diff / 60)}m ago`;
    } else if (diff < 86400) {
      return `${Math.floor(diff / 3600)}h ago`;
    } else {
      return `${Math.floor(diff / 86400)}d ago`;
    }
  }

  private formatTimestampShort(timestamp: number): string {
    const now = Date.now();
    const diff = Math.floor((now - timestamp) / 1000);

    if (diff < 60) {
      return `${diff}s`;
    } else if (diff < 3600) {
      return `${Math.floor(diff / 60)}m`;
    } else if (diff < 86400) {
      return `${Math.floor(diff / 3600)}h`;
    } else {
      return `${Math.floor(diff / 86400)}d`;
    }
  }
}

