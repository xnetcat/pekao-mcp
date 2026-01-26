/**
 * Common types used across Pekao Polish API
 * Based on PolishAPI 2.1.1 specification
 */

// Name and address as array of strings (max 4 lines, 35 chars each)
export interface NameAddress {
  value: string[];
}

// Postal address (max 4 lines, 35 chars each)
export type Address = string[];

// Dictionary item for enumerated values
export interface DictionaryItem {
  code?: string;
  description?: string;
}

// Bank information
export interface Bank {
  bicOrSwift: string;
  name: string;
  code: string;
  countryCode: string;
  address?: Address;
}

// Bank information for account details
export interface BankAccountInfo {
  bicOrSwift?: string;
  name?: string;
  address?: Address;
}

// Pagination information
export interface PageInfo {
  previousPage?: string;
  nextPage?: string;
}

// Currency exchange rate
export interface CurrencyRate {
  rate?: number;
  fromCurrency?: string;
  toCurrency?: string;
}

// Base request header (without token)
export interface RequestHeaderWithoutToken {
  requestId: string;
  userAgent?: string;
  ipAddress?: string;
  sendDate?: string;
  tppId?: string;
}

// Request header for AS services
export interface RequestHeaderWithoutTokenAS extends RequestHeaderWithoutToken {
  isCompanyContext?: boolean;
  psuIdentifierType?: string;
  psuIdentifierValue?: string;
  psuContextIdentifierType?: string;
  psuContextIdentifierValue?: string;
}

// Request header with token (for authenticated requests)
export interface RequestHeader extends RequestHeaderWithoutToken {
  token: string;
}

// Request header for AIS services
export interface RequestHeaderAIS extends RequestHeader {
  isDirectPsu?: boolean;
}

// Request header for AIS with callback
export interface RequestHeaderAISCallback extends RequestHeader {
  isDirectPsu?: boolean;
  callbackURL?: string;
  apiKey?: string;
}

// Request header for PIS with callback
export interface RequestHeaderCallback extends RequestHeader {
  callbackURL?: string;
  apiKey?: string;
}

// Response header
export interface ResponseHeader {
  requestId?: string;
  sendDate?: string;
  isCallback?: boolean;
}

// Sender/Recipient for AIS
export interface SenderRecipient {
  accountNumber?: string;
  accountMassPayment?: string;
  bank?: Bank;
  nameAddress?: NameAddress;
}

// Recipient for PIS (domestic)
export interface RecipientPIS {
  accountNumber: string;
  nameAddress: NameAddress;
}

// Recipient for PIS (foreign)
export interface RecipientPISForeign {
  accountNumber: string;
  nameAddress: NameAddress;
}

// Recipient for PIS (tax)
export interface RecipientPISTax {
  accountNumber: string;
  nameAddress: NameAddress;
}

// Sender for PIS (domestic)
export interface SenderPISDomestic {
  accountNumber?: string;
  nameAddress?: NameAddress;
}

// Sender for PIS (foreign)
export interface SenderPISForeign {
  accountNumber?: string;
  nameAddress?: NameAddress;
}

// Transfer data base
export interface TransferDataBase {
  description?: string;
  amount?: string;
  executionDate?: string;
}

// Transfer data with optional currency
export interface TransferData extends TransferDataBase {
  description: string;
  amount: string;
  currency?: string;
}

// Transfer data with required currency
export interface TransferDataCurrencyRequired extends TransferDataBase {
  description: string;
  amount: string;
  currency: string;
}

// Transfer data for tax payments
export interface TransferDataCurrencyRequiredTax {
  amount: string;
  currency: string;
  executionDate?: string;
}

// Tax payor information
export interface Payor {
  payorId: string;
  payorIdType: 'N' | 'P' | 'R' | '1' | '2' | '3';
}

// Tax transfer information
export interface TransactionInfoTax {
  payerInfo: Payor;
  formCode: string;
  periodId?: string;
  periodType?: string;
  year?: number;
  obligationId?: string;
}

// Social security payor
export interface SocialSecurityPayor {
  nip?: string;
  additionalPayorId?: string;
  additionalPayorIdType?: 'P' | 'R' | '1' | '2';
}

// ZUS transfer information
export interface TransactionInfoZUS {
  payerInfo?: SocialSecurityPayor;
  contributionType?: string;
  contributionId?: string;
  contributionPeriod?: string;
  paymentTypeId?: string;
  obligationId?: string;
}

// Card information
export interface TransactionInfoCard {
  cardHolder?: string;
  cardNumber?: string;
}

// Recurring transfer frequency
export interface RecurringTransferFrequency {
  periodType: 'day' | 'week' | 'month';
  periodValue: number;
}

// Recurring transfer parameters
export interface RecurringTransferParameters {
  startDate: string;
  frequency: RecurringTransferFrequency;
  endDate?: string;
  dayOffOffsetType: 'before' | 'after';
}

// Payment status enum
export type PaymentStatus = 'submitted' | 'cancelled' | 'pending' | 'done' | 'rejected' | 'scheduled';

// Delivery modes
export type DeliveryModeDomestic = 'ExpressD0' | 'StandardD1';
export type DeliveryModeEEA = 'StandardD1' | 'ExpressD0';
export type DeliveryModeNonEEA = 'ExpressD0' | 'UrgentD1' | 'StandardD2';
export type DeliveryModeTax = 'StandardD1';

// Payment systems
export type SystemDomestic = 'Elixir' | 'ExpressElixir' | 'Internal' | 'Sorbnet';
export type SystemEEA = 'SEPA' | 'Target';
export type SystemNonEEA = 'Swift';
export type SystemTax = 'Elixir';

// Execution mode
export type ExecutionMode = 'Immediate' | 'FutureDated';

// Transfer charges
export type TransferCharges = 'BEN' | 'SHA' | 'OUR';

// Transaction category
export type TransactionCategory = 'CREDIT' | 'DEBIT';

// Recurring payment status
export type RecurringPaymentStatus = 'submitted' | 'inProgress' | 'cancelled' | 'close';

// Bundle status
export type BundleStatus = 'inProgress' | 'cancelled' | 'done' | 'partiallyDone';

// Auxiliary data map
export type AuxData = Record<string, string>;
