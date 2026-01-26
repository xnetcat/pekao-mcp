/**
 * Payment Initiation Service (PIS) client
 * Payment initiation and management for Pekao Polish API
 */

import type { PekaoClient } from './client.js';
import type {
  PaymentDomesticRequest,
  PaymentEEARequest,
  PaymentNonEEARequest,
  PaymentTaxRequest,
  RecurringPaymentRequest,
  PaymentsBundleRequest,
  PaymentRequest,
  RecurringPaymentStatusRequest,
  BundleRequest,
  CancelPaymentsRequest,
  CancelRecurringPaymentRequest,
  AddPaymentResponse,
  GetPaymentResponse,
  RecurringPaymentResponse,
  RecurringPaymentStatusResponse,
  BundleResponse,
  PaymentsBundleResponse,
  CancelPaymentsResponse,
  CancelRecurringPaymentResponse,
  RecipientPIS,
  RecipientPISForeign,
  RecipientPISTax,
  SenderPISDomestic,
  SenderPISForeign,
  TransferData,
  TransferDataCurrencyRequired,
  TransferDataCurrencyRequiredTax,
  TransactionInfoTax,
  Bank,
  RecurringTransferParameters,
  RecurringDomesticPayment,
  PaymentDomesticRequestBundled,
  PaymentEEARequestBundled,
  PaymentNonEEARequestBundled,
  PaymentTaxRequestBundled,
  DeliveryModeDomestic,
  DeliveryModeEEA,
  DeliveryModeNonEEA,
  DeliveryModeTax,
  SystemDomestic,
  SystemEEA,
  SystemNonEEA,
  SystemTax,
  ExecutionMode,
  TransferCharges,
} from '../types/index.js';

/**
 * Payment Initiation Service
 */
export class PaymentsService {
  constructor(private client: PekaoClient) {}

  /**
   * Initiate domestic transfer
   */
  async initiateDomestic(params: {
    recipient: RecipientPIS;
    sender?: SenderPISDomestic;
    transferData: TransferData;
    tppTransactionId: string;
    deliveryMode: DeliveryModeDomestic;
    system: SystemDomestic;
    hold?: boolean;
    executionMode?: ExecutionMode;
  }): Promise<AddPaymentResponse> {
    const requestHeader = this.client.createRequestHeader();

    const request: PaymentDomesticRequest = {
      requestHeader,
      recipient: params.recipient,
      sender: params.sender,
      transferData: params.transferData,
      tppTransactionId: params.tppTransactionId,
      deliveryMode: params.deliveryMode,
      system: params.system,
      hold: params.hold,
      executionMode: params.executionMode,
    };

    return this.client.authenticatedRequest<AddPaymentResponse>(
      '/payments/v2_1_1.1/domestic',
      { body: request }
    );
  }

  /**
   * Initiate SEPA (EEA) transfer
   */
  async initiateEEA(params: {
    recipient: RecipientPISForeign;
    sender?: SenderPISForeign;
    transferData: TransferDataCurrencyRequired;
    tppTransactionId: string;
    deliveryMode: DeliveryModeEEA;
    system: SystemEEA;
    hold?: boolean;
    executionMode?: ExecutionMode;
  }): Promise<AddPaymentResponse> {
    const requestHeader = this.client.createRequestHeader();

    const request: PaymentEEARequest = {
      requestHeader,
      recipient: params.recipient,
      sender: params.sender,
      transferData: params.transferData,
      tppTransactionId: params.tppTransactionId,
      deliveryMode: params.deliveryMode,
      system: params.system,
      hold: params.hold,
      executionMode: params.executionMode,
    };

    return this.client.authenticatedRequest<AddPaymentResponse>(
      '/payments/v2_1_1.1/EEA',
      { body: request }
    );
  }

  /**
   * Initiate non-SEPA (non-EEA) transfer
   */
  async initiateNonEEA(params: {
    recipient: RecipientPISForeign;
    recipientBank: Bank;
    sender?: SenderPISForeign;
    transferData: TransferDataCurrencyRequired;
    transferCharges: TransferCharges;
    tppTransactionId: string;
    deliveryMode: DeliveryModeNonEEA;
    system: SystemNonEEA;
    hold?: boolean;
    executionMode?: ExecutionMode;
  }): Promise<AddPaymentResponse> {
    const requestHeader = this.client.createRequestHeader();

    const request: PaymentNonEEARequest = {
      requestHeader,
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
    };

    return this.client.authenticatedRequest<AddPaymentResponse>(
      '/payments/v2_1_1.1/nonEEA',
      { body: request }
    );
  }

  /**
   * Initiate tax transfer
   */
  async initiateTax(params: {
    recipient: RecipientPISTax;
    sender?: SenderPISDomestic;
    transferData: TransferDataCurrencyRequiredTax;
    usInfo: TransactionInfoTax;
    tppTransactionId: string;
    deliveryMode: DeliveryModeTax;
    system: SystemTax;
    hold?: boolean;
    executionMode?: ExecutionMode;
  }): Promise<AddPaymentResponse> {
    const requestHeader = this.client.createRequestHeader();

    const request: PaymentTaxRequest = {
      requestHeader,
      recipient: params.recipient,
      sender: params.sender,
      transferData: params.transferData,
      usInfo: params.usInfo,
      tppTransactionId: params.tppTransactionId,
      deliveryMode: params.deliveryMode,
      system: params.system,
      hold: params.hold,
      executionMode: params.executionMode,
    };

    return this.client.authenticatedRequest<AddPaymentResponse>(
      '/payments/v2_1_1.1/tax',
      { body: request }
    );
  }

  /**
   * Define recurring payment
   */
  async initiateRecurring(params: {
    tppRecurringPaymentId: string;
    recurrence: RecurringTransferParameters;
    typeOfPayment: 'domestic';
    domesticPayment?: RecurringDomesticPayment;
  }): Promise<RecurringPaymentResponse> {
    const requestHeader = this.client.createRequestHeader();

    const request: RecurringPaymentRequest = {
      requestHeader,
      tppRecurringPaymentId: params.tppRecurringPaymentId,
      recurrence: params.recurrence,
      typeOfPayment: params.typeOfPayment,
      domesticPayment: params.domesticPayment,
    };

    return this.client.authenticatedRequest<RecurringPaymentResponse>(
      '/payments/v2_1_1.1/recurring',
      { body: request }
    );
  }

  /**
   * Initiate bundle of transfers
   */
  async initiateBundle(params: {
    tppBundleId: string;
    transfersTotalAmount: string;
    typeOfTransfers: 'domestic' | 'EEA' | 'nonEEA' | 'tax';
    domesticTransfers?: PaymentDomesticRequestBundled[];
    EEATransfers?: PaymentEEARequestBundled[];
    nonEEATransfers?: PaymentNonEEARequestBundled[];
    taxTransfers?: PaymentTaxRequestBundled[];
  }): Promise<PaymentsBundleResponse> {
    const requestHeader = this.client.createRequestHeader();

    const request: PaymentsBundleRequest = {
      requestHeader,
      tppBundleId: params.tppBundleId,
      transfersTotalAmount: params.transfersTotalAmount,
      typeOfTransfers: params.typeOfTransfers,
      domesticTransfers: params.domesticTransfers,
      EEATransfers: params.EEATransfers,
      nonEEATransfers: params.nonEEATransfers,
      taxTransfers: params.taxTransfers,
    };

    return this.client.authenticatedRequest<PaymentsBundleResponse>(
      '/payments/v2_1_1.1/bundle',
      { body: request }
    );
  }

  /**
   * Get payment status
   */
  async getPayment(params: {
    paymentId?: string;
    tppTransactionId?: string;
  }): Promise<GetPaymentResponse> {
    const requestHeader = this.client.createRequestHeader();

    const request: PaymentRequest = {
      requestHeader,
      paymentId: params.paymentId,
      tppTransactionId: params.tppTransactionId,
    };

    return this.client.authenticatedRequest<GetPaymentResponse>(
      '/payments/v2_1_1.1/getPayment',
      { body: request }
    );
  }

  /**
   * Get recurring payment status
   */
  async getRecurringPayment(params: {
    recurringPaymentId?: string;
    tppRecurringPaymentId?: string;
  }): Promise<RecurringPaymentStatusResponse> {
    const requestHeader = this.client.createRequestHeader();

    const request: RecurringPaymentStatusRequest = {
      requestHeader,
      recurringPaymentId: params.recurringPaymentId,
      tppRecurringPaymentId: params.tppRecurringPaymentId,
    };

    return this.client.authenticatedRequest<RecurringPaymentStatusResponse>(
      '/payments/v2_1_1.1/getRecurringPayment',
      { body: request }
    );
  }

  /**
   * Get bundle status
   */
  async getBundle(params: {
    bundleId?: string;
    tppBundleId?: string;
    transactionsIncluded?: boolean;
  }): Promise<BundleResponse> {
    const requestHeader = this.client.createRequestHeader();

    const request: BundleRequest = {
      requestHeader,
      bundleId: params.bundleId,
      tppBundleId: params.tppBundleId,
      transactionsIncluded: params.transactionsIncluded,
    };

    return this.client.authenticatedRequest<BundleResponse>(
      '/payments/v2_1_1.1/getBundle',
      { body: request }
    );
  }

  /**
   * Cancel payment
   */
  async cancelPayment(params: {
    paymentId?: string;
    bundleId?: string;
  }): Promise<CancelPaymentsResponse | void> {
    const requestHeader = this.client.createRequestHeader();

    const request: CancelPaymentsRequest = {
      requestHeader,
      paymentId: params.paymentId,
      bundleId: params.bundleId,
    };

    return this.client.authenticatedRequest<CancelPaymentsResponse | void>(
      '/payments/v2_1_1.1/cancelPayments',
      { body: request }
    );
  }

  /**
   * Cancel recurring payment
   */
  async cancelRecurringPayment(
    recurringPaymentId: string
  ): Promise<CancelRecurringPaymentResponse> {
    const requestHeader = this.client.createRequestHeader();

    const request: CancelRecurringPaymentRequest = {
      requestHeader,
      recurringPaymentId,
    };

    return this.client.authenticatedRequest<CancelRecurringPaymentResponse>(
      '/payments/v2_1_1.1/cancelRecurringPayment',
      { body: request }
    );
  }
}

/**
 * Create payments service instance
 */
export function createPaymentsService(client: PekaoClient): PaymentsService {
  return new PaymentsService(client);
}
