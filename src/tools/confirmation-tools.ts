/**
 * Confirmation of Funds MCP tools
 * CAF tools for Pekao Polish API
 */

import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { ConfirmationService } from '../api/confirmation.js';

/**
 * Register confirmation of funds tools
 */
export function registerConfirmationTools(
  server: McpServer,
  confirmationService: ConfirmationService
): void {
  // Check funds availability
  server.tool(
    'pekao-check-funds',
    'Check if funds are available on an account for a specific amount.',
    {
      accountNumber: z.string().max(34).describe('Account number in IBAN format'),
      amount: z.string().regex(/^(0|([1-9][0-9]{0,}))\.\d{2}$/).describe('Amount to check (e.g., "100.00")'),
      currency: z.string().max(3).describe('Currency code (e.g., "PLN", "EUR")'),
    },
    async (params) => {
      try {
        const response = await confirmationService.checkFunds({
          accountNumber: params.accountNumber,
          amount: params.amount,
          currency: params.currency,
        });

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                success: true,
                fundsAvailable: response.fundsAvailable,
                message: response.fundsAvailable
                  ? `Funds of ${params.amount} ${params.currency} are available on account ${params.accountNumber}`
                  : `Insufficient funds for ${params.amount} ${params.currency} on account ${params.accountNumber}`,
              }, null, 2),
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error',
              }, null, 2),
            },
          ],
          isError: true,
        };
      }
    }
  );
}
