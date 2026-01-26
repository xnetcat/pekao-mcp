#!/usr/bin/env node

/**
 * Pekao Polish API MCP Server
 * Main entry point
 */

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { loadConfig, loadConfigSafe } from './config/index.js';
import { createPekaoClient } from './api/client.js';
import { registerAllTools } from './tools/index.js';

/**
 * Main function to start the MCP server
 */
async function main(): Promise<void> {
  // Check configuration
  const configCheck = loadConfigSafe();

  if (!configCheck.isComplete) {
    console.error('Warning: Configuration is incomplete. Some features may not work.');
    console.error('Missing environment variables. Please check .env.example for required variables.');
  }

  // Create MCP server
  const server = new McpServer({
    name: 'pekao-polish-api',
    version: '1.0.0',
  });

  // Try to initialize the client if config is complete
  if (configCheck.isComplete) {
    try {
      const config = loadConfig();
      const client = createPekaoClient(config);

      // Initialize the client (load certificates)
      await client.initialize();

      // Register all tools
      registerAllTools(server, client);

      console.error('Pekao MCP server initialized successfully');
      console.error(`Environment: ${config.environment}`);
      console.error(`Base URL: ${config.baseUrl}`);
    } catch (error) {
      console.error('Failed to initialize Pekao client:', error);
      console.error('Server will start but API calls may fail.');

      // Still register tools with a placeholder client
      // This allows the server to start and provide error messages
      try {
        const config = loadConfig();
        const client = createPekaoClient(config);
        registerAllTools(server, client);
      } catch {
        // If we can't even create the client, that's fine
        // The server will just have no tools registered
      }
    }
  } else {
    console.error('Configuration incomplete. Please set the required environment variables:');
    console.error('  - PEKAO_CLIENT_ID');
    console.error('  - PEKAO_CLIENT_SECRET');
    console.error('  - PEKAO_CERT_PATH');
    console.error('  - PEKAO_KEY_PATH');
    console.error('  - PEKAO_KEY_ID');
    console.error('  - PEKAO_REDIRECT_URI');
  }

  // Connect via stdio transport
  const transport = new StdioServerTransport();
  await server.connect(transport);

  console.error('Pekao MCP server running on stdio');
}

// Run the server
main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
