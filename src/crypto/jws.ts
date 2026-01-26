/**
 * JWS (JSON Web Signature) implementation for Pekao Polish API
 * Creates detached JWS signatures as required by the API
 */

import { importPKCS8, CompactSign, type JWTHeaderParameters, type CryptoKey as JoseCryptoKey } from 'jose';
import { JWSSigningError } from '../types/errors.js';
import { loadPrivateKey, loadCertificate, extractBase64FromPEM } from './certificates.js';

/**
 * JWS Signer class for creating detached signatures
 */
export class JWSSigner {
  private privateKey: JoseCryptoKey | Uint8Array | null = null;
  private keyId: string;
  private certificate: string | null = null;
  private initialized = false;

  constructor(
    private keyPath: string,
    private certPath: string,
    keyId: string
  ) {
    this.keyId = keyId;
  }

  /**
   * Initialize the signer by loading keys
   */
  async initialize(): Promise<void> {
    if (this.initialized) {
      return;
    }

    try {
      const privateKeyPem = await loadPrivateKey(this.keyPath);
      this.privateKey = await importPKCS8(privateKeyPem, 'RS256');

      const certPem = await loadCertificate(this.certPath);
      this.certificate = extractBase64FromPEM(certPem);

      this.initialized = true;
    } catch (error) {
      if (error instanceof Error) {
        throw new JWSSigningError(`Failed to initialize JWS signer: ${error.message}`);
      }
      throw new JWSSigningError('Failed to initialize JWS signer: Unknown error');
    }
  }

  /**
   * Create a detached JWS signature for the given payload
   * Returns the signature in format: base64url(header)..base64url(signature)
   */
  async signDetached(payload: string): Promise<string> {
    if (!this.initialized || !this.privateKey) {
      await this.initialize();
    }

    if (!this.privateKey) {
      throw new JWSSigningError('Private key not loaded');
    }

    try {
      // Create the protected header
      const protectedHeader: JWTHeaderParameters = {
        alg: 'RS256',
        typ: 'JWT',
        kid: this.keyId || undefined,
        x5c: this.certificate ? [this.certificate] : undefined,
      };

      // Use jose's CompactSign to create the JWS
      const encoder = new TextEncoder();
      const jws = await new CompactSign(encoder.encode(payload))
        .setProtectedHeader(protectedHeader)
        .sign(this.privateKey);

      // JWS format is: header.payload.signature
      // Detached format is: header..signature (empty payload)
      const parts = jws.split('.');
      return `${parts[0]}..${parts[2]}`;
    } catch (error) {
      if (error instanceof Error) {
        throw new JWSSigningError(`Failed to create JWS signature: ${error.message}`);
      }
      throw new JWSSigningError('Failed to create JWS signature: Unknown error');
    }
  }

  /**
   * Check if the signer is initialized
   */
  isInitialized(): boolean {
    return this.initialized;
  }
}

/**
 * Create a JWS signer instance
 */
export function createJWSSigner(
  keyPath: string,
  certPath: string,
  keyId: string
): JWSSigner {
  return new JWSSigner(keyPath, certPath, keyId);
}
