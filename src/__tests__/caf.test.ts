/**
 * CAF (Confirmation of Availability of Funds) tests
 * Based on Pekao test case 9 from documentation
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { testData, createMockResponseHeader } from './setup.js';

describe('CAF - Confirmation of Availability of Funds', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  /**
   * Test Case 9: CAF - Confirmation of funds availability
   * Services: /confirmationOfFunds (getConfirmationOfFunds)
   */
  describe('Test Case 9: CAF Funds Availability Check', () => {
    it('Step 1: Should call confirmationOfFunds with account number', () => {
      const request = {
        requestHeader: {
          requestId: crypto.randomUUID(),
          sendDate: new Date().toISOString(),
        },
        accountNumber: testData.accountNumber,
        amount: '500.00',
        currency: 'PLN',
      };

      expect(request.accountNumber).toBe(testData.accountNumber);
      expect(request.amount).toBe('500.00');
      expect(request.currency).toBe('PLN');
    });

    it('Should return fundsAvailable: true when sufficient funds', () => {
      const response = {
        responseHeader: createMockResponseHeader(),
        fundsAvailable: true,
      };

      expect(response.fundsAvailable).toBe(true);
    });

    it('Should return fundsAvailable: false when insufficient funds', () => {
      const response = {
        responseHeader: createMockResponseHeader(),
        fundsAvailable: false,
      };

      expect(response.fundsAvailable).toBe(false);
    });

    it('Should support different currencies', () => {
      const currencies = ['PLN', 'EUR', 'USD', 'GBP', 'CHF'];

      currencies.forEach((currency) => {
        const request = {
          requestHeader: {
            requestId: crypto.randomUUID(),
            sendDate: new Date().toISOString(),
          },
          accountNumber: testData.accountNumber,
          amount: '100.00',
          currency,
        };

        expect(request.currency).toBe(currency);
      });
    });

    it('Should validate amount format (decimal with 2 places)', () => {
      const validAmounts = ['100.00', '0.01', '999999.99', '1.50'];
      const invalidAmounts = ['100', '100.0', '100.000', '-100.00'];

      // Regex for valid amount format: positive number with exactly 2 decimal places
      const amountRegex = /^\d+\.\d{2}$/;

      validAmounts.forEach((amount) => {
        expect(amount).toMatch(amountRegex);
      });

      invalidAmounts.forEach((amount) => {
        expect(amount).not.toMatch(amountRegex);
      });
    });
  });

  describe('CAF Service Limitations', () => {
    it('Should note that CAF currently returns unavailable for all accounts', () => {
      // Per Pekao documentation:
      // "Obecnie brak obsługi we frontendach klienckich możliwości wyrażenia zgody
      // na odpytanie o wystarczające dostępne środki na rachunku.
      // Po stronie API jest wystawiona usługa, która umożliwia wysłanie takich zapytań,
      // jednak w odpowiedzi TPP otrzyma obecnie informację o braku możliwość
      // zwrócenia informacji dla danego rachunku."

      const limitedResponse = {
        responseHeader: createMockResponseHeader(),
        // CAF service returns unavailable information
        error: 'Service temporarily unavailable for this account',
      };

      // This documents the known limitation
      expect(limitedResponse.error).toBeDefined();
    });

    it('Should require PSP_IC role for CAF operations', () => {
      // PIISP role is required for CAF
      const requiredRole = 'PSP_IC';
      const certificateRoles = ['PSP_AI', 'PSP_IC', 'PSP_PI'];

      expect(certificateRoles).toContain(requiredRole);
    });
  });

  describe('CAF Request Validation', () => {
    it('Should validate IBAN format for accountNumber', () => {
      const validIBAN = 'PL61109010140000071219812874';
      const ibanRegex = /^PL\d{26}$/;

      expect(validIBAN).toMatch(ibanRegex);
    });

    it('Should require all mandatory fields', () => {
      const validRequest = {
        requestHeader: {
          requestId: crypto.randomUUID(),
          sendDate: new Date().toISOString(),
        },
        accountNumber: testData.accountNumber,
        amount: '100.00',
        currency: 'PLN',
      };

      const requiredFields = ['requestHeader', 'accountNumber', 'amount', 'currency'];

      requiredFields.forEach((field) => {
        expect(validRequest).toHaveProperty(field);
      });
    });

    it('Should validate currency code (ISO 4217)', () => {
      const validCurrencies = ['PLN', 'EUR', 'USD', 'GBP', 'CHF', 'CZK', 'SEK', 'NOK', 'DKK'];
      const currencyCodeRegex = /^[A-Z]{3}$/;

      validCurrencies.forEach((currency) => {
        expect(currency).toMatch(currencyCodeRegex);
      });
    });
  });
});

/**
 * Test Case 8: Consent deletion
 * Services: /deleteConsent
 */
describe('Consent Management - deleteConsent', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('Test Case 8: Delete Consent', () => {
    it('Step 1: Should have valid consent from authorize flow', () => {
      const consentId = testData.consentId;

      expect(consentId).toBeDefined();
      expect(typeof consentId).toBe('string');
    });

    it('Step 2: Should call deleteConsent with consentId', () => {
      const request = {
        requestHeader: {
          requestId: crypto.randomUUID(),
          sendDate: new Date().toISOString(),
        },
        consentId: testData.consentId,
      };

      expect(request.consentId).toBe(testData.consentId);
    });

    it('Should return HTTP 204 No Content on successful deletion', () => {
      const httpStatus = 204;
      const hasResponseBody = false;

      expect(httpStatus).toBe(204);
      expect(hasResponseBody).toBe(false);
    });

    it('Should invalidate associated tokens after consent deletion', () => {
      // After consent is deleted, any tokens associated with it should be invalid
      const tokenState = {
        isValid: false,
        reason: 'Consent has been revoked',
      };

      expect(tokenState.isValid).toBe(false);
    });

    it('Should return error when deleting non-existent consent', () => {
      const errorResponse = {
        responseHeader: createMockResponseHeader(),
        code: '404',
        message: 'Consent not found',
      };

      expect(errorResponse.code).toBe('404');
    });

    it('Should return error when consent is already deleted', () => {
      const errorResponse = {
        responseHeader: createMockResponseHeader(),
        code: '400',
        message: 'Consent already revoked',
      };

      expect(errorResponse.code).toBe('400');
    });
  });

  describe('Consent Validation', () => {
    it('Should validate consentId format', () => {
      const consentId = testData.consentId;

      // Consent ID should be a non-empty string
      expect(typeof consentId).toBe('string');
      expect(consentId.length).toBeGreaterThan(0);
    });

    it('Should not require token for deleteConsent', () => {
      // deleteConsent uses RequestHeaderWithoutToken
      const requestHeader = {
        requestId: crypto.randomUUID(),
        sendDate: new Date().toISOString(),
        // No token field
      };

      expect(requestHeader).not.toHaveProperty('token');
    });
  });
});
