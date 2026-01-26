/**
 * Account Information MCP tools
 * AIS tools for Pekao Polish API
 */

import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { AccountsService } from '../api/accounts.js';

/**
 * Register account information tools
 */
export function registerAccountTools(server: McpServer, accountsService: AccountsService): void {
  // Get all accounts
  server.tool(
    'pekao-get-accounts',
    'Get list of all user payment accounts.',
    {
      pageId: z.string().optional().describe('Page ID for pagination'),
      perPage: z.number().optional().describe('Number of results per page'),
    },
    async (params) => {
      try {
        const response = await accountsService.getAccounts({
          pageId: params.pageId,
          perPage: params.perPage,
        });

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                success: true,
                accounts: response.accounts,
                pageInfo: response.pageInfo,
                count: response.accounts?.length || 0,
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

  // Get single account details
  server.tool(
    'pekao-get-account',
    'Get detailed information about a specific account.',
    {
      accountNumber: z.string().describe('Account number in IBAN format'),
    },
    async (params) => {
      try {
        const response = await accountsService.getAccount(params.accountNumber);

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                success: true,
                account: response.account,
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

  // Get completed transactions
  server.tool(
    'pekao-get-transactions-done',
    'Get list of completed transactions for an account.',
    {
      accountNumber: z.string().describe('Account number in IBAN format'),
      type: z.enum(['CREDIT', 'DEBIT']).optional().describe('Filter by transaction type'),
      bookingDateFrom: z.string().optional().describe('Filter: booking date from (YYYY-MM-DD)'),
      bookingDateTo: z.string().optional().describe('Filter: booking date to (YYYY-MM-DD)'),
      minAmount: z.string().optional().describe('Filter: minimum amount'),
      maxAmount: z.string().optional().describe('Filter: maximum amount'),
      pageId: z.string().optional().describe('Page ID for pagination'),
      perPage: z.number().optional().describe('Number of results per page'),
    },
    async (params) => {
      try {
        const response = await accountsService.getTransactionsDone({
          accountNumber: params.accountNumber,
          type: params.type,
          bookingDateFrom: params.bookingDateFrom,
          bookingDateTo: params.bookingDateTo,
          minAmount: params.minAmount,
          maxAmount: params.maxAmount,
          pageId: params.pageId,
          perPage: params.perPage,
        });

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                success: true,
                transactions: response.transactions,
                pageInfo: response.pageInfo,
                count: response.transactions?.length || 0,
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

  // Get pending transactions
  server.tool(
    'pekao-get-transactions-pending',
    'Get list of pending transactions for an account.',
    {
      accountNumber: z.string().describe('Account number in IBAN format'),
      type: z.enum(['CREDIT', 'DEBIT']).optional().describe('Filter by transaction type'),
      transactionDateFrom: z.string().optional().describe('Filter: transaction date from (YYYY-MM-DD)'),
      transactionDateTo: z.string().optional().describe('Filter: transaction date to (YYYY-MM-DD)'),
      minAmount: z.string().optional().describe('Filter: minimum amount'),
      maxAmount: z.string().optional().describe('Filter: maximum amount'),
      pageId: z.string().optional().describe('Page ID for pagination'),
      perPage: z.number().optional().describe('Number of results per page'),
    },
    async (params) => {
      try {
        const response = await accountsService.getTransactionsPending({
          accountNumber: params.accountNumber,
          type: params.type,
          transactionDateFrom: params.transactionDateFrom,
          transactionDateTo: params.transactionDateTo,
          minAmount: params.minAmount,
          maxAmount: params.maxAmount,
          pageId: params.pageId,
          perPage: params.perPage,
        });

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                success: true,
                transactions: response.transactions,
                pageInfo: response.pageInfo,
                count: response.transactions?.length || 0,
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

  // Get rejected transactions
  server.tool(
    'pekao-get-transactions-rejected',
    'Get list of rejected transactions for an account.',
    {
      accountNumber: z.string().describe('Account number in IBAN format'),
      type: z.enum(['CREDIT', 'DEBIT']).optional().describe('Filter by transaction type'),
      transactionDateFrom: z.string().optional().describe('Filter: transaction date from (YYYY-MM-DD)'),
      transactionDateTo: z.string().optional().describe('Filter: transaction date to (YYYY-MM-DD)'),
      minAmount: z.string().optional().describe('Filter: minimum amount'),
      maxAmount: z.string().optional().describe('Filter: maximum amount'),
      pageId: z.string().optional().describe('Page ID for pagination'),
      perPage: z.number().optional().describe('Number of results per page'),
    },
    async (params) => {
      try {
        const response = await accountsService.getTransactionsRejected({
          accountNumber: params.accountNumber,
          type: params.type,
          transactionDateFrom: params.transactionDateFrom,
          transactionDateTo: params.transactionDateTo,
          minAmount: params.minAmount,
          maxAmount: params.maxAmount,
          pageId: params.pageId,
          perPage: params.perPage,
        });

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                success: true,
                transactions: response.transactions,
                pageInfo: response.pageInfo,
                count: response.transactions?.length || 0,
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

  // Get cancelled transactions
  server.tool(
    'pekao-get-transactions-cancelled',
    'Get list of cancelled transactions for an account.',
    {
      accountNumber: z.string().describe('Account number in IBAN format'),
      type: z.enum(['CREDIT', 'DEBIT']).optional().describe('Filter by transaction type'),
      transactionDateFrom: z.string().optional().describe('Filter: transaction date from (YYYY-MM-DD)'),
      transactionDateTo: z.string().optional().describe('Filter: transaction date to (YYYY-MM-DD)'),
      bookingDateFrom: z.string().optional().describe('Filter: booking date from (YYYY-MM-DD)'),
      bookingDateTo: z.string().optional().describe('Filter: booking date to (YYYY-MM-DD)'),
      minAmount: z.string().optional().describe('Filter: minimum amount'),
      maxAmount: z.string().optional().describe('Filter: maximum amount'),
      pageId: z.string().optional().describe('Page ID for pagination'),
      perPage: z.number().optional().describe('Number of results per page'),
    },
    async (params) => {
      try {
        const response = await accountsService.getTransactionsCancelled({
          accountNumber: params.accountNumber,
          type: params.type,
          transactionDateFrom: params.transactionDateFrom,
          transactionDateTo: params.transactionDateTo,
          bookingDateFrom: params.bookingDateFrom,
          bookingDateTo: params.bookingDateTo,
          minAmount: params.minAmount,
          maxAmount: params.maxAmount,
          pageId: params.pageId,
          perPage: params.perPage,
        });

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                success: true,
                transactions: response.transactions,
                pageInfo: response.pageInfo,
                count: response.transactions?.length || 0,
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

  // Get scheduled transactions
  server.tool(
    'pekao-get-transactions-scheduled',
    'Get list of scheduled transactions for an account.',
    {
      accountNumber: z.string().describe('Account number in IBAN format'),
      type: z.enum(['CREDIT', 'DEBIT']).optional().describe('Filter by transaction type'),
      transactionDateFrom: z.string().optional().describe('Filter: transaction date from (YYYY-MM-DD)'),
      transactionDateTo: z.string().optional().describe('Filter: transaction date to (YYYY-MM-DD)'),
      minAmount: z.string().optional().describe('Filter: minimum amount'),
      maxAmount: z.string().optional().describe('Filter: maximum amount'),
      pageId: z.string().optional().describe('Page ID for pagination'),
      perPage: z.number().optional().describe('Number of results per page'),
    },
    async (params) => {
      try {
        const response = await accountsService.getTransactionsScheduled({
          accountNumber: params.accountNumber,
          type: params.type,
          transactionDateFrom: params.transactionDateFrom,
          transactionDateTo: params.transactionDateTo,
          minAmount: params.minAmount,
          maxAmount: params.maxAmount,
          pageId: params.pageId,
          perPage: params.perPage,
        });

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                success: true,
                transactions: response.transactions,
                pageInfo: response.pageInfo,
                count: response.transactions?.length || 0,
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

  // Get holds
  server.tool(
    'pekao-get-holds',
    'Get list of held operations for an account.',
    {
      accountNumber: z.string().describe('Account number in IBAN format'),
      transactionDateFrom: z.string().optional().describe('Filter: transaction date from (YYYY-MM-DD)'),
      transactionDateTo: z.string().optional().describe('Filter: transaction date to (YYYY-MM-DD)'),
      minAmount: z.string().optional().describe('Filter: minimum amount'),
      maxAmount: z.string().optional().describe('Filter: maximum amount'),
      pageId: z.string().optional().describe('Page ID for pagination'),
      perPage: z.number().optional().describe('Number of results per page'),
    },
    async (params) => {
      try {
        const response = await accountsService.getHolds({
          accountNumber: params.accountNumber,
          transactionDateFrom: params.transactionDateFrom,
          transactionDateTo: params.transactionDateTo,
          minAmount: params.minAmount,
          maxAmount: params.maxAmount,
          pageId: params.pageId,
          perPage: params.perPage,
        });

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                success: true,
                holds: response.holds,
                pageInfo: response.pageInfo,
                count: response.holds?.length || 0,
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

  // Get transaction detail
  server.tool(
    'pekao-get-transaction-detail',
    'Get detailed information about a single transaction.',
    {
      accountNumber: z.string().describe('Account number in IBAN format'),
      itemId: z.string().describe('Transaction ID'),
      bookingDate: z.string().optional().describe('Booking date (YYYY-MM-DD)'),
    },
    async (params) => {
      try {
        const response = await accountsService.getTransactionDetail({
          accountNumber: params.accountNumber,
          itemId: params.itemId,
          bookingDate: params.bookingDate,
        });

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                success: true,
                transaction: response,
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

  // Delete consent
  server.tool(
    'pekao-delete-consent',
    'Remove consent for account access.',
    {
      consentId: z.string().describe('Consent ID to delete'),
    },
    async (params) => {
      try {
        await accountsService.deleteConsent(params.consentId);

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                success: true,
                message: 'Consent deleted successfully.',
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
