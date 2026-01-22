import { App } from "obsidian";
import { LeaderKeySettings } from "./settings";

type State = "idle" | "waiting";

export class LeaderKeyManager {
  private app: App;
  private settings: LeaderKeySettings;
  private state: State = "idle";
  private timeoutId: number | null = null;
  private onStateChange: (state: State) => void;
  private keydownHandler: (e: KeyboardEvent) => void;

  constructor(
    app: App,
    settings: LeaderKeySettings,
    onStateChange: (state: State) => void
  ) {
    this.app = app;
    this.settings = settings;
    this.onStateChange = onStateChange;
    this.keydownHandler = this.handleKeydown.bind(this);
  }

  start(): void {
    // Use capture phase to handle events before Vim mode
    document.addEventListener("keydown", this.keydownHandler, { capture: true });
  }

  stop(): void {
    document.removeEventListener("keydown", this.keydownHandler, { capture: true });
    this.reset();
  }

  updateSettings(settings: LeaderKeySettings): void {
    this.settings = settings;
  }

  private handleKeydown(e: KeyboardEvent): void {
    if (this.state === "idle") {
      if (this.isLeaderKey(e)) {
        e.preventDefault();
        e.stopImmediatePropagation();
        this.enterWaitingState();
      }
    } else if (this.state === "waiting") {
      e.preventDefault();
      e.stopImmediatePropagation();
      this.executeMapping(e.key);
    }
  }

  private isLeaderKey(e: KeyboardEvent): boolean {
    const key = e.key.toLowerCase();
    const isCorrectKey = key === this.settings.leaderKey.toLowerCase();

    let isCorrectModifier = false;
    switch (this.settings.leaderModifier) {
      case "Meta":
        isCorrectModifier = e.metaKey;
        break;
      case "Ctrl":
        isCorrectModifier = e.ctrlKey;
        break;
      case "Alt":
        isCorrectModifier = e.altKey;
        break;
    }

    const noOtherModifiers =
      (this.settings.leaderModifier === "Meta" || !e.metaKey) &&
      (this.settings.leaderModifier === "Ctrl" || !e.ctrlKey) &&
      (this.settings.leaderModifier === "Alt" || !e.altKey) &&
      !e.shiftKey;

    return isCorrectKey && isCorrectModifier && noOtherModifiers;
  }

  private enterWaitingState(): void {
    this.state = "waiting";
    this.onStateChange("waiting");

    this.timeoutId = window.setTimeout(() => {
      this.reset();
    }, this.settings.timeout);
  }

  private executeMapping(key: string): void {
    const mapping = this.settings.mappings.find(
      (m) => m.key.toLowerCase() === key.toLowerCase()
    );

    if (mapping) {
      this.app.commands.executeCommandById(mapping.commandId);
    }

    this.reset();
  }

  private reset(): void {
    if (this.timeoutId !== null) {
      window.clearTimeout(this.timeoutId);
      this.timeoutId = null;
    }
    this.state = "idle";
    this.onStateChange("idle");
  }
}
