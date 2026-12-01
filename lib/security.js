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

/**
 * Produces a privacy-safe diagnostic summary of an error using only allowlisted
 * structural metadata (error name, uppercase error code, numeric HTTP status).
 * Never emits error.message, stack traces, request payloads, or user/provider strings.
 *
 * @param {unknown} err
 * @returns {string}
 */
export function summarizeError(err) {
  if (!err || typeof err !== 'object') {
    return 'UnknownError';
  }
  const rawName = typeof err.name === 'string' && /^[A-Za-z0-9_]{2,40}$/.test(err.name)
    ? err.name
    : 'Error';
  const parts = [];
  if (typeof err.code === 'string' && /^[A-Z0-9_]{2,40}$/.test(err.code)) {
    parts.push(`code=${err.code}`);
  }
  const status = Number.isInteger(err.statusCode)
    ? err.statusCode
    : (Number.isInteger(err.status) ? err.status : null);
  if (status !== null && status >= 100 && status <= 599) {
    parts.push(`status=${status}`);
  }
  return parts.length > 0 ? `${rawName}(${parts.join(',')})` : rawName;
}
