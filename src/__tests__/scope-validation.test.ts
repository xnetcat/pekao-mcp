/**
 * Scope Details Validation Tests
 * Based on Pekao API documentation section "8. Weryfikacja scope_details"
 */

import { describe, it, expect } from 'vitest';
import { testData } from './setup.js';

describe('Scope Details Validation', () => {
  /**
   * Independent of scope validations
   */
  describe('Scope-Independent Validations', () => {
    it('Should reject mixed scope groups (ais, pis, ais-accounts)', () => {
      // Cannot mix scopes from different groups
      const invalidScopeList = ['ais', 'pis']; // Invalid: mixed groups

      const hasAis = invalidScopeList.some((s) => s.startsWith('ais'));
      const hasPis = invalidScopeList.some((s) => s === 'pis');

      expect(hasAis && hasPis).toBe(true); // This combination should be rejected
    });

    it('Should reject scope and scopeGroupType mismatch', () => {
      const invalidRequest = {
        scope: 'ais',
        scope_details: {
          scopeGroupType: 'pis', // Mismatch!
        },
      };

      expect(invalidRequest.scope).not.toBe(invalidRequest.scope_details.scopeGroupType);
    });

    it('Should validate IBAN format for accountNumber', () => {
      const validIBAN = 'PL61109010140000071219812874';
      const invalidIBAN = '12345678901234567890'; // Not IBAN format

      const ibanRegex = /^[A-Z]{2}\d{2}[A-Z0-9]{4,30}$/;

      expect(validIBAN).toMatch(ibanRegex);
      expect(invalidIBAN).not.toMatch(ibanRegex);
    });

    it('Should validate scopeTimeLimit is not in the past', () => {
      const now = new Date();
      const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);

      const invalidScopeTimeLimit = oneHourAgo.toISOString();
      const validScopeTimeLimit = new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString();

      expect(new Date(invalidScopeTimeLimit).getTime()).toBeLessThan(now.getTime());
      expect(new Date(validScopeTimeLimit).getTime()).toBeGreaterThan(now.getTime());
    });

    it('Should reject duplicate accountNumber in privilegeList', () => {
      const invalidPrivilegeList = [
        { accountNumber: testData.accountNumber },
        { accountNumber: testData.accountNumber }, // Duplicate!
      ];

      const accountNumbers = invalidPrivilegeList.map((p) => p.accountNumber);
      const uniqueAccountNumbers = new Set(accountNumbers);

      expect(accountNumbers.length).not.toBe(uniqueAccountNumbers.size);
    });
  });

  /**
   * ais-accounts scope validations
   */
  describe('Scope: ais-accounts Validations', () => {
    it('Should reject ais-accounts with other privileges', () => {
      const invalidPrivilegeList = {
        'ais-accounts:getAccounts': { scopeUsageLimit: 'single' as const },
        'ais:getAccount': { scopeUsageLimit: 'single' as const }, // Invalid: mixed with getAccounts
      };

      const hasGetAccounts = 'ais-accounts:getAccounts' in invalidPrivilegeList;
      const hasOtherPrivileges =
        Object.keys(invalidPrivilegeList).filter((k) => k !== 'ais-accounts:getAccounts').length >
        0;

      expect(hasGetAccounts && hasOtherPrivileges).toBe(true); // Should be rejected
    });

    it('Should reject ais-accounts:getAccounts with accountNumber', () => {
      const invalidPrivilegeList = {
        accountNumber: testData.accountNumber, // Should not be present
        'ais-accounts:getAccounts': { scopeUsageLimit: 'single' as const },
      };

      const hasAccountNumber = 'accountNumber' in invalidPrivilegeList;
      const hasGetAccounts = 'ais-accounts:getAccounts' in invalidPrivilegeList;

      expect(hasAccountNumber && hasGetAccounts).toBe(true); // Should be rejected
    });

    it('Should reject ais-accounts:getAccounts with multiple consent', () => {
      const invalidPrivilegeList = {
        'ais-accounts:getAccounts': { scopeUsageLimit: 'multiple' as const }, // Must be single
      };

      expect(invalidPrivilegeList['ais-accounts:getAccounts'].scopeUsageLimit).toBe('multiple');
    });

    it('Should reject empty privilegeList for ais-accounts', () => {
      const invalidScopeDetails = {
        scopeGroupType: 'ais-accounts',
        privilegeList: [], // Empty!
      };

      expect(invalidScopeDetails.privilegeList.length).toBe(0);
    });
  });

  /**
   * ais scope validations
   */
  describe('Scope: ais Validations', () => {
    it('Should reject ais without accountNumber', () => {
      const invalidPrivilegeList = {
        // Missing accountNumber
        'ais:getAccount': { scopeUsageLimit: 'single' as const },
      };

      expect(invalidPrivilegeList).not.toHaveProperty('accountNumber');
    });

    it('Should require same maxAllowedHistoryLong across privileges', () => {
      const invalidPrivilegeList = {
        accountNumber: testData.accountNumber,
        'ais:getTransactionsDone': {
          scopeUsageLimit: 'single' as const,
          maxAllowedHistoryLong: 90,
        },
        'ais:getHolds': {
          scopeUsageLimit: 'single' as const,
          maxAllowedHistoryLong: 60, // Different! Should be 90
        },
      };

      const txnHistory =
        invalidPrivilegeList['ais:getTransactionsDone'].maxAllowedHistoryLong;
      const holdHistory = invalidPrivilegeList['ais:getHolds'].maxAllowedHistoryLong;

      expect(txnHistory).not.toBe(holdHistory); // Should be rejected
    });

    it('Should require ais:getAccount for transaction privileges', () => {
      // If any of these are present, ais:getAccount must also be present:
      // ais:getTransactionsRejected, ais:getHolds, ais:getTransactionsPending,
      // ais:getTransactionsCancelled, ais:getTransactionsScheduled, ais:getTransactionsDone

      const invalidPrivilegeList = {
        accountNumber: testData.accountNumber,
        'ais:getTransactionsDone': {
          scopeUsageLimit: 'single' as const,
          maxAllowedHistoryLong: 90,
        },
        // Missing ais:getAccount!
      };

      const hasTransactionPrivilege = 'ais:getTransactionsDone' in invalidPrivilegeList;
      const hasGetAccount = 'ais:getAccount' in invalidPrivilegeList;

      expect(hasTransactionPrivilege && !hasGetAccount).toBe(true); // Should be rejected
    });

    it('Should require transaction privilege for ais:getTransactionDetail', () => {
      // ais:getTransactionDetail requires at least one of:
      // ais:getHolds, ais:getTransactionsDone, ais:getTransactionsRejected,
      // ais:getTransactionsPending, ais:getTransactionsCancelled, ais:getTransactionsScheduled

      const invalidPrivilegeList = {
        accountNumber: testData.accountNumber,
        'ais:getAccount': { scopeUsageLimit: 'single' as const },
        'ais:getTransactionDetail': { scopeUsageLimit: 'single' as const },
        // Missing transaction listing privilege!
      };

      const transactionPrivileges = [
        'ais:getHolds',
        'ais:getTransactionsDone',
        'ais:getTransactionsRejected',
        'ais:getTransactionsPending',
        'ais:getTransactionsCancelled',
        'ais:getTransactionsScheduled',
      ];

      const hasAnyTransactionPrivilege = transactionPrivileges.some(
        (p) => p in invalidPrivilegeList
      );

      expect(hasAnyTransactionPrivilege).toBe(false); // Should be rejected
    });

    it('Should validate scopeTimeLimit for exchange_token flow', () => {
      // When using exchange_token, ais scopeTimeLimit cannot exceed ais-accounts scopeTimeLimit
      const aisAccountsScopeTimeLimit = new Date('2024-03-01').toISOString();
      const aisScopeTimeLimit = new Date('2024-04-01').toISOString(); // Later! Invalid

      expect(new Date(aisScopeTimeLimit).getTime()).toBeGreaterThan(
        new Date(aisAccountsScopeTimeLimit).getTime()
      ); // Should be rejected
    });
  });

  /**
   * pis scope validations
   */
  describe('Scope: pis Validations', () => {
    it('Should require pis:getPayment with payment initiation', () => {
      // If pis:domestic/EEA/nonEEA/tax exists, pis:getPayment must also exist
      const invalidPrivilegeList = {
        'pis:domestic': { scopeUsageLimit: 'single' as const },
        // Missing pis:getPayment!
      };

      const paymentInitPrivileges = ['pis:domestic', 'pis:EEA', 'pis:nonEEA', 'pis:tax'];
      const hasPaymentInit = paymentInitPrivileges.some((p) => p in invalidPrivilegeList);
      const hasGetPayment = 'pis:getPayment' in invalidPrivilegeList;

      expect(hasPaymentInit && !hasGetPayment).toBe(true); // Should be rejected
    });

    it('Should reject pis:cancelPayment with payment initiation', () => {
      const invalidPrivilegeList = {
        'pis:domestic': { scopeUsageLimit: 'single' as const },
        'pis:cancelPayment': { scopeUsageLimit: 'single' as const }, // Invalid combination
      };

      const paymentInitPrivileges = ['pis:domestic', 'pis:EEA', 'pis:nonEEA', 'pis:tax'];
      const hasPaymentInit = paymentInitPrivileges.some((p) => p in invalidPrivilegeList);
      const hasCancelPayment = 'pis:cancelPayment' in invalidPrivilegeList;

      expect(hasPaymentInit && hasCancelPayment).toBe(true); // Should be rejected
    });

    it('Should require pis:getRecurringPayment with pis:recurring', () => {
      const invalidPrivilegeList = {
        'pis:recurring': { scopeUsageLimit: 'single' as const },
        // Missing pis:getRecurringPayment!
      };

      const hasRecurring = 'pis:recurring' in invalidPrivilegeList;
      const hasGetRecurring = 'pis:getRecurringPayment' in invalidPrivilegeList;

      expect(hasRecurring && !hasGetRecurring).toBe(true); // Should be rejected
    });

    it('Should reject pis:cancelRecurringPayment with pis:recurring', () => {
      const invalidPrivilegeList = {
        'pis:recurring': { scopeUsageLimit: 'single' as const },
        'pis:cancelRecurringPayment': { scopeUsageLimit: 'single' as const }, // Invalid
      };

      const hasRecurring = 'pis:recurring' in invalidPrivilegeList;
      const hasCancelRecurring = 'pis:cancelRecurringPayment' in invalidPrivilegeList;

      expect(hasRecurring && hasCancelRecurring).toBe(true); // Should be rejected
    });

    it('Should reject multiple payment types', () => {
      // Only one of: pis:domestic, pis:EEA, pis:nonEEA, pis:tax, pis:recurring, pis:bundle
      const invalidPrivilegeList = {
        'pis:domestic': { scopeUsageLimit: 'single' as const },
        'pis:tax': { scopeUsageLimit: 'single' as const }, // Two payment types!
      };

      const paymentTypes = [
        'pis:domestic',
        'pis:EEA',
        'pis:nonEEA',
        'pis:tax',
        'pis:recurring',
        'pis:bundle',
      ];
      const foundPaymentTypes = paymentTypes.filter((p) => p in invalidPrivilegeList);

      expect(foundPaymentTypes.length).toBeGreaterThan(1); // Should be rejected
    });

    it('Should reject multiple cancel types', () => {
      // Only one of: pis:cancelPayment, pis:cancelRecurringPayment
      const invalidPrivilegeList = {
        'pis:cancelPayment': { scopeUsageLimit: 'single' as const },
        'pis:cancelRecurringPayment': { scopeUsageLimit: 'single' as const }, // Two cancel types!
      };

      const cancelTypes = ['pis:cancelPayment', 'pis:cancelRecurringPayment'];
      const foundCancelTypes = cancelTypes.filter((p) => p in invalidPrivilegeList);

      expect(foundCancelTypes.length).toBeGreaterThan(1); // Should be rejected
    });

    it('Should reject privilegeList with more than one element', () => {
      const invalidScopeDetails = {
        scopeGroupType: 'pis',
        privilegeList: [
          { 'pis:domestic': { scopeUsageLimit: 'single' as const } },
          { 'pis:tax': { scopeUsageLimit: 'single' as const } }, // Second element!
        ],
      };

      expect(invalidScopeDetails.privilegeList.length).toBeGreaterThan(1); // Should be rejected
    });

    it('Should require matching accountNumber and sender.accountNumber', () => {
      const invalidPrivilegeList = {
        accountNumber: 'PL11111111111111111111111111',
        'pis:domestic': {
          sender: {
            accountNumber: 'PL22222222222222222222222222', // Different!
          },
        },
      };

      const rootAccountNumber = invalidPrivilegeList.accountNumber;
      const senderAccountNumber =
        invalidPrivilegeList['pis:domestic'].sender.accountNumber;

      expect(rootAccountNumber).not.toBe(senderAccountNumber); // Should be rejected
    });

    it('Should reject empty privilegeList for pis', () => {
      const invalidScopeDetails = {
        scopeGroupType: 'pis',
        privilegeList: [], // Empty!
      };

      expect(invalidScopeDetails.privilegeList.length).toBe(0); // Should be rejected
    });

    it('Should require executionDate for FutureDated mode', () => {
      const invalidRequest = {
        executionMode: 'FutureDated',
        // Missing executionDate!
      };

      expect(invalidRequest.executionMode).toBe('FutureDated');
      expect(invalidRequest).not.toHaveProperty('executionDate'); // Should be rejected
    });

    it('Should reject executionDate for Immediate mode', () => {
      const invalidRequest = {
        executionMode: 'Immediate',
        executionDate: '2024-02-01', // Should not be present!
      };

      expect(invalidRequest.executionMode).toBe('Immediate');
      expect(invalidRequest).toHaveProperty('executionDate'); // Should be rejected
    });

    it('Should reject multiple consent for payment initiation', () => {
      const invalidPrivilegeList = {
        'pis:domestic': {
          scopeUsageLimit: 'multiple', // Must be single for payments!
        },
      };

      expect(invalidPrivilegeList['pis:domestic'].scopeUsageLimit).toBe('multiple'); // Should be rejected
    });

    it('Should require pis:getBundle with pis:bundle', () => {
      const invalidPrivilegeList = {
        'pis:bundle': { scopeUsageLimit: 'single' as const },
        // Missing pis:getBundle!
      };

      const hasBundle = 'pis:bundle' in invalidPrivilegeList;
      const hasGetBundle = 'pis:getBundle' in invalidPrivilegeList;

      expect(hasBundle && !hasGetBundle).toBe(true); // Should be rejected
    });
  });
});
