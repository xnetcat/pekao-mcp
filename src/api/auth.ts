/**
 * Authorization Service (AS) client
 * OAuth2 authorization flow for Pekao Polish API
 */

import type { PekaoClient } from './client.js';
import type {
  AuthorizeRequest,
  AuthorizeResponse,
  TokenRequest,
  TokenResponse,
  RegisterRequest,
  RegisterResponse,
  ScopeDetailsInput,
  ScopeGroupType,
  AuthorizationMode,
} from '../types/index.js';
import { generateRequestId, generateSendDate } from '../utils/uuid.js';

/**
 * Authorization Service
 */
export class AuthService {
  constructor(private client: PekaoClient) {}

  /**
   * Initiate OAuth2 authorization
   * Returns the ASPSP redirect URL for user authentication
   */
  async authorize(params: {
    scope: string;
    scopeGroupType: ScopeGroupType;
    consentId: string;
    scopeTimeLimit: string;
    state: string;
    authorizationMode?: AuthorizationMode;
    privilegeList?: ScopeDetailsInput['privilegeList'];
    psuIdentifierType?: string;
    psuIdentifierValue?: string;
    isCompanyContext?: boolean;
  }): Promise<AuthorizeResponse> {
    const config = this.client.getConfig();

    const scopeDetails: ScopeDetailsInput = {
      consentId: params.consentId,
      scopeGroupType: params.scopeGroupType,
      scopeTimeLimit: params.scopeTimeLimit,
      throttlingPolicy: 'psd2Regulatory',
      privilegeList: params.privilegeList,
    };

    const request: AuthorizeRequest = {
      requestHeader: {
        requestId: generateRequestId(),
        sendDate: generateSendDate(),
        isCompanyContext: params.isCompanyContext,
        psuIdentifierType: params.psuIdentifierType,
        psuIdentifierValue: params.psuIdentifierValue,
      },
      response_type: 'code',
      client_id: config.clientId,
      redirect_uri: config.redirectUri,
      scope: params.scope,
      authorizationMode: params.authorizationMode,
      scope_details: scopeDetails,
      state: params.state,
    };

    // Note: Authorize endpoint path is different
    return this.client.request<AuthorizeResponse>(
      '/auth/v2_1_1.1/authorize'.replace('/v2_1_1.1', ''),
      { body: request }
    );
  }

  /**
   * Exchange authorization code for access token
   */
  async exchangeCode(params: {
    code: string;
    isUserSession?: boolean;
    userIp?: string;
    userAgent?: string;
  }): Promise<TokenResponse> {
    const config = this.client.getConfig();

    const request: TokenRequest = {
      requestHeader: {
        requestId: generateRequestId(),
        sendDate: generateSendDate(),
      },
      grant_type: 'authorization_code',
      code: params.code,
      redirect_uri: config.redirectUri,
      client_id: config.clientId,
      is_user_session: params.isUserSession,
      user_ip: params.userIp,
      user_agent: params.userAgent,
    };

    const response = await this.client.request<TokenResponse>(
      '/auth/v2_1_1.1/token'.replace('/v2_1_1.1', ''),
      { body: request }
    );

    // Store the token in the client
    const expiresIn = parseInt(response.expires_in, 10);
    this.client.setToken(
      response.access_token,
      response.refresh_token,
      expiresIn
    );

    return response;
  }

  /**
   * Refresh access token
   */
  async refreshToken(params?: {
    isUserSession?: boolean;
    userIp?: string;
    userAgent?: string;
  }): Promise<TokenResponse> {
    const refreshToken = this.client.getRefreshToken();

    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    const request: TokenRequest = {
      requestHeader: {
        requestId: generateRequestId(),
        sendDate: generateSendDate(),
      },
      grant_type: 'refresh_token',
      refresh_token: refreshToken,
      is_user_session: params?.isUserSession,
      user_ip: params?.userIp,
      user_agent: params?.userAgent,
    };

    const response = await this.client.request<TokenResponse>(
      '/auth/v2_1_1.1/token'.replace('/v2_1_1.1', ''),
      { body: request }
    );

    // Store the new token
    const expiresIn = parseInt(response.expires_in, 10);
    this.client.setToken(
      response.access_token,
      response.refresh_token,
      expiresIn
    );

    return response;
  }

  /**
   * Exchange token for different scope
   */
  async exchangeToken(params: {
    scope: string;
    scopeDetails: ScopeDetailsInput;
    isUserSession?: boolean;
    userIp?: string;
    userAgent?: string;
  }): Promise<TokenResponse> {
    const currentToken = this.client.getToken();

    if (!currentToken) {
      throw new Error('No access token available for exchange');
    }

    const request: TokenRequest = {
      requestHeader: {
        requestId: generateRequestId(),
        sendDate: generateSendDate(),
      },
      grant_type: 'exchange_token',
      exchange_token: currentToken,
      scope: params.scope,
      scope_details: params.scopeDetails,
      is_user_session: params.isUserSession,
      user_ip: params.userIp,
      user_agent: params.userAgent,
    };

    const response = await this.client.request<TokenResponse>(
      '/auth/v2_1_1.1/token'.replace('/v2_1_1.1', ''),
      { body: request }
    );

    // Store the new token
    const expiresIn = parseInt(response.expires_in, 10);
    this.client.setToken(
      response.access_token,
      response.refresh_token,
      expiresIn
    );

    return response;
  }

  /**
   * Register client application
   */
  async register(softwareStatement: string): Promise<RegisterResponse> {
    const request: RegisterRequest = {
      software_statement: softwareStatement,
    };

    return this.client.request<RegisterResponse>(
      '/auth/v2_1_1.1/register'.replace('/v2_1_1.1', ''),
      { body: request, skipJwsSignature: true }
    );
  }

  /**
   * Manually set access token
   */
  setToken(accessToken: string, refreshToken?: string, expiresIn?: number): void {
    this.client.setToken(accessToken, refreshToken, expiresIn);
  }

  /**
   * Get current access token
   */
  getToken(): string | null {
    return this.client.getToken();
  }

  /**
   * Clear current token
   */
  clearToken(): void {
    this.client.clearToken();
  }

  /**
   * Check if token is expired
   */
  isTokenExpired(): boolean {
    return this.client.isTokenExpired();
  }
}

/**
 * Create auth service instance
 */
export function createAuthService(client: PekaoClient): AuthService {
  return new AuthService(client);
}
