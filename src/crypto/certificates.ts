/**
 * Certificate loading utilities for JWS signing
 */

import { readFile } from 'fs/promises';
import { existsSync } from 'fs';
import { ConfigurationError } from '../types/errors.js';

/**
 * Load a PEM-encoded private key from file
 */
export async function loadPrivateKey(keyPath: string): Promise<string> {
  if (!existsSync(keyPath)) {
    throw new ConfigurationError(`Private key file not found: ${keyPath}`);
  }

  const keyContent = await readFile(keyPath, 'utf-8');

  if (!keyContent.includes('-----BEGIN') || !keyContent.includes('PRIVATE KEY-----')) {
    throw new ConfigurationError(`Invalid private key format in: ${keyPath}`);
  }

  return keyContent;
}

/**
 * Load a PEM-encoded certificate from file
 */
export async function loadCertificate(certPath: string): Promise<string> {
  if (!existsSync(certPath)) {
    throw new ConfigurationError(`Certificate file not found: ${certPath}`);
  }

  const certContent = await readFile(certPath, 'utf-8');

  if (!certContent.includes('-----BEGIN CERTIFICATE-----')) {
    throw new ConfigurationError(`Invalid certificate format in: ${certPath}`);
  }

  return certContent;
}

/**
 * Extract base64 content from PEM string
 */
export function extractBase64FromPEM(pem: string): string {
  return pem
    .replace(/-----BEGIN [^-]+-----/g, '')
    .replace(/-----END [^-]+-----/g, '')
    .replace(/\s/g, '');
}
