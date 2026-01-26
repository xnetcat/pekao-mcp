/**
 * Configuration module for Pekao MCP server
 * Loads and validates environment variables
 */

import { ConfigurationError } from '../types/errors.js';

// Environment type
export type Environment = 'sandbox' | 'production';

// Configuration interface
export interface Config {
  // API credentials
  clientId: string;
  clientSecret: string;

  // Environment
  environment: Environment;
  baseUrl: string;

  // Certificate paths
  certPath: string;
  keyPath: string;
  keyId: string;

  // OAuth
  redirectUri: string;

  // Optional settings
  language: string;
}

// Base URLs for environments
const BASE_URLS: Record<Environment, string> = {
  sandbox: 'https://api.sandbox.pekao.com.pl',
  production: 'https://api.pekao.com.pl',
};

// API version path
const API_VERSION = '/v2_1_1.1';

/**
 * Get environment variable or throw if missing
 */
function getRequired(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new ConfigurationError(`Missing required environment variable: ${name}`);
  }
  return value;
}

/**
 * Get environment variable with default value
 */
function getOptional(name: string, defaultValue: string): string {
  return process.env[name] || defaultValue;
}

/**
 * Validate environment
 */
function validateEnvironment(env: string): Environment {
  if (env !== 'sandbox' && env !== 'production') {
    throw new ConfigurationError(
      `Invalid PEKAO_ENVIRONMENT: ${env}. Must be 'sandbox' or 'production'`
    );
  }
  return env;
}

/**
 * Load configuration from environment variables
 */
export function loadConfig(): Config {
  const environment = validateEnvironment(
    getOptional('PEKAO_ENVIRONMENT', 'sandbox')
  );

  return {
    clientId: getRequired('PEKAO_CLIENT_ID'),
    clientSecret: getRequired('PEKAO_CLIENT_SECRET'),
    environment,
    baseUrl: BASE_URLS[environment] + API_VERSION,
    certPath: getRequired('PEKAO_CERT_PATH'),
    keyPath: getRequired('PEKAO_KEY_PATH'),
    keyId: getRequired('PEKAO_KEY_ID'),
    redirectUri: getRequired('PEKAO_REDIRECT_URI'),
    language: getOptional('PEKAO_LANGUAGE', 'pl'),
  };
}

/**
 * Load configuration with optional values (for development/testing)
 * Returns null for missing required values instead of throwing
 */
export function loadConfigSafe(): Partial<Config> & { isComplete: boolean } {
  const environment = validateEnvironment(
    getOptional('PEKAO_ENVIRONMENT', 'sandbox')
  );

  const config: Partial<Config> = {
    clientId: process.env['PEKAO_CLIENT_ID'],
    clientSecret: process.env['PEKAO_CLIENT_SECRET'],
    environment,
    baseUrl: BASE_URLS[environment] + API_VERSION,
    certPath: process.env['PEKAO_CERT_PATH'],
    keyPath: process.env['PEKAO_KEY_PATH'],
    keyId: process.env['PEKAO_KEY_ID'],
    redirectUri: process.env['PEKAO_REDIRECT_URI'],
    language: getOptional('PEKAO_LANGUAGE', 'pl'),
  };

  const requiredFields: (keyof Config)[] = [
    'clientId',
    'clientSecret',
    'certPath',
    'keyPath',
    'keyId',
    'redirectUri',
  ];

  const isComplete = requiredFields.every((field) => config[field] !== undefined);

  return { ...config, isComplete };
}

// Global config instance
let configInstance: Config | null = null;

/**
 * Get the global config instance
 */
export function getConfig(): Config {
  if (!configInstance) {
    configInstance = loadConfig();
  }
  return configInstance;
}

/**
 * Set a custom config (for testing)
 */
export function setConfig(config: Config): void {
  configInstance = config;
}

/**
 * Reset config (for testing)
 */
export function resetConfig(): void {
  configInstance = null;
}
