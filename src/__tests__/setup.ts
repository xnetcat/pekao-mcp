/**
 * Test setup and utilities
 */

import { vi } from 'vitest';

// Mock environment variables for tests
export const mockEnv = {
  PEKAO_CLIENT_ID: 'test-client-id',
  PEKAO_CLIENT_SECRET: 'test-client-secret',
  PEKAO_ENVIRONMENT: 'sandbox',
  PEKAO_CERT_PATH: './certs/test-certificate.pem',
  PEKAO_KEY_PATH: './certs/test-private-key.pem',
  PEKAO_KEY_ID: 'test-key-id',
  PEKAO_REDIRECT_URI: 'http://localhost:3000/callback',
};

// Mock certificate content (not real, for testing only)
export const mockCertificatePem = `-----BEGIN CERTIFICATE-----
MIIBkTCB+wIJAKHBfpEgcMFvMA0GCSqGSIb3DQEBCwUAMBExDzANBgNVBAMMBnRl
c3RDQTAeFw0yNDAxMDEwMDAwMDBaFw0yNTAxMDEwMDAwMDBaMBExDzANBgNVBAMM
BnRlc3RDQTBcMA0GCSqGSIb3DQEBAQUAA0sAMEgCQQC7o96FCzBt9K9VlWCZkXTl
V0pC5GKcPC6EYgB9KmFJJlZtyivc+CxtL/MgV5tQPeFrAzJbL6K6K8ryZL8XFKN3
AgMBAAGjUzBRMB0GA1UdDgQWBBQ9dE8BdTxlRWM3vw3rSjNJrLjMYjAfBgNVHSME
GDAWgBQ9dE8BdTxlRWM3vw3rSjNJrLjMYjAPBgNVHRMBAf8EBTADAQH/MA0GCSqG
SIb3DQEBCwUAA0EA/test/signature/here==
-----END CERTIFICATE-----`;

export const mockPrivateKeyPem = `-----BEGIN PRIVATE KEY-----
MIIBVQIBADANBgkqhkiG9w0BAQEFAASCAT8wggE7AgEAAkEAu6PehQswbfSvVZVg
mZF05VdKQuRinDwuhGIAfSphSSZWbcor3PgsbS/zIFebUD3hawMyWy+iuivK8mS/
FxSjdwIDAQABAkA3Y9Yh0zTVqQDyM8MZeK5L9w3GKrPB8wSfWvIrJrJKmP/test
AiEA5CJv4G9z1+5wV3KJFPS3EwI1f4/8VJ3VJPU0w3AYNJsCIQDTjrEd1XVvZSKC
/test/key/content/here==
-----END PRIVATE KEY-----`;

// Mock fetch response helper
export function createMockResponse<T>(data: T, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    statusText: status === 200 ? 'OK' : 'Error',
    headers: new Headers({
      'Content-Type': 'application/json',
      'X-JWS-SIGNATURE': 'eyJhbGciOiJSUzI1NiJ9..mockSignature',
    }),
    json: async () => data,
    text: async () => JSON.stringify(data),
  } as Response;
}

// Mock API response headers
export function createMockResponseHeader() {
  return {
    requestId: 'test-request-id',
    sendDate: new Date().toISOString(),
    isCallback: false,
  };
}

// Sample test data based on Pekao API documentation
export const testData = {
  // Account numbers in IBAN format
  accountNumber: 'PL61109010140000071219812874',
  accountNumber2: 'PL12345678901234567890123456',

  // Token data
  accessToken: 'eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.test-access-token',
  refreshToken: 'eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.test-refresh-token',
  authorizationCode: 'test-authorization-code-12345',

  // Consent ID
  consentId: 'consent-12345-abcde',

  // Payment IDs
  paymentId: 'payment-67890-fghij',
  recurringPaymentId: 'recurring-11111-klmno',
  bundleId: 'bundle-22222-pqrst',

  // Transfer data
  domesticTransfer: {
    recipient: {
      accountNumber: 'PL12345678901234567890123456',
      name: 'Jan Kowalski',
      address: ['ul. Testowa 123', '00-001 Warszawa'],
    },
    sender: {
      accountNumber: 'PL61109010140000071219812874',
      name: 'Anna Nowak',
    },
    transferData: {
      amount: '100.00',
      currency: 'PLN',
      description: 'Test transfer',
    },
  },

  // Tax transfer data
  taxTransfer: {
    recipient: {
      accountNumber: 'PL12345678901234567890123456',
      name: 'Urząd Skarbowy',
    },
    transferData: {
      amount: '500.00',
      currency: 'PLN',
    },
    usInfo: {
      payerInfo: {
        nip: '1234567890',
        payerName: 'Test Company Sp. z o.o.',
      },
      formCode: 'PIT-37',
      periodId: '24M01',
      periodType: 'M',
      year: '2024',
      obligationId: '',
    },
  },

  // EEA transfer data
  eeaTransfer: {
    recipient: {
      accountNumber: 'DE89370400440532013000',
      name: 'Hans Müller',
      address: ['Hauptstraße 1', '10115 Berlin'],
      countryCode: 'DEU',
    },
    transferData: {
      amount: '250.00',
      currency: 'EUR',
      description: 'SEPA transfer test',
    },
    system: 'SEPA',
  },

  // Non-EEA transfer data
  nonEeaTransfer: {
    recipient: {
      accountNumber: 'US12345678901234567890',
      name: 'John Smith',
      address: ['123 Main St', 'New York, NY 10001'],
      countryCode: 'USA',
    },
    recipientBank: {
      bicOrSwift: 'CHASUS33',
      name: 'JPMorgan Chase Bank',
      address: ['383 Madison Ave', 'New York, NY'],
      countryCode: 'USA',
    },
    transferData: {
      amount: '1000.00',
      currency: 'USD',
      description: 'International transfer test',
    },
    transferCharges: 'SHA',
    system: 'SWIFT',
  },
};

// Mock scope details for authorization
export const mockScopeDetails = {
  ais: {
    scopeGroupType: 'ais' as const,
    consentId: testData.consentId,
    scopeTimeLimit: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
    throttlingPolicy: 'psd2Regulatory' as const,
    privilegeList: [
      {
        accountNumber: testData.accountNumber,
        'ais:getAccount': { scopeUsageLimit: 'multiple' as const },
        'ais:getTransactionsDone': {
          scopeUsageLimit: 'multiple' as const,
          maxAllowedHistoryLong: 90,
        },
        'ais:getHolds': {
          scopeUsageLimit: 'multiple' as const,
          maxAllowedHistoryLong: 90,
        },
      },
    ],
  },
  aisAccounts: {
    scopeGroupType: 'ais-accounts' as const,
    consentId: testData.consentId,
    scopeTimeLimit: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
    throttlingPolicy: 'psd2Regulatory' as const,
    privilegeList: [
      {
        'ais-accounts:getAccounts': { scopeUsageLimit: 'single' as const },
      },
    ],
  },
  pis: {
    scopeGroupType: 'pis' as const,
    consentId: testData.consentId,
    scopeTimeLimit: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    throttlingPolicy: 'psd2Regulatory' as const,
    privilegeList: [
      {
        'pis:domestic': { scopeUsageLimit: 'single' as const },
        'pis:getPayment': { scopeUsageLimit: 'single' as const },
      },
    ],
  },
};

// Setup global mocks
export function setupMocks() {
  // Mock fs module for certificate loading
  vi.mock('fs/promises', () => ({
    readFile: vi.fn().mockImplementation((path: string) => {
      if (path.includes('certificate')) {
        return Promise.resolve(mockCertificatePem);
      }
      if (path.includes('private-key') || path.includes('key')) {
        return Promise.resolve(mockPrivateKeyPem);
      }
      return Promise.reject(new Error(`File not found: ${path}`));
    }),
  }));

  // Mock environment variables
  Object.entries(mockEnv).forEach(([key, value]) => {
    process.env[key] = value;
  });
}

// Cleanup mocks
export function cleanupMocks() {
  vi.restoreAllMocks();
  Object.keys(mockEnv).forEach((key) => {
    delete process.env[key];
  });
}
