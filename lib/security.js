/**
 * Application Security Utilities
 * - HTML Sanitization for Email and Template Interpolation
 * - Email format validation
 * - Common HTTP security headers
 */

/**
 * Escapes characters with special meaning in HTML to prevent HTML Injection and Stored XSS.
 * @param {unknown} value 
 * @returns {string}
 */
export function escapeHtml(value) {
  if (value === null || value === undefined) {
    return '';
  }
  const str = String(value);
  const matchHtmlRegExp = /["'&<>/]/;
  const match = matchHtmlRegExp.exec(str);
  if (!match) {
    return str;
  }

  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/\//g, '&#x2F;');
}

/**
 * Validates RFC-compliant email structure with basic sanity checks.
 * @param {string} email 
 * @returns {boolean}
 */
export function isValidEmail(email) {
  if (!email || typeof email !== 'string') return false;
  const trimmed = email.trim();
  if (trimmed.length > 254) return false;
  const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
  return emailRegex.test(trimmed);
}

/**
 * Applies defense-in-depth HTTP security headers to Next.js responses.
 * @param {import('next/server').NextResponse} response 
 * @param {boolean} isStagingPreview 
 * @returns {import('next/server').NextResponse}
 */
export function applySecurityHeaders(response, isStagingPreview = false) {
  const headers = response.headers;

  // Prevent MIME type sniffing
  headers.set('X-Content-Type-Options', 'nosniff');

  // Clickjacking defense
  headers.set('X-Frame-Options', 'SAMEORIGIN');

  // Referrer leakage defense
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');

  // Disable sensitive hardware/browser permissions pyBIM does not use
  headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');

  // Explicitly disable deprecated/buggy legacy browser XSS auditor (OWASP recommendation)
  headers.set('X-XSS-Protection', '0');

  // Staging preview isolation
  if (isStagingPreview) {
    headers.set('X-Robots-Tag', 'noindex, nofollow');
  }

  return response;
}

const ALLOWED_ERROR_NAMES = new Set([
  'Error',
  'TypeError',
  'SyntaxError',
  'RangeError',
  'AbortError',
  'FetchError',
  'EmailDeliveryError',
]);

const ALLOWED_ERROR_CODES = new Set([
  // Application delivery & validation codes
  'DELIVERY_FAILED',
  'DELIVERY_TIMEOUT',
  'RESEND_NOT_CONFIGURED',
  'RESEND_DISPATCH_ERROR',
  'RESEND_NETWORK_ERROR',
  'CONCURRENT_IDEMPOTENT_REQUESTS',
  'IDEMPOTENCY_PAYLOAD_MISMATCH',
  'TRANSPORT_UNCONFIGURED',
  'SMTP_NOT_CONFIGURED',
  'TURNSTILE_CONFIGURATION_ERROR',
  'TURNSTILE_TEST_KEY_IN_PRODUCTION',
  'TURNSTILE_TOKEN_REQUIRED',
  'TURNSTILE_EXPIRED_OR_DUPLICATE',
  'TURNSTILE_VERIFICATION_FAILED',
  'TURNSTILE_HOSTNAME_MISSING',
  'TURNSTILE_HOSTNAME_MISMATCH',
  'TURNSTILE_ACTION_MISSING',
  'TURNSTILE_ACTION_MISMATCH',
  'TURNSTILE_SERVICE_UNAVAILABLE',
  // Network & transport error codes
  'ECONNRESET',
  'ECONNREFUSED',
  'ETIMEDOUT',
  'ENOTFOUND',
  'EAI_AGAIN',
  'EHOSTUNREACH',
  'ENETUNREACH',
  'EPIPE',
  'ESOCKET',
  'EAUTH',
  'UND_ERR_CONNECT_TIMEOUT',
  'UND_ERR_HEADERS_TIMEOUT',
  'UND_ERR_SOCKET',
]);

/**
 * Produces a privacy-safe diagnostic summary of an error using only finite
 * exact-match allowlists for error names and codes plus validated HTTP status
 * integers (100-599). Never emits error.message, stack traces, causes, or
 * arbitrary/provider strings.
 *
 * @param {unknown} err
 * @returns {string}
 */
export function summarizeError(err) {
  if (!err || typeof err !== 'object' || Array.isArray(err)) {
    return 'UnknownError';
  }
  const safeName = typeof err.name === 'string' && ALLOWED_ERROR_NAMES.has(err.name)
    ? err.name
    : 'Error';
  const parts = [];
  if (typeof err.code === 'string' && ALLOWED_ERROR_CODES.has(err.code)) {
    parts.push(`code=${err.code}`);
  }
  const status = Number.isInteger(err.statusCode)
    ? err.statusCode
    : (Number.isInteger(err.status) ? err.status : null);
  if (status !== null && status >= 100 && status <= 599) {
    parts.push(`status=${status}`);
  }
  return parts.length > 0 ? `${safeName}(${parts.join(',')})` : safeName;
}
