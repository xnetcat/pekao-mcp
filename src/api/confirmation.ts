/**
 * Confirmation of Funds (CAF) service client
 * Check availability of funds for Pekao Polish API
 */

import type { PekaoClient } from './client.js';
import type {
  ConfirmationOfFundsRequest,
  ConfirmationOfFundsResponse,
} from '../types/index.js';
import { generateRequestId, generateSendDate } from '../utils/uuid.js';

/**
 * Confirmation of Funds Service
 */
export class ConfirmationService {
  constructor(private client: PekaoClient) {}

  /**
   * Check if funds are available on the account
   */
  async checkFunds(params: {
    accountNumber: string;
    amount: string;
    currency: string;
  }): Promise<ConfirmationOfFundsResponse> {
    const request: ConfirmationOfFundsRequest = {
      requestHeader: {
        requestId: generateRequestId(),
        sendDate: generateSendDate(),
      },
      accountNumber: params.accountNumber,
      amount: params.amount,
      currency: params.currency,
    };

    return this.client.request<ConfirmationOfFundsResponse>(
      '/confirmation/v2_1_1.1/getConfirmationOfFunds',
      { body: request }
    );
  }
}

/**
 * Create confirmation service instance
 */
export function createConfirmationService(client: PekaoClient): ConfirmationService {
  return new ConfirmationService(client);
}
