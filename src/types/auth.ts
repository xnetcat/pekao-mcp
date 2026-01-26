/**
 * Authorization Service (AS) types
 * OAuth2 authorization flow types for Pekao Polish API
 */

import type {
  RequestHeaderWithoutTokenAS,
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

// Scope usage limit
export type ScopeUsageLimit = 'single' | 'multiple';

// Throttling policy
export type ThrottlingPolicy = 'psd2Regulatory';

// Scope group type
export type ScopeGroupType = 'ais-accounts' | 'ais' | 'pis';

// Authorization mode
export type AuthorizationMode = 'standard' | 'extended' | 'refresh';

// AIS privilege (simple - without history)
export interface PrivilegeAisAspspInSimple {
  scopeUsageLimit?: ScopeUsageLimit;
}

// AIS privilege (with history)
export interface PrivilegeAisAspspIn {
  scopeUsageLimit?: ScopeUsageLimit;
  maxAllowedHistoryLong: number;
}

// AIS privilege output (simple)
export interface PrivilegeAisAspspOutSimple {
  scopeUsageLimit?: ScopeUsageLimit;
}

// AIS privilege output (with history)
export interface PrivilegeAisAspspOut {
  scopeUsageLimit?: ScopeUsageLimit;
  maxAllowedHistoryLong: number;
}

// Payment privilege
export interface PrivilegePayment {
  scopeUsageLimit?: ScopeUsageLimit;
  paymentId?: string;
  tppTransactionId?: string;
}

// Bundle privilege
export interface PrivilegeBundle {
  scopeUsageLimit?: ScopeUsageLimit;
  bundleId?: string;
  tppBundleId?: string;
}

// Recurring payment status privilege
export interface PrivilegeRecurringPaymentStatus {
  scopeUsageLimit?: ScopeUsageLimit;
  recurringPaymentId?: string;
  tppRecurringPaymentId?: string;
}

// Domestic transfer privilege
export interface PrivilegeDomesticTransfer {
  scopeUsageLimit?: ScopeUsageLimit;
  recipient: RecipientPIS;
  sender?: SenderPISDomestic;
  transferData: TransferData;
  deliveryMode?: DeliveryModeDomestic;
  system?: SystemDomestic;
  executionMode?: ExecutionMode;
}

// EEA transfer privilege
export interface PrivilegeForeignTransferEEA {
  scopeUsageLimit?: ScopeUsageLimit;
  recipient: RecipientPISForeign;
  sender?: SenderPISForeign;
  transferData: TransferDataCurrencyRequired;
  deliveryMode?: DeliveryModeEEA;
  system: SystemEEA;
  executionMode?: ExecutionMode;
}

// Non-EEA transfer privilege
export interface PrivilegeForeignTransferNonEEA {
  scopeUsageLimit?: ScopeUsageLimit;
  recipient: RecipientPISForeign;
  recipientBank: Bank;
  sender?: SenderPISForeign;
  transferData: TransferDataCurrencyRequired;
  transferCharges: TransferCharges;
  deliveryMode?: DeliveryModeNonEEA;
  system: SystemNonEEA;
  executionMode?: ExecutionMode;
}

// Tax transfer privilege
export interface PrivilegeTaxTransfer {
  scopeUsageLimit?: ScopeUsageLimit;
  recipient: RecipientPISTax;
  sender?: SenderPISDomestic;
  transferData: TransferDataCurrencyRequiredTax;
  usInfo: TransactionInfoTax;
  deliveryMode?: DeliveryModeTax;
  system?: SystemTax;
  executionMode?: ExecutionMode;
}

// Cancel payment privilege
export interface PrivilegeCancelPayment {
  scopeUsageLimit?: ScopeUsageLimit;
  paymentId?: string;
  bundleId?: string;
}

// Cancel recurring payment privilege
export interface PrivilegeCancelRecurringPayment {
  scopeUsageLimit?: ScopeUsageLimit;
  recurringPaymentId?: string;
}

// Bundle transfers privilege
export interface PrivilegeBundleTransfers {
  scopeUsageLimit?: ScopeUsageLimit;
  transfersTotalAmount?: string;
  typeOfTransfers?: 'domestic' | 'EEA' | 'nonEEA' | 'tax';
  domesticTransfers?: unknown[];
  EEATransfers?: unknown[];
  nonEEATransfers?: unknown[];
  taxTransfers?: unknown[];
}

// Recurring payment privilege
export interface PrivilegeRecurringPayment {
  scopeUsageLimit?: ScopeUsageLimit;
  recurrence?: RecurringTransferParameters;
  typeOfPayment?: 'domestic' | 'EEA' | 'nonEEA' | 'tax';
  domesticPayment?: unknown;
  EEAPayment?: unknown;
  nonEEAPayment?: unknown;
  taxPayment?: unknown;
}

// Scope details input privilege list
export interface ScopeDetailsInputPrivilegeList {
  accountNumber?: string;
  'ais-accounts:getAccounts'?: PrivilegeAisAspspInSimple;
  'ais:getAccount'?: PrivilegeAisAspspInSimple;
  'ais:getHolds'?: PrivilegeAisAspspIn;
  'ais:getTransactionsDone'?: PrivilegeAisAspspIn;
  'ais:getTransactionsPending'?: PrivilegeAisAspspIn;
  'ais:getTransactionsRejected'?: PrivilegeAisAspspIn;
  'ais:getTransactionsCancelled'?: PrivilegeAisAspspIn;
  'ais:getTransactionsScheduled'?: PrivilegeAisAspspIn;
  'ais:getTransactionDetail'?: PrivilegeAisAspspInSimple;
  'pis:getPayment'?: PrivilegePayment;
  'pis:getBundle'?: PrivilegeBundle;
  'pis:domestic'?: PrivilegeDomesticTransfer;
  'pis:EEA'?: PrivilegeForeignTransferEEA;
  'pis:nonEEA'?: PrivilegeForeignTransferNonEEA;
  'pis:tax'?: PrivilegeTaxTransfer;
  'pis:cancelPayment'?: PrivilegeCancelPayment;
  'pis:bundle'?: PrivilegeBundleTransfers;
  'pis:recurring'?: PrivilegeRecurringPayment;
  'pis:getRecurringPayment'?: PrivilegeRecurringPaymentStatus;
  'pis:cancelRecurringPayment'?: PrivilegeCancelRecurringPayment;
}

// Scope details output privilege list
export interface ScopeDetailsOutputPrivilegeList {
  accountNumber?: string;
  'ais-accounts:getAccounts'?: PrivilegeAisAspspOutSimple;
  'ais:getAccount'?: PrivilegeAisAspspOutSimple;
  'ais:getHolds'?: PrivilegeAisAspspOut;
  'ais:getTransactionsDone'?: PrivilegeAisAspspOut;
  'ais:getTransactionsPending'?: PrivilegeAisAspspOut;
  'ais:getTransactionsRejected'?: PrivilegeAisAspspOut;
  'ais:getTransactionsCancelled'?: PrivilegeAisAspspOut;
  'ais:getTransactionsScheduled'?: PrivilegeAisAspspOut;
  'ais:getTransactionDetail'?: PrivilegeAisAspspOutSimple;
  'pis:getPayment'?: PrivilegePayment;
  'pis:getBundle'?: PrivilegeBundle;
  'pis:domestic'?: PrivilegeDomesticTransfer;
  'pis:EEA'?: PrivilegeForeignTransferEEA;
  'pis:nonEEA'?: PrivilegeForeignTransferNonEEA;
  'pis:tax'?: PrivilegeTaxTransfer;
  'pis:cancelPayment'?: PrivilegeCancelPayment;
  'pis:bundle'?: PrivilegeBundleTransfers;
  'pis:recurring'?: PrivilegeRecurringPayment;
  'pis:getRecurringPayment'?: PrivilegeRecurringPaymentStatus;
  'pis:cancelRecurringPayment'?: PrivilegeCancelRecurringPayment;
}

// Scope details input
export interface ScopeDetailsInput {
  privilegeList?: ScopeDetailsInputPrivilegeList[];
  scopeGroupType: ScopeGroupType;
  consentId: string;
  scopeTimeLimit: string;
  throttlingPolicy: ThrottlingPolicy;
}

// Scope details output
export interface ScopeDetailsOutput {
  privilegeList?: ScopeDetailsOutputPrivilegeList[];
  consentId: string;
  scopeTimeLimit: string;
  throttlingPolicy: ThrottlingPolicy;
}

// Authorize request
export interface AuthorizeRequest {
  requestHeader: RequestHeaderWithoutTokenAS;
  response_type: string;
  client_id: string;
  redirect_uri: string;
  scope: string;
  authorizationMode?: AuthorizationMode;
  scope_details: ScopeDetailsInput;
  state: string;
}

// Authorize response
export interface AuthorizeResponse {
  responseHeader: ResponseHeader;
  aspspRedirectUri: string;
}

// Token request
export interface TokenRequest {
  requestHeader?: RequestHeaderWithoutTokenAS;
  grant_type: string;
  code?: string;
  redirect_uri?: string;
  client_id?: string;
  refresh_token?: string;
  exchange_token?: string;
  scope?: string;
  scope_details?: ScopeDetailsInput;
  is_user_session?: boolean;
  user_ip?: string;
  user_agent?: string;
}

// Token response
export interface TokenResponse {
  responseHeader: ResponseHeader;
  access_token: string;
  token_type: string;
  expires_in: string;
  refresh_token?: string;
  scope?: string;
  authorizationMode?: AuthorizationMode;
  scope_details: ScopeDetailsOutput;
}

// Register JWKS key
export interface RegisterJWKSKey {
  kty: string;
  x5c: string[];
  use: string;
  kid: string;
}

// Register JWKS
export interface RegisterJWKS {
  keys: RegisterJWKSKey[];
}

// Register request
export interface RegisterRequest {
  software_statement: string;
}

// Register response
export interface RegisterResponse {
  responseHeader: ResponseHeader;
  client_id?: string;
  client_secret?: string;
  detailed_status_description?: string;
  api_key?: string;
  jwks?: RegisterJWKS;
  jwks_uri?: string;
}
