import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

interface ToolCapability {
  name: string;
  description?: string;
}

interface ResourceCapability {
  uri: string;
  name: string;
  description?: string;
  mimeType?: string;
}

interface PromptCapability {
  name: string;
  description?: string;
  arguments?: Array<{ name: string; description?: string; required?: boolean }>;
}

export interface ServerCapabilities {
  tools: ToolCapability[];
  resources: ResourceCapability[];
  prompts: PromptCapability[];
  serverInfo?: { name: string; version: string };
}

export interface ValidationResult {
  valid: boolean;
  capabilities: ServerCapabilities | null;
  errors: string[];
}

export async function validateMcpServer(
  command: string,
  args: string[],
): Promise<ValidationResult> {
  const errors: string[] = [];
  let client: Client | null = null;
  let transport: StdioClientTransport | null = null;

  try {
    client = new Client({ name: "mcp-registry-validator", version: "1.0.0" });

    transport = new StdioClientTransport({
      command,
      args,
      stderr: "pipe",
    });

    await client.connect(transport);

    const capabilities: ServerCapabilities = {
      tools: [],
      resources: [],
      prompts: [],
    };

    const serverVersion = client.getServerVersion();
    if (serverVersion) {
      capabilities.serverInfo = {
        name: serverVersion.name,
        version: serverVersion.version,
      };
    }

    try {
      const toolsResult = await client.listTools();
      capabilities.tools = toolsResult.tools.map((t) => ({
        name: t.name,
        description: t.description,
      }));
    } catch {
      // Server may not support tools
    }

    try {
      const resourcesResult = await client.listResources();
      capabilities.resources = resourcesResult.resources.map((r) => ({
        uri: r.uri,
        name: r.name,
        description: r.description,
        mimeType: r.mimeType,
      }));
    } catch {
      // Server may not support resources
    }

    try {
      const promptsResult = await client.listPrompts();
      capabilities.prompts = promptsResult.prompts.map((p) => ({
        name: p.name,
        description: p.description,
        arguments: p.arguments,
      }));
    } catch {
      // Server may not support prompts
    }

    return { valid: true, capabilities, errors: [] };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    errors.push(`Validation failed: ${message}`);
    return { valid: false, capabilities: null, errors };
  } finally {
    try {
      await transport?.close();
    } catch {
      // Ignore cleanup errors
    }
  }
}
