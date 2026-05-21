export type ClientType = "claude-desktop" | "cursor" | "windsurf" | "vscode-copilot";
export type OS = "macOS" | "windows" | "linux";

interface ServerInfo {
  name: string;
  slug: string;
  installCommand: string | null;
  npmPackage: string | null;
}

interface ConfigSnippet {
  client: ClientType;
  clientLabel: string;
  config: Record<string, unknown>;
  configPaths: Record<OS, string>;
}

export interface ConfigSnippets {
  [key: string]: ConfigSnippet;
}

function parseCommand(installCommand: string): { command: string; args: string[] } {
  const parts = installCommand.split(/\s+/);
  return { command: parts[0], args: parts.slice(1) };
}

function buildStdioEntry(installCommand: string) {
  const { command, args } = parseCommand(installCommand);
  return { command, args };
}

export function generateConfigSnippets(server: ServerInfo): ConfigSnippets {
  if (!server.installCommand) return {};

  const stdio = buildStdioEntry(server.installCommand);

  return {
    "claude-desktop": {
      client: "claude-desktop",
      clientLabel: "Claude Desktop",
      config: {
        mcpServers: {
          [server.slug]: {
            command: stdio.command,
            args: stdio.args,
          },
        },
      },
      configPaths: {
        macOS: "~/Library/Application Support/Claude/claude_desktop_config.json",
        windows: "%APPDATA%\\Claude\\claude_desktop_config.json",
        linux: "~/.config/Claude/claude_desktop_config.json",
      },
    },
    cursor: {
      client: "cursor",
      clientLabel: "Cursor",
      config: {
        mcpServers: {
          [server.slug]: {
            command: stdio.command,
            args: stdio.args,
          },
        },
      },
      configPaths: {
        macOS: "~/.cursor/mcp.json",
        windows: "%USERPROFILE%\\.cursor\\mcp.json",
        linux: "~/.cursor/mcp.json",
      },
    },
    windsurf: {
      client: "windsurf",
      clientLabel: "Windsurf",
      config: {
        mcpServers: {
          [server.slug]: {
            command: stdio.command,
            args: stdio.args,
          },
        },
      },
      configPaths: {
        macOS: "~/.codeium/windsurf/mcp_config.json",
        windows: "%USERPROFILE%\\.codeium\\windsurf\\mcp_config.json",
        linux: "~/.codeium/windsurf/mcp_config.json",
      },
    },
    "vscode-copilot": {
      client: "vscode-copilot",
      clientLabel: "VS Code Copilot",
      config: {
        mcp: {
          servers: {
            [server.slug]: {
              type: "stdio",
              command: stdio.command,
              args: stdio.args,
            },
          },
        },
      },
      configPaths: {
        macOS: "~/Library/Application Support/Code/User/settings.json",
        windows: "%APPDATA%\\Code\\User\\settings.json",
        linux: "~/.config/Code/User/settings.json",
      },
    },
  };
}
