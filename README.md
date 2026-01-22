# Leader Key for Obsidian

A plugin that brings VS Code-style key sequences (leader key) to Obsidian.

Press `Cmd+K` followed by another key to quickly execute commands.

## Features

- **Vim Mode Compatible** - Works seamlessly with Obsidian's Vim mode
- **Customizable Key Mappings** - Add your own key sequences for any Obsidian command
- **Visual Feedback** - Status bar shows when waiting for the next key
- **Configurable Timeout** - Adjust how long to wait for the follow-up key

## Usage

1. Press `Cmd+K` (Mac) or `Ctrl+K` (Windows/Linux)
2. Status bar shows `⌘+K...` indicating it's waiting
3. Press another key to execute the mapped command

## Default Key Mappings

| Key Sequence | Action |
|-------------|--------|
| `Cmd+K` → `V` | Split vertically |
| `Cmd+K` → `H` | Split horizontally |
| `Cmd+K` → `W` | Close current tab |
| `Cmd+K` → `←` | Focus left pane |
| `Cmd+K` → `→` | Focus right pane |
| `Cmd+K` → `↑` | Focus pane above |
| `Cmd+K` → `↓` | Focus pane below |

## Installation

### Manual Installation

1. Download `main.js`, `manifest.json`, and `styles.css` from the [latest release](../../releases/latest)
2. Create a folder named `leader-key` in your vault's plugins folder:
   ```
   {your-vault}/.obsidian/plugins/leader-key/
   ```
3. Copy the downloaded files into this folder
4. Restart Obsidian
5. Go to Settings → Community plugins → Enable "Leader Key"

### Using BRAT (Beta Reviewers Auto-update Tool)

1. Install the [BRAT plugin](https://github.com/TfTHacker/obsidian42-brat)
2. Open BRAT settings
3. Click "Add Beta plugin"
4. Enter the repository URL: `your-username/obsidian-leader-key`
5. Enable the plugin in Community plugins

### From Source

```bash
# Clone the repository
git clone https://github.com/your-username/obsidian-leader-key.git
cd obsidian-leader-key

# Install dependencies
npm install

# Build
npm run build

# Copy to your vault
cp main.js manifest.json styles.css {your-vault}/.obsidian/plugins/leader-key/
```

## Configuration

Go to Settings → Leader Key to customize:

- **Leader Key** - The key to use (default: `K`)
- **Modifier Key** - Cmd, Ctrl, or Alt
- **Timeout** - How long to wait for the next key (default: 1000ms)
- **Key Mappings** - Add, edit, or delete custom mappings

## Vim Mode Compatibility

This plugin is designed to work with Obsidian's built-in Vim mode. It uses the capture phase to intercept key events before they reach the Vim handler.

## License

MIT License
