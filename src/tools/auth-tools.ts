/**
 * Authorization MCP tools
 * OAuth2 authorization flow tools for Pekao Polish API
 */

import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { AuthService } from '../api/auth.js';

/**
 * Register authorization tools
 */
export function registerAuthTools(server: McpServer, authService: AuthService): void {
  // Authorize tool - initiate OAuth2 flow
  server.tool(
    'pekao-authorize',
    'Initiate OAuth2 authorization flow. Returns the ASPSP redirect URL where the user should be directed to authenticate.',
    {
      scope: z.string().describe('Scope types (e.g., "ais", "ais-accounts", "pis")'),
      scopeGroupType: z.enum(['ais-accounts', 'ais', 'pis']).describe('Type of consent'),
      consentId: z.string().describe('Unique consent identifier'),
      scopeTimeLimit: z.string().describe('Consent expiration date-time (ISO 8601)'),
      state: z.string().describe('Random state for CSRF protection'),
      authorizationMode: z.enum(['standard', 'extended', 'refresh']).optional().describe('Authorization mode'),
      psuIdentifierType: z.string().optional().describe('PSU identifier type'),
      psuIdentifierValue: z.string().optional().describe('PSU identifier value'),
      isCompanyContext: z.boolean().optional().describe('Whether request is for corporate PSU'),
    },
    async (params) => {
      try {
        const response = await authService.authorize({
          scope: params.scope,
          scopeGroupType: params.scopeGroupType,
          consentId: params.consentId,
          scopeTimeLimit: params.scopeTimeLimit,
          state: params.state,
          authorizationMode: params.authorizationMode,
          psuIdentifierType: params.psuIdentifierType,
          psuIdentifierValue: params.psuIdentifierValue,
          isCompanyContext: params.isCompanyContext,
        });

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                success: true,
                aspspRedirectUri: response.aspspRedirectUri,
                message: 'Redirect the user to the aspspRedirectUri to complete authentication',
              }, null, 2),
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error',
              }, null, 2),
            },
          ],
          isError: true,
        };
      }
    }
  );

  // Exchange code for token
  server.tool(
    'pekao-exchange-token',
    'Exchange authorization code for access token. Call this after the user completes authentication.',
    {
      code: z.string().describe('Authorization code from redirect'),
      isUserSession: z.boolean().optional().describe('Whether this is a user session'),
      userIp: z.string().optional().describe('User IP address (for fraud detection)'),
      userAgent: z.string().optional().describe('User agent string (for fraud detection)'),
    },
    async (params) => {
      try {
        const response = await authService.exchangeCode({
          code: params.code,
          isUserSession: params.isUserSession,
          userIp: params.userIp,
          userAgent: params.userAgent,
        });

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                success: true,
                tokenType: response.token_type,
                expiresIn: response.expires_in,
                scope: response.scope,
                hasRefreshToken: !!response.refresh_token,
                message: 'Token stored. You can now make authenticated API calls.',
              }, null, 2),
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error',
              }, null, 2),
            },
          ],
          isError: true,
        };
      }
    }
  );

  // Refresh token
  server.tool(
    'pekao-refresh-token',
    'Refresh the access token using the stored refresh token.',
    {
      isUserSession: z.boolean().optional().describe('Whether this is a user session'),
      userIp: z.string().optional().describe('User IP address'),
      userAgent: z.string().optional().describe('User agent string'),
    },
    async (params) => {
      try {
        const response = await authService.refreshToken({
          isUserSession: params.isUserSession,
          userIp: params.userIp,
          userAgent: params.userAgent,
        });

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                success: true,
                tokenType: response.token_type,
                expiresIn: response.expires_in,
                scope: response.scope,
                message: 'Token refreshed successfully.',
              }, null, 2),
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error',
              }, null, 2),
            },
          ],
          isError: true,
        };
      }
    }
  );

  // Set token manually
  server.tool(
    'pekao-set-token',
    'Manually set the access token (useful for testing or when token is obtained externally).',
    {
      accessToken: z.string().describe('Access token value'),
      refreshToken: z.string().optional().describe('Refresh token value'),
      expiresIn: z.number().optional().describe('Token expiration time in seconds'),
    },
    async (params) => {
      try {
        authService.setToken(params.accessToken, params.refreshToken, params.expiresIn);

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                success: true,
                hasRefreshToken: !!params.refreshToken,
                expiresIn: params.expiresIn,
                message: 'Token set successfully.',
              }, null, 2),
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error',
              }, null, 2),
            },
          ],
          isError: true,
        };
      }
    }
  );

  // Get token status
  server.tool(
    'pekao-token-status',
    'Check the current token status (whether token exists, is expired, etc.).',
    {},
    async () => {
      const token = authService.getToken();
      const isExpired = authService.isTokenExpired();

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              hasToken: !!token,
              isExpired,
              message: token
                ? isExpired
                  ? 'Token is expired. Please refresh or re-authenticate.'
                  : 'Token is valid.'
                : 'No token set. Please authenticate first.',
            }, null, 2),
          },
        ],
      };
    }
  );

  // Clear token
  server.tool(
    'pekao-clear-token',
    'Clear the stored access token.',
    {},
    async () => {
      authService.clearToken();

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              success: true,
              message: 'Token cleared successfully.',
            }, null, 2),
          },
        ],
      };
    }
  );
}
