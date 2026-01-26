/**
 * Payment Initiation Service (PIS) types
 * Types for payment initiation and management
 */

import type {
  RequestHeader,
  RequestHeaderCallback,
  ResponseHeader,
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
  PaymentStatus,
  RecurringPaymentStatus,
  BundleStatus,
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
} from './common.js';

// Domestic payment request
export interface PaymentDomesticRequest {
  requestHeader: RequestHeaderCallback;
  recipient: RecipientPIS;
  sender?: SenderPISDomestic;
  transferData: TransferData;
  tppTransactionId: string;
  deliveryMode: DeliveryModeDomestic;
  system: SystemDomestic;
  hold?: boolean;
  executionMode?: ExecutionMode;
}

// Domestic payment bundled (inside bundle)
export interface PaymentDomesticRequestBundled {
  recipient: RecipientPIS;
  sender?: SenderPISDomestic;
  transferData: TransferData;
  tppTransactionId: string;
  deliveryMode: DeliveryModeDomestic;
  system: SystemDomestic;
  hold?: boolean;
  executionMode?: ExecutionMode;
}

// EEA payment request
export interface PaymentEEARequest {
  requestHeader: RequestHeaderCallback;
  recipient: RecipientPISForeign;
  sender?: SenderPISForeign;
  transferData: TransferDataCurrencyRequired;
  tppTransactionId: string;
  deliveryMode: DeliveryModeEEA;
  system: SystemEEA;
  hold?: boolean;
  executionMode?: ExecutionMode;
}

// EEA payment bundled
export interface PaymentEEARequestBundled {
  recipient: RecipientPISForeign;
  sender?: SenderPISForeign;
  transferData: TransferDataCurrencyRequired;
  tppTransactionId: string;
  deliveryMode: DeliveryModeEEA;
  system: SystemEEA;
  hold?: boolean;
  executionMode?: ExecutionMode;
}

// Non-EEA payment request
export interface PaymentNonEEARequest {
  requestHeader: RequestHeaderCallback;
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
}

// Non-EEA payment bundled
export interface PaymentNonEEARequestBundled {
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
}

// Tax payment request
export interface PaymentTaxRequest {
  requestHeader: RequestHeaderCallback;
  recipient: RecipientPISTax;
  sender?: SenderPISDomestic;
  transferData: TransferDataCurrencyRequiredTax;
  usInfo: TransactionInfoTax;
  tppTransactionId: string;
  deliveryMode: DeliveryModeTax;
  system: SystemTax;
  hold?: boolean;
  executionMode?: ExecutionMode;
}

// Tax payment bundled
export interface PaymentTaxRequestBundled {
  recipient: RecipientPISTax;
  sender?: SenderPISDomestic;
  transferData: TransferDataCurrencyRequiredTax;
  usInfo: TransactionInfoTax;
  tppTransactionId: string;
  deliveryMode: DeliveryModeTax;
  system: SystemTax;
  hold?: boolean;
  executionMode?: ExecutionMode;
}

// Recurring domestic payment
export interface RecurringDomesticPayment {
  recipient: RecipientPIS;
  sender?: SenderPISDomestic;
  transferData: TransferData;
  deliveryMode: DeliveryModeDomestic;
  system: SystemDomestic;
  hold?: boolean;
}

// Recurring EEA payment
export interface RecurringEEAPayment {
  recipient: RecipientPISForeign;
  sender?: SenderPISForeign;
  transferData: TransferDataCurrencyRequired;
  deliveryMode: DeliveryModeEEA;
  system: SystemEEA;
  hold?: boolean;
}

// Recurring Non-EEA payment
export interface RecurringNonEEAPayment {
  recipient: RecipientPISForeign;
  recipientBank: Bank;
  sender?: SenderPISForeign;
  transferData: TransferDataCurrencyRequired;
  transferCharges: TransferCharges;
  deliveryMode: DeliveryModeNonEEA;
  system: SystemNonEEA;
  hold?: boolean;
}

// Recurring tax payment
export interface RecurringTaxPayment {
  recipient: RecipientPISTax;
  sender?: SenderPISDomestic;
  transferData: TransferDataCurrencyRequiredTax;
  usInfo: TransactionInfoTax;
  deliveryMode: DeliveryModeTax;
  system: SystemTax;
  hold?: boolean;
}

// Recurring payment request
export interface RecurringPaymentRequest {
  requestHeader: RequestHeader;
  tppRecurringPaymentId: string;
  recurrence: RecurringTransferParameters;
  typeOfPayment: 'domestic';
  domesticPayment?: RecurringDomesticPayment;
}

// Recurring payment response
export interface RecurringPaymentResponse {
  responseHeader: ResponseHeader;
  recurringPaymentId?: string;
  recurrence?: RecurringTransferParameters;
  recurringPaymentStatus?: RecurringPaymentStatus;
  recurringPaymentDetailedStatus?: string;
}

// Bundle request
export interface PaymentsBundleRequest {
  requestHeader: RequestHeaderCallback;
  tppBundleId: string;
  transfersTotalAmount: string;
  typeOfTransfers: 'domestic' | 'EEA' | 'nonEEA' | 'tax';
  domesticTransfers?: PaymentDomesticRequestBundled[];
  EEATransfers?: PaymentEEARequestBundled[];
  nonEEATransfers?: PaymentNonEEARequestBundled[];
  taxTransfers?: PaymentTaxRequestBundled[];
}

// Get payment request
export interface PaymentRequest {
  requestHeader: RequestHeader;
  paymentId?: string;
  tppTransactionId?: string;
}

// Get recurring payment status request
export interface RecurringPaymentStatusRequest {
  requestHeader: RequestHeader;
  recurringPaymentId?: string;
  tppRecurringPaymentId?: string;
}

// Get bundle request
export interface BundleRequest {
  requestHeader: RequestHeader;
  bundleId?: string;
  tppBundleId?: string;
  transactionsIncluded?: boolean;
}

// Cancel payments request
export interface CancelPaymentsRequest {
  requestHeader: RequestHeader;
  paymentId?: string;
  bundleId?: string;
}

// Cancel recurring payment request
export interface CancelRecurringPaymentRequest {
  requestHeader: RequestHeader;
  recurringPaymentId: string;
}

// Payment info
export interface PaymentInfo {
  paymentId: string;
  tppTransactionId: string;
  generalStatus: PaymentStatus;
  detailedStatus: string;
  executionMode: ExecutionMode;
}

// Add payment response
export interface AddPaymentResponse {
  responseHeader: ResponseHeader;
  paymentId: string;
  generalStatus: PaymentStatus;
  detailedStatus: string;
}

// Get payment response
export interface GetPaymentResponse extends PaymentInfo {
  responseHeader: ResponseHeader;
}

// Recurring payment status response
export interface RecurringPaymentStatusResponse {
  responseHeader: ResponseHeader;
  recurringPaymentId: string;
  tppRecurringPaymentId: string;
  recurringPaymentStatus?: RecurringPaymentStatus;
  recurringPaymentDetailedStatus?: string;
}

// Cancel payments response
export interface CancelPaymentsResponse {
  responseHeader: ResponseHeader;
  payments?: PaymentInfo[];
}

// Cancel recurring payment response
export interface CancelRecurringPaymentResponse {
  responseHeader: ResponseHeader;
  recurringPaymentId: string;
  tppRecurringPaymentId: string;
  recurringPaymentStatus?: RecurringPaymentStatus;
  recurringPaymentDetailedStatus?: string;
}

// Bundle response
export interface BundleResponse {
  responseHeader: ResponseHeader;
  bundleId: string;
  tppBundleId: string;
  bundleStatus?: BundleStatus;
  bundleDetailedStatus?: string;
  payments?: PaymentInfo[];
}

// Payments bundle response
export interface PaymentsBundleResponse {
  bundleId?: string;
  bundleStatus?: BundleStatus;
  bundleDetailedStatus?: string;
  payments?: PaymentInfo[];
}
