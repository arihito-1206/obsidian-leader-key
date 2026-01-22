export interface KeyMapping {
  key: string;
  commandId: string;
  description: string;
}

export const DEFAULT_MAPPINGS: KeyMapping[] = [
  { key: "v", commandId: "workspace:split-vertical", description: "Split vertically" },
  { key: "h", commandId: "workspace:split-horizontal", description: "Split horizontally" },
  { key: "w", commandId: "workspace:close", description: "Close current tab" },
  { key: "ArrowLeft", commandId: "workspace:focus-left", description: "Focus left pane" },
  { key: "ArrowRight", commandId: "workspace:focus-right", description: "Focus right pane" },
  { key: "ArrowUp", commandId: "workspace:focus-above", description: "Focus above pane" },
  { key: "ArrowDown", commandId: "workspace:focus-below", description: "Focus below pane" },
];
