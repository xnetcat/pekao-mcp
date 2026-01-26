/**
 * Tool registration orchestrator
 * Registers all MCP tools for Pekao Polish API
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { PekaoClient } from '../api/client.js';
import { createAuthService } from '../api/auth.js';
import { createAccountsService } from '../api/accounts.js';
import { createPaymentsService } from '../api/payments.js';
import { createConfirmationService } from '../api/confirmation.js';
import { registerAuthTools } from './auth-tools.js';
import { registerAccountTools } from './account-tools.js';
import { registerPaymentTools } from './payment-tools.js';
import { registerConfirmationTools } from './confirmation-tools.js';

/**
 * Register all MCP tools
 */
export function registerAllTools(server: McpServer, client: PekaoClient): void {
  // Create service instances
  const authService = createAuthService(client);
  const accountsService = createAccountsService(client);
  const paymentsService = createPaymentsService(client);
  const confirmationService = createConfirmationService(client);

  // Register tools for each service
  registerAuthTools(server, authService);
  registerAccountTools(server, accountsService);
  registerPaymentTools(server, paymentsService);
  registerConfirmationTools(server, confirmationService);
}

// Re-export individual registration functions
export { registerAuthTools } from './auth-tools.js';
export { registerAccountTools } from './account-tools.js';
export { registerPaymentTools } from './payment-tools.js';
export { registerConfirmationTools } from './confirmation-tools.js';
