/**
 * Base HTTP client for Pekao Polish API
 * Handles authentication, JWS signing, and common headers
 */

import type { Config } from '../config/index.js';
import { JWSSigner, createJWSSigner } from '../crypto/jws.js';
import { PekaoApiError, TokenError, type ApiError } from '../types/errors.js';
import { generateRequestId, generateSendDate } from '../utils/uuid.js';

// HTTP methods
export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';

// Request options
export interface RequestOptions {
  method?: HttpMethod;
  body?: unknown;
  token?: string;
  skipJwsSignature?: boolean;
  additionalHeaders?: Record<string, string>;
}

// Token storage
interface TokenData {
  accessToken: string;
  refreshToken?: string;
  expiresAt?: Date;
}

/**
 * Pekao API Client
 */
export class PekaoClient {
  private jwsSigner: JWSSigner;
  private tokenData: TokenData | null = null;

  constructor(private config: Config) {
    this.jwsSigner = createJWSSigner(
      config.keyPath,
      config.certPath,
      config.keyId
    );
  }

  /**
   * Initialize the client (load certificates)
   */
  async initialize(): Promise<void> {
    await this.jwsSigner.initialize();
  }

  /**
   * Set the access token
   */
  setToken(accessToken: string, refreshToken?: string, expiresIn?: number): void {
    this.tokenData = {
      accessToken,
      refreshToken,
      expiresAt: expiresIn
        ? new Date(Date.now() + expiresIn * 1000)
        : undefined,
    };
  }

  /**
   * Get the current access token
   */
  getToken(): string | null {
    return this.tokenData?.accessToken || null;
  }

  /**
   * Get the current refresh token
   */
  getRefreshToken(): string | null {
    return this.tokenData?.refreshToken || null;
  }

  /**
   * Check if token is expired
   */
  isTokenExpired(): boolean {
    if (!this.tokenData?.expiresAt) {
      return false;
    }
    return new Date() >= this.tokenData.expiresAt;
  }

  /**
   * Clear the token
   */
  clearToken(): void {
    this.tokenData = null;
  }

  /**
   * Build common headers for all requests
   */
  private buildHeaders(
    requestId: string,
    token?: string,
    jwsSignature?: string,
    additionalHeaders?: Record<string, string>
  ): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'Accept-Encoding': 'gzip',
      'Accept-Language': this.config.language,
      'Accept-Charset': 'utf-8',
      'X-IBM-Client-Id': this.config.clientId,
      'X-IBM-Client-Secret': this.config.clientSecret,
      'X-REQUEST-ID': requestId,
    };

    if (jwsSignature) {
      headers['X-JWS-SIGNATURE'] = jwsSignature;
    }

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    if (additionalHeaders) {
      Object.assign(headers, additionalHeaders);
    }

    return headers;
  }

  /**
   * Make an API request
   */
  async request<T>(
    path: string,
    options: RequestOptions = {}
  ): Promise<T> {
    const {
      method = 'POST',
      body,
      token,
      skipJwsSignature = false,
      additionalHeaders,
    } = options;

    // Use provided token, stored token, or none
    const authToken = token || this.tokenData?.accessToken;

    // Check token expiration
    if (authToken && this.isTokenExpired()) {
      throw new TokenError('Access token has expired. Please refresh the token.');
    }

    // Generate request ID
    const requestId = generateRequestId();

    // Serialize body
    const bodyString = body ? JSON.stringify(body) : '';

    // Create JWS signature if needed
    let jwsSignature: string | undefined;
    if (!skipJwsSignature && bodyString) {
      await this.jwsSigner.initialize();
      jwsSignature = await this.jwsSigner.signDetached(bodyString);
    }

    // Build headers
    const headers = this.buildHeaders(
      requestId,
      authToken,
      jwsSignature,
      additionalHeaders
    );

    // Build URL
    const url = `${this.config.baseUrl}${path}`;

    // Make request
    const response = await fetch(url, {
      method,
      headers,
      body: bodyString || undefined,
    });

    // Parse response
    const responseText = await response.text();
    let responseData: unknown;

    try {
      responseData = responseText ? JSON.parse(responseText) : {};
    } catch {
      responseData = { message: responseText };
    }

    // Check for errors
    if (!response.ok) {
      const errorResponse = responseData as ApiError;
      throw PekaoApiError.fromApiResponse(errorResponse, response.status);
    }

    return responseData as T;
  }

  /**
   * Make an authenticated request (requires token)
   */
  async authenticatedRequest<T>(
    path: string,
    options: RequestOptions = {}
  ): Promise<T> {
    const token = options.token || this.tokenData?.accessToken;

    if (!token) {
      throw new TokenError('No access token available. Please authenticate first.');
    }

    return this.request<T>(path, { ...options, token });
  }

  /**
   * Helper to create request header for API calls
   * Returns header with token always present (throws if no token when includeToken=true)
   */
  createRequestHeader(includeToken = true): {
    requestId: string;
    sendDate: string;
    token: string;
    tppId?: string;
  } {
    if (includeToken && !this.tokenData?.accessToken) {
      throw new TokenError('No access token available. Please authenticate first.');
    }

    return {
      requestId: generateRequestId(),
      sendDate: generateSendDate(),
      token: this.tokenData?.accessToken || '',
    };
  }

  /**
   * Helper to create request header without token requirement
   */
  createRequestHeaderWithoutToken(): {
    requestId: string;
    sendDate: string;
    tppId?: string;
  } {
    return {
      requestId: generateRequestId(),
      sendDate: generateSendDate(),
    };
  }

  /**
   * Get configuration
   */
  getConfig(): Config {
    return this.config;
  }
}

/**
 * Create a Pekao client instance
 */
export function createPekaoClient(config: Config): PekaoClient {
  return new PekaoClient(config);
}
