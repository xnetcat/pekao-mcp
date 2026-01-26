/**
 * Payment Initiation MCP tools
 * PIS tools for Pekao Polish API
 */

import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { PaymentsService } from '../api/payments.js';

// Common schemas for payment tools
const nameAddressSchema = z.object({
  value: z.array(z.string().max(35)).min(1).max(4),
});

const recipientSchema = z.object({
  accountNumber: z.string().max(34),
  nameAddress: nameAddressSchema,
});

const senderSchema = z.object({
  accountNumber: z.string().max(34).optional(),
  nameAddress: nameAddressSchema.optional(),
});

const transferDataSchema = z.object({
  description: z.string().max(140),
  amount: z.string().regex(/^(0|([1-9][0-9]{0,}))\.\d{2}$/),
  currency: z.string().max(3).optional(),
  executionDate: z.string().optional(),
});

const transferDataCurrencyRequiredSchema = z.object({
  description: z.string().max(140),
  amount: z.string().regex(/^(0|([1-9][0-9]{0,}))\.\d{2}$/),
  currency: z.string().max(3),
  executionDate: z.string().optional(),
});

const bankSchema = z.object({
  bicOrSwift: z.string().max(11),
  name: z.string().max(70),
  code: z.string().max(10),
  countryCode: z.string().max(3),
  address: z.array(z.string().max(35)).max(4).optional(),
});

const payorSchema = z.object({
  payorId: z.string().max(20),
  payorIdType: z.enum(['N', 'P', 'R', '1', '2', '3']),
});

const taxInfoSchema = z.object({
  payerInfo: payorSchema,
  formCode: z.string().max(7),
  periodId: z.string().max(7).optional(),
  periodType: z.string().max(7).optional(),
  year: z.number().max(9999).optional(),
  obligationId: z.string().max(40).optional(),
});

/**
 * Register payment initiation tools
 */
export function registerPaymentTools(server: McpServer, paymentsService: PaymentsService): void {
  // Initiate domestic transfer
  server.tool(
    'pekao-initiate-domestic',
    'Initiate a domestic bank transfer within Poland.',
    {
      recipient: recipientSchema.describe('Recipient information'),
      sender: senderSchema.optional().describe('Sender information'),
      transferData: transferDataSchema.describe('Transfer details'),
      tppTransactionId: z.string().max(64).describe('Unique transaction ID from TPP'),
      deliveryMode: z.enum(['ExpressD0', 'StandardD1']).describe('Urgency mode'),
      system: z.enum(['Elixir', 'ExpressElixir', 'Internal', 'Sorbnet']).describe('Settlement system'),
      hold: z.boolean().optional().describe('Whether to hold the payment'),
      executionMode: z.enum(['Immediate', 'FutureDated']).optional().describe('Execution mode'),
    },
    async (params) => {
      try {
        const response = await paymentsService.initiateDomestic({
          recipient: params.recipient,
          sender: params.sender,
          transferData: params.transferData,
          tppTransactionId: params.tppTransactionId,
          deliveryMode: params.deliveryMode,
          system: params.system,
          hold: params.hold,
          executionMode: params.executionMode,
        });

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                success: true,
                paymentId: response.paymentId,
                status: response.generalStatus,
                detailedStatus: response.detailedStatus,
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

  // Initiate SEPA (EEA) transfer
  server.tool(
    'pekao-initiate-eea',
    'Initiate a SEPA foreign transfer within EEA.',
    {
      recipient: recipientSchema.describe('Recipient information'),
      sender: senderSchema.optional().describe('Sender information'),
      transferData: transferDataCurrencyRequiredSchema.describe('Transfer details'),
      tppTransactionId: z.string().max(64).describe('Unique transaction ID from TPP'),
      deliveryMode: z.enum(['StandardD1', 'ExpressD0']).describe('Urgency mode'),
      system: z.enum(['SEPA', 'Target']).describe('Settlement system'),
      hold: z.boolean().optional().describe('Whether to hold the payment'),
      executionMode: z.enum(['Immediate', 'FutureDated']).optional().describe('Execution mode'),
    },
    async (params) => {
      try {
        const response = await paymentsService.initiateEEA({
          recipient: params.recipient,
          sender: params.sender,
          transferData: params.transferData,
          tppTransactionId: params.tppTransactionId,
          deliveryMode: params.deliveryMode,
          system: params.system,
          hold: params.hold,
          executionMode: params.executionMode,
        });

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                success: true,
                paymentId: response.paymentId,
                status: response.generalStatus,
                detailedStatus: response.detailedStatus,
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

  // Initiate non-SEPA (non-EEA) transfer
  server.tool(
    'pekao-initiate-non-eea',
    'Initiate a non-SEPA foreign transfer outside EEA.',
    {
      recipient: recipientSchema.describe('Recipient information'),
      recipientBank: bankSchema.describe('Recipient bank information'),
      sender: senderSchema.optional().describe('Sender information'),
      transferData: transferDataCurrencyRequiredSchema.describe('Transfer details'),
      transferCharges: z.enum(['BEN', 'SHA', 'OUR']).describe('Cost clause'),
      tppTransactionId: z.string().max(64).describe('Unique transaction ID from TPP'),
      deliveryMode: z.enum(['ExpressD0', 'UrgentD1', 'StandardD2']).describe('Urgency mode'),
      system: z.literal('Swift').describe('Settlement system'),
      hold: z.boolean().optional().describe('Whether to hold the payment'),
      executionMode: z.enum(['Immediate', 'FutureDated']).optional().describe('Execution mode'),
    },
    async (params) => {
      try {
        const response = await paymentsService.initiateNonEEA({
          recipient: params.recipient,
          recipientBank: params.recipientBank,
          sender: params.sender,
          transferData: params.transferData,
          transferCharges: params.transferCharges,
          tppTransactionId: params.tppTransactionId,
          deliveryMode: params.deliveryMode,
          system: params.system,
          hold: params.hold,
          executionMode: params.executionMode,
        });

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                success: true,
                paymentId: response.paymentId,
                status: response.generalStatus,
                detailedStatus: response.detailedStatus,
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

  // Initiate tax transfer
  server.tool(
    'pekao-initiate-tax',
    'Initiate a tax transfer to Polish tax authority.',
    {
      recipient: recipientSchema.describe('Tax authority recipient'),
      sender: senderSchema.optional().describe('Sender information'),
      transferData: z.object({
        amount: z.string().regex(/^(0|([1-9][0-9]{0,}))\.\d{2}$/),
        currency: z.literal('PLN'),
        executionDate: z.string().optional(),
      }).describe('Transfer details'),
      usInfo: taxInfoSchema.describe('Tax payment information'),
      tppTransactionId: z.string().max(64).describe('Unique transaction ID from TPP'),
      deliveryMode: z.literal('StandardD1').describe('Urgency mode'),
      system: z.literal('Elixir').describe('Settlement system'),
      hold: z.boolean().optional().describe('Whether to hold the payment'),
      executionMode: z.enum(['Immediate', 'FutureDated']).optional().describe('Execution mode'),
    },
    async (params) => {
      try {
        const response = await paymentsService.initiateTax({
          recipient: params.recipient,
          sender: params.sender,
          transferData: params.transferData,
          usInfo: params.usInfo,
          tppTransactionId: params.tppTransactionId,
          deliveryMode: params.deliveryMode,
          system: params.system,
          hold: params.hold,
          executionMode: params.executionMode,
        });

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                success: true,
                paymentId: response.paymentId,
                status: response.generalStatus,
                detailedStatus: response.detailedStatus,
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

  // Get payment status
  server.tool(
    'pekao-get-payment',
    'Get the status of a payment.',
    {
      paymentId: z.string().max(64).optional().describe('Payment ID from ASPSP'),
      tppTransactionId: z.string().max(64).optional().describe('Transaction ID from TPP'),
    },
    async (params) => {
      try {
        const response = await paymentsService.getPayment({
          paymentId: params.paymentId,
          tppTransactionId: params.tppTransactionId,
        });

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                success: true,
                payment: response,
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

  // Cancel payment
  server.tool(
    'pekao-cancel-payment',
    'Cancel a future-dated payment.',
    {
      paymentId: z.string().max(64).optional().describe('Payment ID to cancel'),
      bundleId: z.string().optional().describe('Bundle ID to cancel'),
    },
    async (params) => {
      try {
        const response = await paymentsService.cancelPayment({
          paymentId: params.paymentId,
          bundleId: params.bundleId,
        });

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                success: true,
                result: response || { message: 'Payment cancelled successfully' },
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

  // Get recurring payment status
  server.tool(
    'pekao-get-recurring-payment',
    'Get the status of a recurring payment.',
    {
      recurringPaymentId: z.string().max(64).optional().describe('Recurring payment ID from ASPSP'),
      tppRecurringPaymentId: z.string().max(64).optional().describe('Recurring payment ID from TPP'),
    },
    async (params) => {
      try {
        const response = await paymentsService.getRecurringPayment({
          recurringPaymentId: params.recurringPaymentId,
          tppRecurringPaymentId: params.tppRecurringPaymentId,
        });

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                success: true,
                recurringPayment: response,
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

  // Cancel recurring payment
  server.tool(
    'pekao-cancel-recurring-payment',
    'Cancel a recurring payment.',
    {
      recurringPaymentId: z.string().max(64).describe('Recurring payment ID to cancel'),
    },
    async (params) => {
      try {
        const response = await paymentsService.cancelRecurringPayment(params.recurringPaymentId);

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                success: true,
                result: response,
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

  // Get bundle status
  server.tool(
    'pekao-get-bundle',
    'Get the status of a payment bundle.',
    {
      bundleId: z.string().max(64).optional().describe('Bundle ID from ASPSP'),
      tppBundleId: z.string().max(64).optional().describe('Bundle ID from TPP'),
      transactionsIncluded: z.boolean().optional().describe('Include transaction statuses'),
    },
    async (params) => {
      try {
        const response = await paymentsService.getBundle({
          bundleId: params.bundleId,
          tppBundleId: params.tppBundleId,
          transactionsIncluded: params.transactionsIncluded,
        });

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                success: true,
                bundle: response,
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
