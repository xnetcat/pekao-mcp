/**
 * Re-export all types from the types module
 */

export * from './common.js';
export * from './auth.js';
export * from './accounts.js';
export * from './payments.js';
export * from './errors.js';

// Confirmation of Funds types
import type { RequestHeaderWithoutToken, ResponseHeader } from './common.js';

// Confirmation of funds request
export interface ConfirmationOfFundsRequest {
  requestHeader: RequestHeaderWithoutToken;
  accountNumber: string;
  amount: string;
  currency: string;
}

// Confirmation of funds response
export interface ConfirmationOfFundsResponse {
  responseHeader: ResponseHeader;
  fundsAvailable: boolean;
}
