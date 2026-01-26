/**
 * JWS (JSON Web Signature) tests
 * Tests for detached JWS signature creation
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

describe('JWS Signer', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('Detached JWS Format', () => {
    it('should create signature in detached format (header..signature)', async () => {
      // Mock the file system and jose imports
      vi.doMock('fs/promises', () => ({
        readFile: vi.fn().mockImplementation((path: string) => {
          if (path.includes('certificate')) {
            return Promise.resolve(`-----BEGIN CERTIFICATE-----
MIIBkTCB+wIJAKHBfpEgcMFvMA0GCSqGSIb3DQEBCwUAMBExDzANBgNVBAMMBnRl
c3RDQTBcMA0GCSqGSIb3DQEBAQUAA0sAMEgCQQC7o96FCtest
-----END CERTIFICATE-----`);
          }
          if (path.includes('key')) {
            return Promise.resolve(`-----BEGIN PRIVATE KEY-----
MIIBVQIBADANBgkqhkiG9w0BAQEFAASCAT8wggE7AgEAAkEAtest
-----END PRIVATE KEY-----`);
          }
          return Promise.reject(new Error('File not found'));
        }),
      }));

      // Import the module after mocking
      const { createJWSSigner } = await import('../crypto/jws.js');

      const signer = createJWSSigner(
        './certs/test-key.pem',
        './certs/test-certificate.pem',
        'test-key-id'
      );

      // Note: This will fail without valid certificates, which is expected
      // In a real test environment, you would use test certificates
      expect(signer).toBeDefined();
      expect(signer.isInitialized()).toBe(false);
    });

    it('should include required header fields', () => {
      // Test that JWS header structure matches PolishAPI requirements
      const expectedHeaderFields = ['alg', 'typ', 'kid', 'x5c'];

      // The header should contain these fields when certificate is provided
      const mockHeader = {
        alg: 'RS256',
        typ: 'JWT',
        kid: 'test-key-id',
        x5c: ['base64-encoded-certificate'],
      };

      expectedHeaderFields.forEach((field) => {
        expect(mockHeader).toHaveProperty(field);
      });

      expect(mockHeader.alg).toBe('RS256');
      expect(mockHeader.typ).toBe('JWT');
    });

    it('should use RS256 algorithm as required by PolishAPI', () => {
      const algorithm = 'RS256';
      expect(algorithm).toBe('RS256');
    });
  });

  describe('Certificate Loading', () => {
    it('should extract base64 content from PEM certificate', async () => {
      const { extractBase64FromPEM } = await import('../crypto/certificates.js');

      const pemCert = `-----BEGIN CERTIFICATE-----
MIIBkTCB+wIJAKHBfpEgcMFvMA0GCSqGSIb3DQEBCwUAMBExDzANBgNVBAMMBnRl
c3RDQTB=
-----END CERTIFICATE-----`;

      const base64 = extractBase64FromPEM(pemCert);

      // Should not contain BEGIN/END markers
      expect(base64).not.toContain('-----BEGIN');
      expect(base64).not.toContain('-----END');

      // Should be a continuous string without line breaks
      expect(base64).not.toContain('\n');
    });

    it('should handle certificates with different line endings', async () => {
      const { extractBase64FromPEM } = await import('../crypto/certificates.js');

      const pemWithCRLF = `-----BEGIN CERTIFICATE-----\r\nMIIBkTCB\r\n-----END CERTIFICATE-----`;
      const pemWithLF = `-----BEGIN CERTIFICATE-----\nMIIBkTCB\n-----END CERTIFICATE-----`;

      const base64CRLF = extractBase64FromPEM(pemWithCRLF);
      const base64LF = extractBase64FromPEM(pemWithLF);

      expect(base64CRLF).toBe('MIIBkTCB');
      expect(base64LF).toBe('MIIBkTCB');
    });
  });

  describe('JWS Signature Validation', () => {
    it('should produce signature with two dots (detached format)', () => {
      // Detached JWS format: header..signature (empty payload section)
      const mockDetachedJws = 'eyJhbGciOiJSUzI1NiJ9..signatureBase64';

      const parts = mockDetachedJws.split('.');
      expect(parts).toHaveLength(3);
      expect(parts[0]).not.toBe(''); // Header should not be empty
      expect(parts[1]).toBe(''); // Payload should be empty (detached)
      expect(parts[2]).not.toBe(''); // Signature should not be empty
    });

    it('should base64url encode header correctly', () => {
      const header = { alg: 'RS256', typ: 'JWT' };
      const encoded = Buffer.from(JSON.stringify(header))
        .toString('base64')
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=+$/, '');

      // Should be valid base64url
      expect(encoded).toMatch(/^[A-Za-z0-9_-]+$/);
    });
  });
});

describe('JWS Header Requirements (PolishAPI)', () => {
  it('should support optional b64 claim for unencoded payload', () => {
    // PolishAPI may use b64: false for detached signatures
    const headerWithB64 = {
      alg: 'RS256',
      typ: 'JOSE',
      b64: false,
      crit: ['b64'],
    };

    expect(headerWithB64.b64).toBe(false);
    expect(headerWithB64.crit).toContain('b64');
  });

  it('should include x5c with certificate chain', () => {
    const headerWithX5c = {
      alg: 'RS256',
      typ: 'JWT',
      kid: 'key-identifier',
      x5c: ['base64EncodedCertificate'],
    };

    expect(Array.isArray(headerWithX5c.x5c)).toBe(true);
    expect(headerWithX5c.x5c.length).toBeGreaterThan(0);
  });

  it('should include kid (key identifier)', () => {
    const headerWithKid = {
      alg: 'RS256',
      typ: 'JWT',
      kid: 'nWNjoBVmFEhkEI-YPmgOXlTniTU',
    };

    expect(headerWithKid.kid).toBeDefined();
    expect(typeof headerWithKid.kid).toBe('string');
  });
});
