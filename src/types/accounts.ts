/**
 * Account Information Service (AIS) types
 * Types for account and transaction queries
 */

import type {
  RequestHeaderAIS,
  RequestHeaderAISCallback,
  RequestHeaderWithoutToken,
  ResponseHeader,
  NameAddress,
  DictionaryItem,
  BankAccountInfo,
  SenderRecipient,
  PageInfo,
  CurrencyRate,
  TransactionInfoZUS,
  TransactionInfoTax,
  TransactionInfoCard,
  TransactionCategory,
  AuxData,
} from './common.js';

// Account base info (for list response)
export interface AccountBaseInfo {
  accountNumber: string;
  accountTypeName: string;
  accountType: DictionaryItem;
}

// Account detailed info
export interface AccountInfo {
  accountNumber: string;
  nameAddress: NameAddress;
  accountType: DictionaryItem;
  accountTypeName?: string;
  accountHolderType: 'individual' | 'corporation';
  accountNameClient?: string;
  currency: string;
  availableBalance: string;
  bookingBalance: string;
  bank?: BankAccountInfo;
  auxData?: AuxData;
}

// Item info base (transaction or hold)
export interface ItemInfoBase {
  itemId: string;
  amount: string;
  currency?: string;
  description?: string;
  transactionType?: string;
  tradeDate?: string;
  mcc?: string;
  auxData?: AuxData;
}

// Transaction info (done/cancelled/scheduled)
export interface TransactionInfo extends ItemInfoBase {
  transactionCategory: TransactionCategory;
  transactionStatus?: DictionaryItem;
  initiator?: NameAddress;
  sender?: SenderRecipient;
  recipient?: SenderRecipient;
  bookingDate?: string;
  postTransactionBalance?: string;
}

// Transaction rejected info
export interface TransactionRejectedInfo extends ItemInfoBase {
  transactionCategory: TransactionCategory;
  initiator?: NameAddress;
  sender?: SenderRecipient;
  recipient?: SenderRecipient;
  rejectionReason?: string;
  rejectionDate?: string;
}

// Transaction scheduled info
export interface TransactionScheduledInfo extends ItemInfoBase {
  transactionCategory: TransactionCategory;
  transactionStatus?: DictionaryItem;
  initiator?: NameAddress;
  sender?: SenderRecipient;
  recipient?: SenderRecipient;
}

// Hold info
export interface HoldInfo extends ItemInfoBase {
  holdExpirationDate?: string;
  initiator?: NameAddress;
  sender?: SenderRecipient;
  recipient?: SenderRecipient;
}

// Transaction pending info
export interface TransactionPendingInfo extends ItemInfoBase {
  transactionCategory: TransactionCategory;
  initiator?: NameAddress;
  sender?: SenderRecipient;
  recipient?: SenderRecipient;
}

// Transaction cancelled info
export interface TransactionCancelledInfo extends ItemInfoBase {
  transactionCategory: TransactionCategory;
  transactionStatus?: DictionaryItem;
  initiator?: NameAddress;
  sender?: SenderRecipient;
  recipient?: SenderRecipient;
}

// Delete consent request
export interface DeleteConsentRequest {
  requestHeader: RequestHeaderWithoutToken;
  consentId: string;
}

// Accounts request
export interface AccountsRequest {
  requestHeader: RequestHeaderAISCallback;
  pageId?: string;
  perPage?: number;
}

// Account info request
export interface AccountInfoRequest {
  requestHeader: RequestHeaderAIS;
  accountNumber: string;
}

// Item info request base (for transactions and holds)
export interface ItemInfoRequestBase {
  requestHeader: RequestHeaderAISCallback;
  accountNumber: string;
  itemIdFrom?: string;
  transactionDateFrom?: string;
  transactionDateTo?: string;
  bookingDateFrom?: string;
  bookingDateTo?: string;
  minAmount?: string;
  maxAmount?: string;
  pageId?: string;
  perPage?: number;
}

// Transaction info request
export interface TransactionInfoRequest extends ItemInfoRequestBase {
  type?: TransactionCategory;
}

// Hold request
export interface HoldRequest extends ItemInfoRequestBase {
  type?: 'DEBIT';
}

// Transaction detail request
export interface TransactionDetailRequest {
  requestHeader: RequestHeaderAIS;
  itemId: string;
  accountNumber: string;
  bookingDate?: string;
}

// Account response
export interface AccountResponse {
  responseHeader: ResponseHeader;
  account?: AccountInfo;
}

// Accounts response
export interface AccountsResponse {
  responseHeader: ResponseHeader;
  accounts?: AccountBaseInfo[];
  pageInfo?: PageInfo;
}

// Transactions done response
export interface TransactionsDoneInfoResponse {
  responseHeader: ResponseHeader;
  transactions?: TransactionInfo[];
  pageInfo?: PageInfo;
}

// Transactions pending response
export interface TransactionPendingInfoResponse {
  responseHeader: ResponseHeader;
  transactions?: TransactionPendingInfo[];
  pageInfo?: PageInfo;
}

// Transactions rejected response
export interface TransactionRejectedInfoResponse {
  responseHeader: ResponseHeader;
  transactions?: TransactionRejectedInfo[];
  pageInfo?: PageInfo;
}

// Transactions cancelled response
export interface TransactionsCancelledInfoResponse {
  responseHeader: ResponseHeader;
  transactions?: TransactionCancelledInfo[];
  pageInfo?: PageInfo;
}

// Transactions scheduled response
export interface TransactionsScheduledInfoResponse {
  responseHeader: ResponseHeader;
  transactions?: TransactionScheduledInfo[];
  pageInfo?: PageInfo;
}

// Hold response
export interface HoldInfoResponse {
  responseHeader: ResponseHeader;
  holds?: HoldInfo[];
  pageInfo?: PageInfo;
}

// Transaction detail response
export interface TransactionDetailResponse {
  responseHeader: ResponseHeader;
  baseInfo: TransactionInfo;
  zusInfo?: TransactionInfoZUS;
  usInfo?: TransactionInfoTax;
  cardInfo?: TransactionInfoCard;
  currencyDate?: string;
  transactionRate?: CurrencyRate[];
  baseCurrency?: string;
  amountBaseCurrency?: string;
  usedPaymentInstrumentId?: string;
  tppTransactionId?: string;
  tppName?: string;
  rejectionReason?: string;
  holdExpirationDate?: string;
}
