import { App, PluginSettingTab, Setting, Modal, Command } from "obsidian";
import type LeaderKeyPlugin from "./main";
import { KeyMapping, DEFAULT_MAPPINGS } from "./commands";

export interface LeaderKeySettings {
  leaderKey: string;
  leaderModifier: "Meta" | "Ctrl" | "Alt";
  timeout: number;
  mappings: KeyMapping[];
}

export const DEFAULT_SETTINGS: LeaderKeySettings = {
  leaderKey: "k",
  leaderModifier: "Meta",
  timeout: 1000,
  mappings: [...DEFAULT_MAPPINGS],
};

export class LeaderKeySettingTab extends PluginSettingTab {
  plugin: LeaderKeyPlugin;

  constructor(app: App, plugin: LeaderKeyPlugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display(): void {
    const { containerEl } = this;
    containerEl.empty();

    containerEl.createEl("h2", { text: "Leader Key Settings" });

    new Setting(containerEl)
      .setName("Leader Key")
      .setDesc("The key to use as the leader key (e.g., k for Cmd+K)")
      .addText((text) =>
        text
          .setPlaceholder("k")
          .setValue(this.plugin.settings.leaderKey)
          .onChange(async (value) => {
            this.plugin.settings.leaderKey = value.toLowerCase();
            await this.plugin.saveSettings();
          })
      );

    new Setting(containerEl)
      .setName("Modifier Key")
      .setDesc("The modifier key to use with the leader key")
      .addDropdown((dropdown) =>
        dropdown
          .addOption("Meta", "Cmd (Mac) / Win (Windows)")
          .addOption("Ctrl", "Ctrl")
          .addOption("Alt", "Alt")
          .setValue(this.plugin.settings.leaderModifier)
          .onChange(async (value) => {
            this.plugin.settings.leaderModifier = value as "Meta" | "Ctrl" | "Alt";
            await this.plugin.saveSettings();
          })
      );

    new Setting(containerEl)
      .setName("Timeout")
      .setDesc("Time in milliseconds to wait for the next key after pressing the leader key")
      .addSlider((slider) =>
        slider
          .setLimits(500, 3000, 100)
          .setValue(this.plugin.settings.timeout)
          .setDynamicTooltip()
          .onChange(async (value) => {
            this.plugin.settings.timeout = value;
            await this.plugin.saveSettings();
          })
      );

    containerEl.createEl("h3", { text: "Key Mappings" });

    const mappingsContainer = containerEl.createDiv("leader-key-mappings");
    this.renderMappings(mappingsContainer);

    new Setting(containerEl).addButton((button) =>
      button.setButtonText("Add New Mapping").onClick(() => {
        new AddMappingModal(this.app, this.plugin, () => {
          this.renderMappings(mappingsContainer);
        }).open();
      })
    );

    new Setting(containerEl).addButton((button) =>
      button.setButtonText("Reset to Defaults").onClick(async () => {
        this.plugin.settings.mappings = [...DEFAULT_MAPPINGS];
        await this.plugin.saveSettings();
        this.renderMappings(mappingsContainer);
      })
    );
  }

  private renderMappings(container: HTMLElement): void {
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

  private formatKey(key: string): string {
    const keyNames: Record<string, string> = {
      ArrowLeft: "←",
      ArrowRight: "→",
      ArrowUp: "↑",
      ArrowDown: "↓",
    };
    return keyNames[key] || key.toUpperCase();
  }
}

class AddMappingModal extends Modal {
  plugin: LeaderKeyPlugin;
  onSave: () => void;
  selectedKey: string = "";
  selectedCommandId: string = "";
  description: string = "";

  constructor(app: App, plugin: LeaderKeyPlugin, onSave: () => void) {
    super(app);
    this.plugin = plugin;
    this.onSave = onSave;
  }

  onOpen(): void {
    const { contentEl } = this;
    contentEl.empty();

    contentEl.createEl("h2", { text: "Add Key Mapping" });

    new Setting(contentEl)
      .setName("Key")
      .setDesc("Press the key you want to map (after the leader key)")
      .addText((text) => {
        text.setPlaceholder("Press a key...");
        text.inputEl.addEventListener("keydown", (e: KeyboardEvent) => {
          e.preventDefault();
          this.selectedKey = e.key;
          text.setValue(this.formatKey(e.key));
        });
      });

    new Setting(contentEl)
      .setName("Command")
      .setDesc("Select the Obsidian command to execute")
      .addDropdown((dropdown) => {
        const commands = this.app.commands.listCommands();
        commands.sort((a: Command, b: Command) => a.name.localeCompare(b.name));
        for (const cmd of commands) {
          dropdown.addOption(cmd.id, cmd.name);
        }
        dropdown.onChange((value) => {
          this.selectedCommandId = value;
          const cmd = commands.find((c: Command) => c.id === value);
          if (cmd && !this.description) {
            this.description = cmd.name;
          }
        });
      });

    new Setting(contentEl)
      .setName("Description")
      .setDesc("A short description for this mapping")
      .addText((text) =>
        text.setPlaceholder("Description").onChange((value) => {
          this.description = value;
        })
      );

    new Setting(contentEl)
      .addButton((button) =>
        button.setButtonText("Cancel").onClick(() => {
          this.close();
        })
      )
      .addButton((button) =>
        button
          .setButtonText("Save")
          .setCta()
          .onClick(async () => {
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
                description: this.description || this.selectedCommandId,
              };
            } else {
              this.plugin.settings.mappings.push({
                key: this.selectedKey,
                commandId: this.selectedCommandId,
                description: this.description || this.selectedCommandId,
              });
            }

            await this.plugin.saveSettings();
            this.onSave();
            this.close();
          })
      );
  }

  private formatKey(key: string): string {
    const keyNames: Record<string, string> = {
      ArrowLeft: "←",
      ArrowRight: "→",
      ArrowUp: "↑",
      ArrowDown: "↓",
    };
    return keyNames[key] || key.toUpperCase();
  }

  onClose(): void {
    const { contentEl } = this;
    contentEl.empty();
  }
}
