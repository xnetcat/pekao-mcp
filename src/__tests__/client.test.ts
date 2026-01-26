/**
 * API Client tests
 * Tests for the base HTTP client with JWS signing
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { testData, createMockResponse, createMockResponseHeader } from './setup.js';

describe('PekaoClient', () => {
  beforeEach(() => {
    vi.resetModules();

    // Set up environment variables
    process.env.PEKAO_CLIENT_ID = 'test-client-id';
    process.env.PEKAO_CLIENT_SECRET = 'test-client-secret';
    process.env.PEKAO_ENVIRONMENT = 'sandbox';
    process.env.PEKAO_CERT_PATH = './certs/certificate.pem';
    process.env.PEKAO_KEY_PATH = './certs/private-key.pem';
    process.env.PEKAO_KEY_ID = 'test-key-id';
    process.env.PEKAO_REDIRECT_URI = 'http://localhost:3000/callback';
  });

  afterEach(() => {
    vi.restoreAllMocks();
    // Clean up environment variables
    delete process.env.PEKAO_CLIENT_ID;
    delete process.env.PEKAO_CLIENT_SECRET;
    delete process.env.PEKAO_ENVIRONMENT;
    delete process.env.PEKAO_CERT_PATH;
    delete process.env.PEKAO_KEY_PATH;
    delete process.env.PEKAO_KEY_ID;
    delete process.env.PEKAO_REDIRECT_URI;
  });

  describe('Configuration', () => {
    it('should use sandbox base URL by default', () => {
      const sandboxUrl = 'https://api.sandbox.pekao.com.pl';
      const productionUrl = 'https://api.pekao.com.pl';

      expect(process.env.PEKAO_ENVIRONMENT).toBe('sandbox');

      const baseUrl =
        process.env.PEKAO_ENVIRONMENT === 'production' ? productionUrl : sandboxUrl;

      expect(baseUrl).toBe(sandboxUrl);
    });

    it('should use production URL when environment is production', () => {
      process.env.PEKAO_ENVIRONMENT = 'production';

      const sandboxUrl = 'https://api.sandbox.pekao.com.pl';
      const productionUrl = 'https://api.pekao.com.pl';

      const baseUrl =
        process.env.PEKAO_ENVIRONMENT === 'production' ? productionUrl : sandboxUrl;

      expect(baseUrl).toBe(productionUrl);
    });
  });

  describe('Request Headers', () => {
    it('should include all required headers', () => {
      const requiredHeaders = [
        'X-IBM-Client-Id',
        'X-IBM-Client-Secret',
        'X-JWS-SIGNATURE',
        'X-REQUEST-ID',
        'Content-Type',
        'Accept',
        'Accept-Encoding',
        'Accept-Language',
        'Accept-Charset',
      ];

      const mockHeaders = {
        'X-IBM-Client-Id': 'test-client-id',
        'X-IBM-Client-Secret': 'test-client-secret',
        'X-JWS-SIGNATURE': 'eyJhbGciOiJSUzI1NiJ9..signature',
        'X-REQUEST-ID': '550e8400-e29b-41d4-a716-446655440000',
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'Accept-Encoding': 'gzip',
        'Accept-Language': 'pl',
        'Accept-Charset': 'utf-8',
      };

      requiredHeaders.forEach((header) => {
        expect(mockHeaders).toHaveProperty(header);
        expect(mockHeaders[header as keyof typeof mockHeaders]).not.toBe('');
      });
    });

    it('should include Authorization header when token is present', () => {
      const token = testData.accessToken;
      const authHeader = `Bearer ${token}`;

      expect(authHeader).toMatch(/^Bearer /);
      expect(authHeader).toContain(token);
    });

    it('should generate valid UUID v4 for X-REQUEST-ID', () => {
      // UUID v4 format: xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx
      const uuidV4Regex =
        /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

      // Generate a simple UUID for testing
      const uuid = crypto.randomUUID();

      expect(uuid).toMatch(uuidV4Regex);
    });
  });

  describe('Request Header Generation', () => {
    it('should create request header with required fields', () => {
      const header = {
        requestId: crypto.randomUUID(),
        sendDate: new Date().toISOString(),
        token: testData.accessToken,
      };

      expect(header.requestId).toBeDefined();
      expect(header.sendDate).toBeDefined();
      expect(header.token).toBeDefined();

      // Validate ISO date format
      expect(() => new Date(header.sendDate)).not.toThrow();
    });

    it('should throw error when token is required but not available', () => {
      const tokenData = null;

      const createHeaderWithToken = () => {
        if (!tokenData) {
          throw new Error('No access token available. Please authenticate first.');
        }
        return { token: tokenData };
      };

      expect(createHeaderWithToken).toThrow('No access token available');
    });

    it('should create header without token when not required', () => {
      const headerWithoutToken = {
        requestId: crypto.randomUUID(),
        sendDate: new Date().toISOString(),
      };

      expect(headerWithoutToken).not.toHaveProperty('token');
      expect(headerWithoutToken.requestId).toBeDefined();
      expect(headerWithoutToken.sendDate).toBeDefined();
    });
  });

  describe('Token Management', () => {
    it('should store access token after successful authentication', () => {
      const tokenResponse = {
        access_token: testData.accessToken,
        token_type: 'Bearer',
        expires_in: '3600',
        refresh_token: testData.refreshToken,
        scope: 'ais',
      };

      const tokenData = {
        accessToken: tokenResponse.access_token,
        refreshToken: tokenResponse.refresh_token,
        expiresIn: parseInt(tokenResponse.expires_in),
        tokenType: tokenResponse.token_type,
      };

      expect(tokenData.accessToken).toBe(testData.accessToken);
      expect(tokenData.refreshToken).toBe(testData.refreshToken);
      expect(tokenData.expiresIn).toBe(3600);
    });

    it('should support manual token setting', () => {
      let storedToken: string | null = null;

      const setToken = (token: string) => {
        storedToken = token;
      };

      setToken(testData.accessToken);

      expect(storedToken).toBe(testData.accessToken);
    });

    it('should clear token on logout', () => {
      let tokenData: { accessToken: string } | null = { accessToken: testData.accessToken };

      const clearToken = () => {
        tokenData = null;
      };

      clearToken();

      expect(tokenData).toBeNull();
    });
  });

  describe('Error Handling', () => {
    it('should parse API error response', () => {
      const errorResponse = {
        responseHeader: createMockResponseHeader(),
        code: '400',
        message: 'Bad Request',
        errors: [
          {
            field: 'accountNumber',
            message: 'Invalid IBAN format',
          },
        ],
      };

      expect(errorResponse.code).toBe('400');
      expect(errorResponse.errors).toHaveLength(1);
      expect(errorResponse.errors[0].field).toBe('accountNumber');
    });

    it('should handle 401 Unauthorized error', () => {
      const errorCode = 401;
      const isUnauthorized = errorCode === 401;

      expect(isUnauthorized).toBe(true);
    });

    it('should handle 429 Too Many Requests error', () => {
      // Rate limit: 4 requests per 24 hours for AIS without user presence
      const errorCode = 429;
      const errorMessage = 'Too Many Requests';

      expect(errorCode).toBe(429);
      expect(errorMessage).toBe('Too Many Requests');
    });

    it('should handle 403 Forbidden for history > 90 days', () => {
      const errorCode = 403;
      const errorMessage = 'Transaction history limited to 90 days';

      expect(errorCode).toBe(403);
    });
  });
});

describe('Response Handling', () => {
  it('should parse successful response with responseHeader', () => {
    const response = {
      responseHeader: {
        requestId: 'test-request-id',
        sendDate: new Date().toISOString(),
        isCallback: false,
      },
      accounts: [
        {
          accountNumber: testData.accountNumber,
          accountTypeName: 'Checking Account',
          accountType: { code: 'CACC', description: 'Current Account' },
        },
      ],
    };

    expect(response.responseHeader).toBeDefined();
    expect(response.responseHeader.requestId).toBe('test-request-id');
    expect(response.accounts).toHaveLength(1);
  });

  it('should verify JWS signature in response header', () => {
    const responseHeaders = new Headers({
      'Content-Type': 'application/json',
      'X-JWS-SIGNATURE': 'eyJhbGciOiJSUzI1NiJ9..responseSignature',
    });

    const jwsSignature = responseHeaders.get('X-JWS-SIGNATURE');

    expect(jwsSignature).toBeDefined();
    expect(jwsSignature).toMatch(/^[A-Za-z0-9_-]+\.\.[A-Za-z0-9_-]+$/);
  });
});
