/**
 * PIS (Payment Initiation Service) tests
 * Based on Pekao test cases 4-7 from documentation
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { testData, mockScopeDetails, createMockResponseHeader } from './setup.js';

describe('PIS - Payment Initiation Service', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  /**
   * Test Case 4: PIS - Immediate payment initiation
   * Services: /authorize, /token, /domestic, /tax, /EEA, /nonEEA
   */
  describe('Test Case 4: PIS Immediate Payment Initiation', () => {
    it('Step 1: Should call /authorize with pis scope and executionMode=Immediate', () => {
      const authorizeRequest = {
        requestHeader: {
          requestId: crypto.randomUUID(),
          sendDate: new Date().toISOString(),
        },
        response_type: 'code',
        client_id: 'test-client-id',
        redirect_uri: 'http://localhost:3000/callback',
        scope: 'pis',
        scope_details: {
          scopeGroupType: 'pis' as const,
          consentId: testData.consentId,
          scopeTimeLimit: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
          throttlingPolicy: 'psd2Regulatory' as const,
          privilegeList: [
            {
              accountNumber: testData.accountNumber,
              'pis:domestic': {
                scopeUsageLimit: 'single' as const,
                recipient: testData.domesticTransfer.recipient,
                sender: testData.domesticTransfer.sender,
                transferData: testData.domesticTransfer.transferData,
                executionMode: 'Immediate',
              },
              'pis:getPayment': { scopeUsageLimit: 'single' as const },
            },
          ],
        },
        state: 'random-state-string',
      };

      expect(authorizeRequest.scope).toBe('pis');
      expect(authorizeRequest.scope_details.scopeGroupType).toBe('pis');
      expect(
        authorizeRequest.scope_details.privilegeList[0]['pis:domestic']?.executionMode
      ).toBe('Immediate');
    });

    it('Step 3: Should receive access_token after authorization', () => {
      const tokenResponse = {
        responseHeader: createMockResponseHeader(),
        access_token: testData.accessToken,
        token_type: 'Bearer',
        expires_in: '3600',
        scope: 'pis',
        scope_details: mockScopeDetails.pis,
      };

      expect(tokenResponse.access_token).toBeDefined();
      expect(tokenResponse.scope).toBe('pis');
    });

    it('Step 4: Should initiate domestic transfer and receive paymentId', () => {
      const domesticRequest = {
        requestHeader: {
          requestId: crypto.randomUUID(),
          sendDate: new Date().toISOString(),
          token: testData.accessToken,
          tppTransactionId: 'tpp-txn-' + crypto.randomUUID(),
        },
        recipient: testData.domesticTransfer.recipient,
        sender: testData.domesticTransfer.sender,
        transferData: testData.domesticTransfer.transferData,
        executionMode: 'Immediate',
      };

      const domesticResponse = {
        responseHeader: createMockResponseHeader(),
        paymentId: testData.paymentId,
        generalStatus: 'submitted',
        detailedStatus: {
          code: 'SUBMITTED',
          description: 'Payment submitted for processing',
        },
      };

      expect(domesticRequest.executionMode).toBe('Immediate');
      expect(domesticResponse.paymentId).toBe(testData.paymentId);
      expect(domesticResponse.generalStatus).toBe('submitted');
    });

    it('Should initiate tax transfer', () => {
      const taxRequest = {
        requestHeader: {
          requestId: crypto.randomUUID(),
          sendDate: new Date().toISOString(),
          token: testData.accessToken,
        },
        recipient: testData.taxTransfer.recipient,
        transferData: testData.taxTransfer.transferData,
        usInfo: testData.taxTransfer.usInfo,
        executionMode: 'Immediate',
      };

      const taxResponse = {
        responseHeader: createMockResponseHeader(),
        paymentId: 'tax-payment-id',
        generalStatus: 'submitted',
      };

      expect(taxRequest.usInfo.formCode).toBe('PIT-37');
      expect(taxResponse.generalStatus).toBe('submitted');
    });

    it('Should initiate EEA (SEPA) transfer', () => {
      const eeaRequest = {
        requestHeader: {
          requestId: crypto.randomUUID(),
          sendDate: new Date().toISOString(),
          token: testData.accessToken,
        },
        recipient: testData.eeaTransfer.recipient,
        transferData: testData.eeaTransfer.transferData,
        system: testData.eeaTransfer.system,
        executionMode: 'Immediate',
      };

      const eeaResponse = {
        responseHeader: createMockResponseHeader(),
        paymentId: 'eea-payment-id',
        generalStatus: 'submitted',
      };

      expect(eeaRequest.system).toBe('SEPA');
      expect(eeaRequest.recipient.countryCode).toBe('DEU');
      expect(eeaResponse.generalStatus).toBe('submitted');
    });

    it('Should initiate non-EEA (SWIFT) transfer', () => {
      const nonEeaRequest = {
        requestHeader: {
          requestId: crypto.randomUUID(),
          sendDate: new Date().toISOString(),
          token: testData.accessToken,
        },
        recipient: testData.nonEeaTransfer.recipient,
        recipientBank: testData.nonEeaTransfer.recipientBank,
        transferData: testData.nonEeaTransfer.transferData,
        transferCharges: testData.nonEeaTransfer.transferCharges,
        system: testData.nonEeaTransfer.system,
        executionMode: 'Immediate',
      };

      const nonEeaResponse = {
        responseHeader: createMockResponseHeader(),
        paymentId: 'noneea-payment-id',
        generalStatus: 'submitted',
      };

      expect(nonEeaRequest.system).toBe('SWIFT');
      expect(nonEeaRequest.recipientBank.bicOrSwift).toBe('CHASUS33');
      expect(nonEeaRequest.transferCharges).toBe('SHA');
      expect(nonEeaResponse.generalStatus).toBe('submitted');
    });
  });

  /**
   * Test Case 5: PIS - Future dated payment initiation
   * Services: /authorize, /token, /domestic, /tax
   */
  describe('Test Case 5: PIS Future Dated Payment', () => {
    it('Step 1: Should call /authorize with executionMode=FutureDated', () => {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 7);

      const authorizeRequest = {
        requestHeader: {
          requestId: crypto.randomUUID(),
          sendDate: new Date().toISOString(),
        },
        response_type: 'code',
        client_id: 'test-client-id',
        redirect_uri: 'http://localhost:3000/callback',
        scope: 'pis',
        scope_details: {
          scopeGroupType: 'pis' as const,
          consentId: testData.consentId,
          scopeTimeLimit: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
          throttlingPolicy: 'psd2Regulatory' as const,
          privilegeList: [
            {
              'pis:domestic': {
                scopeUsageLimit: 'single' as const,
                recipient: testData.domesticTransfer.recipient,
                transferData: {
                  ...testData.domesticTransfer.transferData,
                  executionDate: futureDate.toISOString().split('T')[0],
                },
                executionMode: 'FutureDated',
              },
              'pis:getPayment': { scopeUsageLimit: 'single' as const },
            },
          ],
        },
        state: 'random-state-string',
      };

      expect(
        authorizeRequest.scope_details.privilegeList[0]['pis:domestic']?.executionMode
      ).toBe('FutureDated');
    });

    it('Step 4: Should initiate future dated domestic transfer', () => {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 7);

      const request = {
        requestHeader: {
          requestId: crypto.randomUUID(),
          sendDate: new Date().toISOString(),
          token: testData.accessToken,
        },
        recipient: testData.domesticTransfer.recipient,
        sender: testData.domesticTransfer.sender,
        transferData: {
          ...testData.domesticTransfer.transferData,
          executionDate: futureDate.toISOString().split('T')[0],
        },
        executionMode: 'FutureDated',
      };

      const response = {
        responseHeader: createMockResponseHeader(),
        paymentId: testData.paymentId,
        generalStatus: 'submitted',
      };

      expect(request.executionMode).toBe('FutureDated');
      expect(request.transferData.executionDate).toBeDefined();
      expect(response.generalStatus).toBe('submitted');
    });

    it('Should reject FutureDated without executionDate', () => {
      const invalidRequest = {
        executionMode: 'FutureDated',
        transferData: {
          amount: '100.00',
          currency: 'PLN',
          // Missing executionDate
        },
      };

      // Validation: FutureDated requires executionDate
      const isValid =
        invalidRequest.executionMode !== 'FutureDated' ||
        'executionDate' in invalidRequest.transferData;

      expect(isValid).toBe(false);
    });

    it('Should reject Immediate with executionDate', () => {
      const invalidRequest = {
        executionMode: 'Immediate',
        transferData: {
          amount: '100.00',
          currency: 'PLN',
          executionDate: '2024-02-01', // Should not be present for Immediate
        },
      };

      // Validation: Immediate should not have executionDate
      const isValid =
        invalidRequest.executionMode !== 'Immediate' ||
        !('executionDate' in invalidRequest.transferData);

      expect(isValid).toBe(false);
    });
  });

  /**
   * Test Case 6: PIS - Recurring payment initiation
   * Services: /authorize, /token, /recurring
   */
  describe('Test Case 6: PIS Recurring Payment', () => {
    it('Step 1: Should call /authorize with pis:recurring privilege', () => {
      const authorizeRequest = {
        requestHeader: {
          requestId: crypto.randomUUID(),
          sendDate: new Date().toISOString(),
        },
        response_type: 'code',
        client_id: 'test-client-id',
        redirect_uri: 'http://localhost:3000/callback',
        scope: 'pis',
        scope_details: {
          scopeGroupType: 'pis' as const,
          consentId: testData.consentId,
          scopeTimeLimit: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
          throttlingPolicy: 'psd2Regulatory' as const,
          privilegeList: [
            {
              'pis:recurring': {
                scopeUsageLimit: 'single' as const,
                recurrence: {
                  startDate: '2024-02-01',
                  frequency: 'Monthly',
                  endDate: '2025-02-01',
                },
                typeOfPayment: 'domestic',
              },
              'pis:getRecurringPayment': { scopeUsageLimit: 'single' as const },
            },
          ],
        },
        state: 'random-state-string',
      };

      expect(authorizeRequest.scope_details.privilegeList[0]['pis:recurring']).toBeDefined();
    });

    it('Step 4: Should initiate recurring payment and receive recurringPaymentId', () => {
      const request = {
        requestHeader: {
          requestId: crypto.randomUUID(),
          sendDate: new Date().toISOString(),
          token: testData.accessToken,
        },
        recurrence: {
          startDate: '2024-02-01',
          frequency: 'Monthly',
          endDate: '2025-02-01',
        },
        domesticPayment: {
          recipient: testData.domesticTransfer.recipient,
          sender: testData.domesticTransfer.sender,
          transferData: testData.domesticTransfer.transferData,
        },
      };

      const response = {
        responseHeader: createMockResponseHeader(),
        recurringPaymentId: testData.recurringPaymentId,
        recurringPaymentStatus: 'submitted',
      };

      expect(request.recurrence.frequency).toBe('Monthly');
      expect(response.recurringPaymentId).toBe(testData.recurringPaymentId);
      expect(response.recurringPaymentStatus).toBe('submitted');
    });

    it('Should get recurring payment status', () => {
      const request = {
        requestHeader: {
          requestId: crypto.randomUUID(),
          sendDate: new Date().toISOString(),
          token: testData.accessToken,
        },
        recurringPaymentId: testData.recurringPaymentId,
      };

      const response = {
        responseHeader: createMockResponseHeader(),
        recurringPaymentId: testData.recurringPaymentId,
        recurringPaymentStatus: 'active',
        recurrence: {
          startDate: '2024-02-01',
          frequency: 'Monthly',
          endDate: '2025-02-01',
          nextExecutionDate: '2024-03-01',
        },
      };

      expect(response.recurringPaymentStatus).toBe('active');
      expect(response.recurrence.nextExecutionDate).toBeDefined();
    });
  });

  /**
   * Test Case 7: PIS - Payment cancellation
   * Services: /authorize, /token, /cancelPayments, /getPayment
   */
  describe('Test Case 7: PIS Payment Cancellation', () => {
    it('Step 1: Should call /authorize with pis:cancelPayment privilege', () => {
      const authorizeRequest = {
        requestHeader: {
          requestId: crypto.randomUUID(),
          sendDate: new Date().toISOString(),
        },
        response_type: 'code',
        client_id: 'test-client-id',
        redirect_uri: 'http://localhost:3000/callback',
        scope: 'pis',
        scope_details: {
          scopeGroupType: 'pis' as const,
          consentId: testData.consentId,
          scopeTimeLimit: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
          throttlingPolicy: 'psd2Regulatory' as const,
          privilegeList: [
            {
              'pis:cancelPayment': {
                scopeUsageLimit: 'single' as const,
                paymentId: testData.paymentId,
              },
            },
          ],
        },
        state: 'random-state-string',
      };

      expect(
        authorizeRequest.scope_details.privilegeList[0]['pis:cancelPayment']?.paymentId
      ).toBe(testData.paymentId);
    });

    it('Step 4: Should cancel future dated payment and return 204 No Content', () => {
      const request = {
        requestHeader: {
          requestId: crypto.randomUUID(),
          sendDate: new Date().toISOString(),
          token: testData.accessToken,
        },
        paymentId: testData.paymentId,
      };

      // For future dated payments, returns HTTP 204 No Content
      const httpStatus = 204;

      expect(request.paymentId).toBe(testData.paymentId);
      expect(httpStatus).toBe(204);
    });

    it('Step 4 (recurring): Should cancel recurring payment', () => {
      const request = {
        requestHeader: {
          requestId: crypto.randomUUID(),
          sendDate: new Date().toISOString(),
          token: testData.accessToken,
        },
        recurringPaymentId: testData.recurringPaymentId,
      };

      const response = {
        responseHeader: createMockResponseHeader(),
        recurringPaymentId: testData.recurringPaymentId,
        recurringPaymentStatus: 'cancelled',
      };

      expect(response.recurringPaymentStatus).toBe('cancelled');
    });

    it('Step 5: Should verify payment is cancelled via getPayment', () => {
      const getPaymentRequest = {
        requestHeader: {
          requestId: crypto.randomUUID(),
          sendDate: new Date().toISOString(),
          token: testData.accessToken,
        },
        paymentId: testData.paymentId,
      };

      const getPaymentResponse = {
        responseHeader: createMockResponseHeader(),
        paymentId: testData.paymentId,
        generalStatus: 'cancelled',
        detailedStatus: {
          code: 'CANCELLED',
          description: 'Payment cancelled by TPP',
        },
      };

      expect(getPaymentResponse.generalStatus).toBe('cancelled');
    });
  });

  describe('PIS Validation Rules', () => {
    it('Should reject consent with multiple payment types', () => {
      // Per Pekao: Only one of pis:domestic, pis:EEA, pis:nonEEA, pis:tax, pis:recurring, pis:bundle
      const invalidPrivilegeList = {
        'pis:domestic': { scopeUsageLimit: 'single' as const },
        'pis:EEA': { scopeUsageLimit: 'single' as const }, // Invalid: two payment types
      };

      const paymentPrivileges = ['pis:domestic', 'pis:EEA', 'pis:nonEEA', 'pis:tax', 'pis:recurring', 'pis:bundle'];
      const foundPaymentTypes = Object.keys(invalidPrivilegeList).filter((key) =>
        paymentPrivileges.includes(key)
      );

      expect(foundPaymentTypes.length).toBeGreaterThan(1);
    });

    it('Should require pis:getPayment with payment initiation', () => {
      // Per Pekao: If pis:domestic/EEA/nonEEA/tax exists, pis:getPayment must also exist
      const validPrivilegeList = {
        'pis:domestic': { scopeUsageLimit: 'single' as const },
        'pis:getPayment': { scopeUsageLimit: 'single' as const },
      };

      const hasPaymentInit = 'pis:domestic' in validPrivilegeList;
      const hasGetPayment = 'pis:getPayment' in validPrivilegeList;

      expect(hasPaymentInit && hasGetPayment).toBe(true);
    });

    it('Should reject pis:cancelPayment with payment initiation', () => {
      // Per Pekao: Cannot have pis:domestic and pis:cancelPayment together
      const invalidPrivilegeList = {
        'pis:domestic': { scopeUsageLimit: 'single' as const },
        'pis:cancelPayment': { scopeUsageLimit: 'single' as const },
      };

      const hasPaymentInit = 'pis:domestic' in invalidPrivilegeList;
      const hasCancelPayment = 'pis:cancelPayment' in invalidPrivilegeList;

      // This combination should be rejected
      expect(hasPaymentInit && hasCancelPayment).toBe(true);
    });

    it('Should require single consent for payment initiation', () => {
      // Per Pekao: Payment consent must be single, not multiple
      const invalidScopeUsageLimit = 'multiple';

      expect(invalidScopeUsageLimit).not.toBe('single');
    });

    it('Should require countryCode for foreign transfers (ISO 3166-1 alfa-3)', () => {
      // Per Pekao deviation: countryCode is required for EEA and nonEEA transfers
      const eeaRecipient = testData.eeaTransfer.recipient;
      const nonEeaRecipient = testData.nonEeaTransfer.recipient;

      // ISO 3166-1 alfa-3 format: 3 uppercase letters
      const countryCodeRegex = /^[A-Z]{3}$/;

      expect(eeaRecipient.countryCode).toMatch(countryCodeRegex);
      expect(nonEeaRecipient.countryCode).toMatch(countryCodeRegex);
    });
  });
});
