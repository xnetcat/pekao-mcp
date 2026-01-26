/**
 * Error types for Pekao Polish API
 */

import type { ResponseHeader } from './common.js';

// API error response
export interface ApiError {
  responseHeader?: ResponseHeader;
  code?: string;
  message?: string;
}

// API error class
export class PekaoApiError extends Error {
  public readonly code?: string;
  public readonly responseHeader?: ResponseHeader;
  public readonly statusCode?: number;

  constructor(
    message: string,
    options?: {
      code?: string;
      responseHeader?: ResponseHeader;
      statusCode?: number;
    }
  ) {
    super(message);
    this.name = 'PekaoApiError';
    this.code = options?.code;
    this.responseHeader = options?.responseHeader;
    this.statusCode = options?.statusCode;
  }

  static fromApiResponse(response: ApiError, statusCode?: number): PekaoApiError {
    return new PekaoApiError(response.message || 'Unknown API error', {
      code: response.code,
      responseHeader: response.responseHeader,
      statusCode,
    });
  }
}

// Configuration error
export class ConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ConfigurationError';
  }
}

// JWS signing error
export class JWSSigningError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'JWSSigningError';
  }
}

// Token error
export class TokenError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'TokenError';
  }
}
