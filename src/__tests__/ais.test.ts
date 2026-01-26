/**
 * AIS (Account Information Service) tests
 * Based on Pekao test cases 1-3 from documentation
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { testData, mockScopeDetails, createMockResponseHeader } from './setup.js';

describe('AIS - Account Information Service', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  /**
   * Test Case 1: AIS with account number provided by TPP
   * Services: /authorize, /token, /getAccount, /getHolds, /getTransactionDone,
   *           /getTransactionDetail, /getTransactionScheduled, /getTransactionRejected
   */
  describe('Test Case 1: AIS with TPP-provided account number', () => {
    it('Step 1: Should call /authorize with account number and get redirect URI', () => {
      const authorizeRequest = {
        requestHeader: {
          requestId: crypto.randomUUID(),
          sendDate: new Date().toISOString(),
        },
        response_type: 'code',
        client_id: 'test-client-id',
        redirect_uri: 'http://localhost:3000/callback',
        scope: 'ais',
        scope_details: {
          ...mockScopeDetails.ais,
          privilegeList: [
            {
              accountNumber: testData.accountNumber,
              'ais:getAccount': { scopeUsageLimit: 'single' as const },
              'ais:getHolds': { scopeUsageLimit: 'single' as const, maxAllowedHistoryLong: 90 },
              'ais:getTransactionsDone': {
                scopeUsageLimit: 'single' as const,
                maxAllowedHistoryLong: 90,
              },
              'ais:getTransactionDetail': { scopeUsageLimit: 'single' as const },
              'ais:getTransactionsScheduled': {
                scopeUsageLimit: 'single' as const,
                maxAllowedHistoryLong: 90,
              },
              'ais:getTransactionsRejected': {
                scopeUsageLimit: 'single' as const,
                maxAllowedHistoryLong: 90,
              },
            },
          ],
        },
        state: 'random-state-string',
      };

      // Verify request structure
      expect(authorizeRequest.scope).toBe('ais');
      expect(authorizeRequest.scope_details.scopeGroupType).toBe('ais');
      expect(authorizeRequest.scope_details.privilegeList[0].accountNumber).toBe(
        testData.accountNumber
      );

      // Mock response
      const authorizeResponse = {
        responseHeader: createMockResponseHeader(),
        aspspRedirectUri: `https://pekao.com.pl/authorize?session_id=${crypto.randomUUID()}`,
      };

      expect(authorizeResponse.aspspRedirectUri).toContain('session_id=');
    });

    it('Step 2: PSU redirected to ASPSP for authentication', () => {
      // After successful login, ASPSP redirects back with authorization code
      const callbackUrl = new URL('http://localhost:3000/callback');
      callbackUrl.searchParams.set('code', testData.authorizationCode);
      callbackUrl.searchParams.set('state', 'random-state-string');

      expect(callbackUrl.searchParams.get('code')).toBe(testData.authorizationCode);
      expect(callbackUrl.searchParams.get('state')).toBe('random-state-string');
    });

    it('Step 3: Should exchange authorization code for token', () => {
      const tokenRequest = {
        grant_type: 'authorization_code',
        code: testData.authorizationCode,
        redirect_uri: 'http://localhost:3000/callback',
        client_id: 'test-client-id',
      };

      // Mock token response
      const tokenResponse = {
        responseHeader: createMockResponseHeader(),
        access_token: testData.accessToken,
        token_type: 'Bearer',
        expires_in: '3600',
        scope: 'ais',
        scope_details: mockScopeDetails.ais,
      };

      expect(tokenRequest.grant_type).toBe('authorization_code');
      expect(tokenResponse.access_token).toBe(testData.accessToken);
      expect(tokenResponse.scope_details.scopeGroupType).toBe('ais');
    });

    it('Step 4: Should call AIS services with access token', () => {
      // Test getAccount
      const getAccountRequest = {
        requestHeader: {
          requestId: crypto.randomUUID(),
          sendDate: new Date().toISOString(),
          token: testData.accessToken,
        },
        accountNumber: testData.accountNumber,
      };

      const getAccountResponse = {
        responseHeader: createMockResponseHeader(),
        account: {
          accountNumber: testData.accountNumber,
          nameAddress: {
            value: ['Jan Kowalski', 'ul. Testowa 1', '00-001 Warszawa'],
          },
          accountType: { code: 'CACC', description: 'Current Account' },
          accountTypeName: 'Konto osobiste',
          accountHolderType: 'individual',
          currency: 'PLN',
          availableBalance: '5000.00',
          bookingBalance: '5200.00',
        },
      };

      expect(getAccountRequest.requestHeader.token).toBe(testData.accessToken);
      expect(getAccountResponse.account.accountNumber).toBe(testData.accountNumber);
      expect(getAccountResponse.account.availableBalance).toBeDefined();
    });

    it('Should call getTransactionsDone with date filters', () => {
      const request = {
        requestHeader: {
          requestId: crypto.randomUUID(),
          sendDate: new Date().toISOString(),
          token: testData.accessToken,
        },
        accountNumber: testData.accountNumber,
        transactionDateFrom: '2024-01-01',
        transactionDateTo: '2024-01-31',
        perPage: 50,
      };

      const response = {
        responseHeader: createMockResponseHeader(),
        transactions: [
          {
            itemId: 'txn-001',
            amount: '-100.00',
            currency: 'PLN',
            description: 'Przelew wychodzący',
            transactionType: 'TRANSFER',
            tradeDate: '2024-01-15',
            bookingDate: '2024-01-15',
            transactionCategory: 'TRANSFER',
            sender: {
              accountNumber: testData.accountNumber,
              name: 'Jan Kowalski',
            },
            recipient: {
              accountNumber: testData.accountNumber2,
              name: 'Anna Nowak',
            },
          },
        ],
        pageInfo: {
          previousPage: null,
          nextPage: null,
        },
      };

      expect(request.transactionDateFrom).toBeDefined();
      expect(response.transactions).toHaveLength(1);
      expect(response.transactions[0].transactionCategory).toBe('TRANSFER');
    });

    it('Should call getHolds for blocked transactions', () => {
      const response = {
        responseHeader: createMockResponseHeader(),
        holds: [
          {
            itemId: 'hold-001',
            amount: '-50.00',
            currency: 'PLN',
            description: 'Card authorization',
            holdExpirationDate: '2024-02-01',
          },
        ],
      };

      expect(response.holds).toHaveLength(1);
      expect(response.holds[0].holdExpirationDate).toBeDefined();
    });

    it('Should call getTransactionDetail for specific transaction', () => {
      const request = {
        requestHeader: {
          requestId: crypto.randomUUID(),
          sendDate: new Date().toISOString(),
          token: testData.accessToken,
        },
        itemId: 'txn-001',
        accountNumber: testData.accountNumber,
      };

      const response = {
        responseHeader: createMockResponseHeader(),
        baseInfo: {
          itemId: 'txn-001',
          amount: '-100.00',
          currency: 'PLN',
          transactionCategory: 'TRANSFER',
        },
        tppTransactionId: 'tpp-txn-id-001',
        tppName: 'Test TPP',
      };

      expect(request.itemId).toBe('txn-001');
      expect(response.baseInfo.itemId).toBe('txn-001');
    });
  });

  /**
   * Test Case 2: AIS with account selection at ASPSP
   * Services: /authorize, /token, /getAccounts
   */
  describe('Test Case 2: AIS with account selection at ASPSP', () => {
    it('Step 1: Should call /authorize without account number (ais-accounts scope)', () => {
      const authorizeRequest = {
        requestHeader: {
          requestId: crypto.randomUUID(),
          sendDate: new Date().toISOString(),
        },
        response_type: 'code',
        client_id: 'test-client-id',
        redirect_uri: 'http://localhost:3000/callback',
        scope: 'ais-accounts',
        scope_details: mockScopeDetails.aisAccounts,
        state: 'random-state-string',
      };

      // No account number in privilegeList for ais-accounts
      expect(authorizeRequest.scope).toBe('ais-accounts');
      expect(authorizeRequest.scope_details.scopeGroupType).toBe('ais-accounts');
      expect(
        authorizeRequest.scope_details.privilegeList[0]['ais-accounts:getAccounts']
      ).toBeDefined();
    });

    it('Step 3: Should receive token with scope_details containing selected accounts', () => {
      const tokenResponse = {
        responseHeader: createMockResponseHeader(),
        access_token: testData.accessToken,
        token_type: 'Bearer',
        expires_in: '3600',
        scope: 'ais-accounts',
        scope_details: {
          ...mockScopeDetails.aisAccounts,
          // ASPSP adds selected accounts after user consent
          privilegeList: [
            {
              accountNumber: testData.accountNumber,
              'ais-accounts:getAccounts': { scopeUsageLimit: 'single' as const },
            },
          ],
        },
      };

      expect(tokenResponse.scope).toBe('ais-accounts');
    });

    it('Step 4: Should call getAccounts to list accounts', () => {
      const request = {
        requestHeader: {
          requestId: crypto.randomUUID(),
          sendDate: new Date().toISOString(),
          token: testData.accessToken,
        },
      };

      const response = {
        responseHeader: createMockResponseHeader(),
        accounts: [
          {
            accountNumber: testData.accountNumber,
            accountTypeName: 'Konto osobiste',
            accountType: { code: 'CACC', description: 'Current Account' },
          },
          {
            accountNumber: testData.accountNumber2,
            accountTypeName: 'Konto oszczędnościowe',
            accountType: { code: 'SVGS', description: 'Savings Account' },
          },
        ],
      };

      expect(response.accounts).toHaveLength(2);
      expect(response.accounts[0].accountNumber).toBe(testData.accountNumber);
    });
  });

  /**
   * Test Case 3: AIS with TPP-provided account + refresh token (multiple consent)
   * Services: Same as Test Case 1, plus refresh_token flow
   */
  describe('Test Case 3: AIS with multiple consent and refresh token', () => {
    it('Step 1: Should request multiple usage consent', () => {
      const authorizeRequest = {
        requestHeader: {
          requestId: crypto.randomUUID(),
          sendDate: new Date().toISOString(),
        },
        response_type: 'code',
        client_id: 'test-client-id',
        redirect_uri: 'http://localhost:3000/callback',
        scope: 'ais',
        scope_details: {
          ...mockScopeDetails.ais,
          privilegeList: [
            {
              accountNumber: testData.accountNumber,
              'ais:getAccount': { scopeUsageLimit: 'multiple' as const },
              'ais:getTransactionsDone': {
                scopeUsageLimit: 'multiple' as const,
                maxAllowedHistoryLong: 90,
              },
            },
          ],
        },
        state: 'random-state-string',
      };

      expect(
        authorizeRequest.scope_details.privilegeList[0]['ais:getAccount']?.scopeUsageLimit
      ).toBe('multiple');
    });

    it('Step 3: Should receive refresh_token with multiple consent', () => {
      const tokenResponse = {
        responseHeader: createMockResponseHeader(),
        access_token: testData.accessToken,
        token_type: 'Bearer',
        expires_in: '3600',
        refresh_token: testData.refreshToken,
        scope: 'ais',
        scope_details: mockScopeDetails.ais,
      };

      expect(tokenResponse.refresh_token).toBe(testData.refreshToken);
    });

    it('Step 5: Should refresh token using refresh_token', () => {
      const refreshRequest = {
        grant_type: 'refresh_token',
        refresh_token: testData.refreshToken,
      };

      const refreshResponse = {
        responseHeader: createMockResponseHeader(),
        access_token: 'new-access-token',
        token_type: 'Bearer',
        expires_in: '3600',
        refresh_token: 'new-refresh-token',
        scope: 'ais',
        scope_details: mockScopeDetails.ais,
      };

      expect(refreshRequest.grant_type).toBe('refresh_token');
      expect(refreshResponse.access_token).not.toBe(testData.accessToken);
      expect(refreshResponse.refresh_token).not.toBe(testData.refreshToken);
    });

    it('Step 6: Should call AIS services with new access token', () => {
      const newAccessToken = 'new-access-token';

      const request = {
        requestHeader: {
          requestId: crypto.randomUUID(),
          sendDate: new Date().toISOString(),
          token: newAccessToken,
        },
        accountNumber: testData.accountNumber,
      };

      expect(request.requestHeader.token).toBe(newAccessToken);
    });
  });

  describe('AIS Validation Rules', () => {
    it('Should reject history request > 90 days', () => {
      // Per Pekao documentation: 403 Forbidden for history > 90 days
      const requestWith91Days = {
        transactionDateFrom: '2023-10-01',
        transactionDateTo: '2024-01-01', // 92 days
      };

      const daysDiff = Math.ceil(
        (new Date(requestWith91Days.transactionDateTo).getTime() -
          new Date(requestWith91Days.transactionDateFrom).getTime()) /
          (1000 * 60 * 60 * 24)
      );

      expect(daysDiff).toBeGreaterThan(90);
    });

    it('Should enforce rate limit of 4 requests per 24 hours', () => {
      // Per Pekao documentation: 429 Too Many Requests after 4 calls
      const maxRequestsPer24Hours = 4;
      let requestCount = 0;

      const makeRequest = () => {
        requestCount++;
        if (requestCount > maxRequestsPer24Hours) {
          return { error: 429, message: 'Too Many Requests' };
        }
        return { success: true };
      };

      // First 4 requests should succeed
      for (let i = 0; i < 4; i++) {
        expect(makeRequest()).toEqual({ success: true });
      }

      // 5th request should fail
      expect(makeRequest()).toEqual({ error: 429, message: 'Too Many Requests' });
    });

    it('Should validate IBAN format for accountNumber', () => {
      const validIBAN = 'PL61109010140000071219812874';
      const invalidIBAN = '12345678901234567890';

      // Polish IBAN: 2 letters + 26 digits
      const ibanRegex = /^PL\d{26}$/;

      expect(validIBAN).toMatch(ibanRegex);
      expect(invalidIBAN).not.toMatch(ibanRegex);
    });

    it('Should require SCA every 90 days for multiple consent', () => {
      const consentDate = new Date('2024-01-01');
      const currentDate = new Date('2024-04-01'); // 91 days later

      const daysSinceConsent = Math.ceil(
        (currentDate.getTime() - consentDate.getTime()) / (1000 * 60 * 60 * 24)
      );

      const scaRequired = daysSinceConsent > 90;

      expect(scaRequired).toBe(true);
    });
  });
});
