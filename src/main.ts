import { Plugin } from "obsidian";
import { LeaderKeyManager } from "./leader-key-manager";
import { LeaderKeySettings, LeaderKeySettingTab, DEFAULT_SETTINGS } from "./settings";

export default class LeaderKeyPlugin extends Plugin {
  settings: LeaderKeySettings = DEFAULT_SETTINGS;
  private leaderKeyManager: LeaderKeyManager | null = null;
  private statusBarItem: HTMLElement | null = null;

  async onload(): Promise<void> {
    await this.loadSettings();

    this.statusBarItem = this.addStatusBarItem();
    this.statusBarItem.addClass("leader-key-status");
    this.updateStatusBar("idle");

    this.leaderKeyManager = new LeaderKeyManager(
      this.app,
      this.settings,
      (state) => this.updateStatusBar(state)
    );
    this.leaderKeyManager.start();

    this.addSettingTab(new LeaderKeySettingTab(this.app, this));
  }

  onunload(): void {
    if (this.leaderKeyManager) {
      this.leaderKeyManager.stop();
    }
  }

  async loadSettings(): Promise<void> {
    this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
  }

  async saveSettings(): Promise<void> {
    await this.saveData(this.settings);
    if (this.leaderKeyManager) {
      this.leaderKeyManager.updateSettings(this.settings);
    }
  }

  private updateStatusBar(state: "idle" | "waiting"): void {
    if (!this.statusBarItem) return;

    if (state === "waiting") {
      const modKey = this.settings.leaderModifier === "Meta" ? "⌘" : this.settings.leaderModifier;
      this.statusBarItem.setText(`${modKey}+${this.settings.leaderKey.toUpperCase()}...`);
      this.statusBarItem.addClass("leader-key-waiting");
    } else {
      this.statusBarItem.setText("");
      this.statusBarItem.removeClass("leader-key-waiting");
    }
  }
}
