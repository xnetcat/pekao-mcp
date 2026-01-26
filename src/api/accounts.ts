/**
 * Account Information Service (AIS) client
 * Account and transaction queries for Pekao Polish API
 */

import type { PekaoClient } from './client.js';
import type {
  AccountsRequest,
  AccountsResponse,
  AccountInfoRequest,
  AccountResponse,
  TransactionInfoRequest,
  TransactionsDoneInfoResponse,
  TransactionPendingInfoResponse,
  TransactionRejectedInfoResponse,
  TransactionsCancelledInfoResponse,
  TransactionsScheduledInfoResponse,
  HoldRequest,
  HoldInfoResponse,
  TransactionDetailRequest,
  TransactionDetailResponse,
  DeleteConsentRequest,
  TransactionCategory,
} from '../types/index.js';
import { generateRequestId, generateSendDate } from '../utils/uuid.js';

/**
 * Account Information Service
 */
export class AccountsService {
  constructor(private client: PekaoClient) {}

  /**
   * Get all user payment accounts
   */
  async getAccounts(params?: {
    pageId?: string;
    perPage?: number;
  }): Promise<AccountsResponse> {
    const requestHeader = this.client.createRequestHeader();

    const request: AccountsRequest = {
      requestHeader: {
        ...requestHeader,
        isDirectPsu: false,
      },
      pageId: params?.pageId,
      perPage: params?.perPage,
    };

    return this.client.authenticatedRequest<AccountsResponse>(
      '/accounts/v2_1_1.1/getAccounts',
      { body: request }
    );
  }

  /**
   * Get detailed information about a single account
   */
  async getAccount(accountNumber: string): Promise<AccountResponse> {
    const requestHeader = this.client.createRequestHeader();

    const request: AccountInfoRequest = {
      requestHeader: {
        ...requestHeader,
        isDirectPsu: false,
      },
      accountNumber,
    };

    return this.client.authenticatedRequest<AccountResponse>(
      '/accounts/v2_1_1.1/getAccount',
      { body: request }
    );
  }

  /**
   * Get completed (done) transactions
   */
  async getTransactionsDone(params: {
    accountNumber: string;
    type?: TransactionCategory;
    itemIdFrom?: string;
    transactionDateFrom?: string;
    transactionDateTo?: string;
    bookingDateFrom?: string;
    bookingDateTo?: string;
    minAmount?: string;
    maxAmount?: string;
    pageId?: string;
    perPage?: number;
  }): Promise<TransactionsDoneInfoResponse> {
    const requestHeader = this.client.createRequestHeader();

    const request: TransactionInfoRequest = {
      requestHeader: {
        ...requestHeader,
        isDirectPsu: false,
      },
      accountNumber: params.accountNumber,
      type: params.type,
      itemIdFrom: params.itemIdFrom,
      transactionDateFrom: params.transactionDateFrom,
      transactionDateTo: params.transactionDateTo,
      bookingDateFrom: params.bookingDateFrom,
      bookingDateTo: params.bookingDateTo,
      minAmount: params.minAmount,
      maxAmount: params.maxAmount,
      pageId: params.pageId,
      perPage: params.perPage,
    };

    return this.client.authenticatedRequest<TransactionsDoneInfoResponse>(
      '/accounts/v2_1_1.1/getTransactionsDone',
      { body: request }
    );
  }

  /**
   * Get pending transactions
   */
  async getTransactionsPending(params: {
    accountNumber: string;
    type?: TransactionCategory;
    itemIdFrom?: string;
    transactionDateFrom?: string;
    transactionDateTo?: string;
    minAmount?: string;
    maxAmount?: string;
    pageId?: string;
    perPage?: number;
  }): Promise<TransactionPendingInfoResponse> {
    const requestHeader = this.client.createRequestHeader();

    const request: TransactionInfoRequest = {
      requestHeader: {
        ...requestHeader,
        isDirectPsu: false,
      },
      accountNumber: params.accountNumber,
      type: params.type,
      itemIdFrom: params.itemIdFrom,
      transactionDateFrom: params.transactionDateFrom,
      transactionDateTo: params.transactionDateTo,
      minAmount: params.minAmount,
      maxAmount: params.maxAmount,
      pageId: params.pageId,
      perPage: params.perPage,
    };

    return this.client.authenticatedRequest<TransactionPendingInfoResponse>(
      '/accounts/v2_1_1.1/getTransactionsPending',
      { body: request }
    );
  }

  /**
   * Get rejected transactions
   */
  async getTransactionsRejected(params: {
    accountNumber: string;
    type?: TransactionCategory;
    itemIdFrom?: string;
    transactionDateFrom?: string;
    transactionDateTo?: string;
    minAmount?: string;
    maxAmount?: string;
    pageId?: string;
    perPage?: number;
  }): Promise<TransactionRejectedInfoResponse> {
    const requestHeader = this.client.createRequestHeader();

    const request: TransactionInfoRequest = {
      requestHeader: {
        ...requestHeader,
        isDirectPsu: false,
      },
      accountNumber: params.accountNumber,
      type: params.type,
      itemIdFrom: params.itemIdFrom,
      transactionDateFrom: params.transactionDateFrom,
      transactionDateTo: params.transactionDateTo,
      minAmount: params.minAmount,
      maxAmount: params.maxAmount,
      pageId: params.pageId,
      perPage: params.perPage,
    };

    return this.client.authenticatedRequest<TransactionRejectedInfoResponse>(
      '/accounts/v2_1_1.1/getTransactionsRejected',
      { body: request }
    );
  }

  /**
   * Get cancelled transactions
   */
  async getTransactionsCancelled(params: {
    accountNumber: string;
    type?: TransactionCategory;
    itemIdFrom?: string;
    transactionDateFrom?: string;
    transactionDateTo?: string;
    bookingDateFrom?: string;
    bookingDateTo?: string;
    minAmount?: string;
    maxAmount?: string;
    pageId?: string;
    perPage?: number;
  }): Promise<TransactionsCancelledInfoResponse> {
    const requestHeader = this.client.createRequestHeader();

    const request: TransactionInfoRequest = {
      requestHeader: {
        ...requestHeader,
        isDirectPsu: false,
      },
      accountNumber: params.accountNumber,
      type: params.type,
      itemIdFrom: params.itemIdFrom,
      transactionDateFrom: params.transactionDateFrom,
      transactionDateTo: params.transactionDateTo,
      bookingDateFrom: params.bookingDateFrom,
      bookingDateTo: params.bookingDateTo,
      minAmount: params.minAmount,
      maxAmount: params.maxAmount,
      pageId: params.pageId,
      perPage: params.perPage,
    };

    return this.client.authenticatedRequest<TransactionsCancelledInfoResponse>(
      '/accounts/v2_1_1.1/getTransactionsCancelled',
      { body: request }
    );
  }

  /**
   * Get scheduled transactions
   */
  async getTransactionsScheduled(params: {
    accountNumber: string;
    type?: TransactionCategory;
    itemIdFrom?: string;
    transactionDateFrom?: string;
    transactionDateTo?: string;
    minAmount?: string;
    maxAmount?: string;
    pageId?: string;
    perPage?: number;
  }): Promise<TransactionsScheduledInfoResponse> {
    const requestHeader = this.client.createRequestHeader();

    const request: TransactionInfoRequest = {
      requestHeader: {
        ...requestHeader,
        isDirectPsu: false,
      },
      accountNumber: params.accountNumber,
      type: params.type,
      itemIdFrom: params.itemIdFrom,
      transactionDateFrom: params.transactionDateFrom,
      transactionDateTo: params.transactionDateTo,
      minAmount: params.minAmount,
      maxAmount: params.maxAmount,
      pageId: params.pageId,
      perPage: params.perPage,
    };

    return this.client.authenticatedRequest<TransactionsScheduledInfoResponse>(
      '/accounts/v2_1_1.1/getTransactionsScheduled',
      { body: request }
    );
  }

  /**
   * Get held operations
   */
  async getHolds(params: {
    accountNumber: string;
    type?: 'DEBIT';
    itemIdFrom?: string;
    transactionDateFrom?: string;
    transactionDateTo?: string;
    minAmount?: string;
    maxAmount?: string;
    pageId?: string;
    perPage?: number;
  }): Promise<HoldInfoResponse> {
    const requestHeader = this.client.createRequestHeader();

    const request: HoldRequest = {
      requestHeader: {
        ...requestHeader,
        isDirectPsu: false,
      },
      accountNumber: params.accountNumber,
      type: params.type,
      itemIdFrom: params.itemIdFrom,
      transactionDateFrom: params.transactionDateFrom,
      transactionDateTo: params.transactionDateTo,
      minAmount: params.minAmount,
      maxAmount: params.maxAmount,
      pageId: params.pageId,
      perPage: params.perPage,
    };

    return this.client.authenticatedRequest<HoldInfoResponse>(
      '/accounts/v2_1_1.1/getHolds',
      { body: request }
    );
  }

  /**
   * Get detailed information about a single transaction
   */
  async getTransactionDetail(params: {
    accountNumber: string;
    itemId: string;
    bookingDate?: string;
  }): Promise<TransactionDetailResponse> {
    const requestHeader = this.client.createRequestHeader();

    const request: TransactionDetailRequest = {
      requestHeader: {
        ...requestHeader,
        isDirectPsu: false,
      },
      accountNumber: params.accountNumber,
      itemId: params.itemId,
      bookingDate: params.bookingDate,
    };

    return this.client.authenticatedRequest<TransactionDetailResponse>(
      '/accounts/v2_1_1.1/getTransactionDetail',
      { body: request }
    );
  }

  /**
   * Delete consent
   */
  async deleteConsent(consentId: string): Promise<void> {
    const request: DeleteConsentRequest = {
      requestHeader: {
        requestId: generateRequestId(),
        sendDate: generateSendDate(),
      },
      consentId,
    };

    await this.client.request<void>(
      '/accounts/v2_1_1.1/deleteConsent',
      { body: request }
    );
  }
}

/**
 * Create accounts service instance
 */
export function createAccountsService(client: PekaoClient): AccountsService {
  return new AccountsService(client);
}
