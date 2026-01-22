var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/main.ts
var main_exports = {};
__export(main_exports, {
  default: () => LeaderKeyPlugin
});
module.exports = __toCommonJS(main_exports);
var import_obsidian2 = require("obsidian");

// src/leader-key-manager.ts
var LeaderKeyManager = class {
  constructor(app, settings, onStateChange) {
    this.state = "idle";
    this.timeoutId = null;
    this.app = app;
    this.settings = settings;
    this.onStateChange = onStateChange;
    this.keydownHandler = this.handleKeydown.bind(this);
  }
  start() {
    document.addEventListener("keydown", this.keydownHandler, { capture: true });
  }
  stop() {
    document.removeEventListener("keydown", this.keydownHandler, { capture: true });
    this.reset();
  }
  updateSettings(settings) {
    this.settings = settings;
  }
  handleKeydown(e) {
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
  isLeaderKey(e) {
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
    const noOtherModifiers = (this.settings.leaderModifier === "Meta" || !e.metaKey) && (this.settings.leaderModifier === "Ctrl" || !e.ctrlKey) && (this.settings.leaderModifier === "Alt" || !e.altKey) && !e.shiftKey;
    return isCorrectKey && isCorrectModifier && noOtherModifiers;
  }
  enterWaitingState() {
    this.state = "waiting";
    this.onStateChange("waiting");
    this.timeoutId = window.setTimeout(() => {
      this.reset();
    }, this.settings.timeout);
  }
  executeMapping(key) {
    const mapping = this.settings.mappings.find(
      (m) => m.key.toLowerCase() === key.toLowerCase()
    );
    if (mapping) {
      this.app.commands.executeCommandById(mapping.commandId);
    }
    this.reset();
  }
  reset() {
    if (this.timeoutId !== null) {
      window.clearTimeout(this.timeoutId);
      this.timeoutId = null;
    }
    this.state = "idle";
    this.onStateChange("idle");
  }
};

// src/settings.ts
var import_obsidian = require("obsidian");

// src/commands.ts
var DEFAULT_MAPPINGS = [
  { key: "v", commandId: "workspace:split-vertical", description: "Split vertically" },
  { key: "h", commandId: "workspace:split-horizontal", description: "Split horizontally" },
  { key: "w", commandId: "workspace:close", description: "Close current tab" },
  { key: "ArrowLeft", commandId: "workspace:focus-left", description: "Focus left pane" },
  { key: "ArrowRight", commandId: "workspace:focus-right", description: "Focus right pane" },
  { key: "ArrowUp", commandId: "workspace:focus-above", description: "Focus above pane" },
  { key: "ArrowDown", commandId: "workspace:focus-below", description: "Focus below pane" }
];

// src/settings.ts
var DEFAULT_SETTINGS = {
  leaderKey: "k",
  leaderModifier: "Meta",
  timeout: 1e3,
  mappings: [...DEFAULT_MAPPINGS]
};
var LeaderKeySettingTab = class extends import_obsidian.PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }
  display() {
    const { containerEl } = this;
    containerEl.empty();
    containerEl.createEl("h2", { text: "Leader Key Settings" });
    new import_obsidian.Setting(containerEl).setName("Leader Key").setDesc("The key to use as the leader key (e.g., k for Cmd+K)").addText(
      (text) => text.setPlaceholder("k").setValue(this.plugin.settings.leaderKey).onChange(async (value) => {
        this.plugin.settings.leaderKey = value.toLowerCase();
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("Modifier Key").setDesc("The modifier key to use with the leader key").addDropdown(
      (dropdown) => dropdown.addOption("Meta", "Cmd (Mac) / Win (Windows)").addOption("Ctrl", "Ctrl").addOption("Alt", "Alt").setValue(this.plugin.settings.leaderModifier).onChange(async (value) => {
        this.plugin.settings.leaderModifier = value;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("Timeout").setDesc("Time in milliseconds to wait for the next key after pressing the leader key").addSlider(
      (slider) => slider.setLimits(500, 3e3, 100).setValue(this.plugin.settings.timeout).setDynamicTooltip().onChange(async (value) => {
        this.plugin.settings.timeout = value;
        await this.plugin.saveSettings();
      })
    );
    containerEl.createEl("h3", { text: "Key Mappings" });
    const mappingsContainer = containerEl.createDiv("leader-key-mappings");
    this.renderMappings(mappingsContainer);
    new import_obsidian.Setting(containerEl).addButton(
      (button) => button.setButtonText("Add New Mapping").onClick(() => {
        new AddMappingModal(this.app, this.plugin, () => {
          this.renderMappings(mappingsContainer);
        }).open();
      })
    );
    new import_obsidian.Setting(containerEl).addButton(
      (button) => button.setButtonText("Reset to Defaults").onClick(async () => {
        this.plugin.settings.mappings = [...DEFAULT_MAPPINGS];
        await this.plugin.saveSettings();
        this.renderMappings(mappingsContainer);
      })
    );
  }
  renderMappings(container) {
    container.empty();
    const table = container.createEl("table", { cls: "leader-key-table" });
    const headerRow = table.createEl("tr");
    headerRow.createEl("th", { text: "Key" });
    headerRow.createEl("th", { text: "Command" });
    headerRow.createEl("th", { text: "Description" });
    headerRow.createEl("th", { text: "Actions" });
    for (const mapping of this.plugin.settings.mappings) {
      const row = table.createEl("tr");
      row.createEl("td", { text: this.formatKey(mapping.key) });
      row.createEl("td", { text: mapping.commandId });
      row.createEl("td", { text: mapping.description });
      const actionsCell = row.createEl("td");
      const deleteButton = actionsCell.createEl("button", { text: "Delete" });
      deleteButton.addEventListener("click", async () => {
        this.plugin.settings.mappings = this.plugin.settings.mappings.filter(
          (m) => m.key !== mapping.key
        );
        await this.plugin.saveSettings();
        this.renderMappings(container);
      });
    }
  }
  formatKey(key) {
    const keyNames = {
      ArrowLeft: "\u2190",
      ArrowRight: "\u2192",
      ArrowUp: "\u2191",
      ArrowDown: "\u2193"
    };
    return keyNames[key] || key.toUpperCase();
  }
};
var AddMappingModal = class extends import_obsidian.Modal {
  constructor(app, plugin, onSave) {
    super(app);
    this.selectedKey = "";
    this.selectedCommandId = "";
    this.description = "";
    this.plugin = plugin;
    this.onSave = onSave;
  }
  onOpen() {
    const { contentEl } = this;
    contentEl.empty();
    contentEl.createEl("h2", { text: "Add Key Mapping" });
    new import_obsidian.Setting(contentEl).setName("Key").setDesc("Press the key you want to map (after the leader key)").addText((text) => {
      text.setPlaceholder("Press a key...");
      text.inputEl.addEventListener("keydown", (e) => {
        e.preventDefault();
        this.selectedKey = e.key;
        text.setValue(this.formatKey(e.key));
      });
    });
    new import_obsidian.Setting(contentEl).setName("Command").setDesc("Select the Obsidian command to execute").addDropdown((dropdown) => {
      const commands = this.app.commands.listCommands();
      commands.sort((a, b) => a.name.localeCompare(b.name));
      for (const cmd of commands) {
        dropdown.addOption(cmd.id, cmd.name);
      }
      dropdown.onChange((value) => {
        this.selectedCommandId = value;
        const cmd = commands.find((c) => c.id === value);
        if (cmd && !this.description) {
          this.description = cmd.name;
        }
      });
    });
    new import_obsidian.Setting(contentEl).setName("Description").setDesc("A short description for this mapping").addText(
      (text) => text.setPlaceholder("Description").onChange((value) => {
        this.description = value;
      })
    );
    new import_obsidian.Setting(contentEl).addButton(
      (button) => button.setButtonText("Cancel").onClick(() => {
        this.close();
      })
    ).addButton(
      (button) => button.setButtonText("Save").setCta().onClick(async () => {
        if (!this.selectedKey || !this.selectedCommandId) {
          return;
        }
        const existingIndex = this.plugin.settings.mappings.findIndex(
          (m) => m.key === this.selectedKey
        );
        if (existingIndex >= 0) {
          this.plugin.settings.mappings[existingIndex] = {
            key: this.selectedKey,
            commandId: this.selectedCommandId,
            description: this.description || this.selectedCommandId
          };
        } else {
          this.plugin.settings.mappings.push({
            key: this.selectedKey,
            commandId: this.selectedCommandId,
            description: this.description || this.selectedCommandId
          });
        }
        await this.plugin.saveSettings();
        this.onSave();
        this.close();
      })
    );
  }
  formatKey(key) {
    const keyNames = {
      ArrowLeft: "\u2190",
      ArrowRight: "\u2192",
      ArrowUp: "\u2191",
      ArrowDown: "\u2193"
    };
    return keyNames[key] || key.toUpperCase();
  }
  onClose() {
    const { contentEl } = this;
    contentEl.empty();
  }
};

// src/main.ts
var LeaderKeyPlugin = class extends import_obsidian2.Plugin {
  constructor() {
    super(...arguments);
    this.settings = DEFAULT_SETTINGS;
    this.leaderKeyManager = null;
    this.statusBarItem = null;
  }
  async onload() {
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
  onunload() {
    if (this.leaderKeyManager) {
      this.leaderKeyManager.stop();
    }
  }
  async loadSettings() {
    this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
  }
  async saveSettings() {
    await this.saveData(this.settings);
    if (this.leaderKeyManager) {
      this.leaderKeyManager.updateSettings(this.settings);
    }
  }
  updateStatusBar(state) {
    if (!this.statusBarItem)
      return;
    if (state === "waiting") {
      const modKey = this.settings.leaderModifier === "Meta" ? "\u2318" : this.settings.leaderModifier;
      this.statusBarItem.setText(`${modKey}+${this.settings.leaderKey.toUpperCase()}...`);
      this.statusBarItem.addClass("leader-key-waiting");
    } else {
      this.statusBarItem.setText("");
      this.statusBarItem.removeClass("leader-key-waiting");
    }
  }
};
