/**
 * pyBIM Form Validation & Email Security Module
 * Provider-agnostic validation, normalization, and sanitization for customer-facing forms.
 */

import dns from "node:dns";
import dnsPromises from "node:dns/promises";
import { escapeHtml, isValidEmail, summarizeError } from "./security.js";

// Ensure DNS resolver can resolve across varied runtime hosts (including Windows dev without 127.0.0.1:53)
try {
  const currentServers = dns.getServers();
  if (!currentServers || currentServers.length === 0 || currentServers[0] === "127.0.0.1") {
    dns.setServers(["1.1.1.1", "1.0.0.1", "8.8.8.8"]);
  }
} catch {
  // Gracefully continue in environments where setServers is restricted
}

export const FREE_EMAIL_PROVIDERS = Object.freeze([
  "gmail.com", "googlemail.com", "yahoo.com", "yahoo.it", "yahoo.co.uk", "yahoo.fr", "yahoo.de", "yahoo.es",
  "hotmail.com", "hotmail.it", "hotmail.co.uk", "hotmail.fr", "hotmail.de", "hotmail.es",
  "outlook.com", "outlook.it", "outlook.de", "outlook.fr", "live.com", "live.it", "msn.com",
  "icloud.com", "me.com", "mac.com",
  "aol.com", "aim.com",
  "libero.it", "virgilio.it", "alice.it", "tin.it", "fastwebnet.it", "tiscali.it", "poste.it",
  "gmx.com", "gmx.de", "gmx.net", "web.de", "freenet.de", "t-online.de",
  "mail.com", "email.it", "inwind.it", "blu.it",
  "proton.me", "protonmail.com", "tutanota.com", "tutamail.com", "zoho.com",
  "mailinator.com", "tempmail.com", "guerrillamail.com", "10minutemail.com", "throwawaymail.com", "yopmail.com"
]);

export const ALLOWED_INTERNAL_DOMAINS = Object.freeze([
  "pybim.com",
  "pybim.it"
]);

/**
 * Checks whether an email domain is an authentic, authorized pyBIM internal domain.
 * Strictly checks exact match or exact dot-subdomain against ALLOWED_INTERNAL_DOMAINS.
 * Does NOT trust pybim.co unless explicitly authorized and verified.
 * 
 * @param {string} domain 
 * @returns {boolean}
 */
export function isInternalDomain(domain) {
  if (!domain || typeof domain !== "string") return false;
  const cleanDomain = domain.toLowerCase().trim();
  return ALLOWED_INTERNAL_DOMAINS.some(
    allowed => cleanDomain === allowed || cleanDomain.endsWith(`.${allowed}`)
  );
}

/**
 * Normalizes an email address (trims whitespace, converts domain to lowercase).
 * 
 * @param {string} email 
 * @returns {string}
 */
export function normalizeEmail(email) {
  if (!email || typeof email !== "string") return "";
  const parts = email.trim().split("@");
  if (parts.length !== 2) return email.trim().toLowerCase();
  return `${parts[0].trim()}@${parts[1].trim().toLowerCase()}`;
}

/**
 * Strips carriage returns and newlines to prevent email header injection (CRLF injection).
 * 
 * @param {string} value 
 * @returns {string}
 */
export function sanitizeHeader(value) {
  if (value === null || value === undefined) return "";
  return String(value).replace(/[\r\n\t]/g, " ").trim();
}

/**
 * Validates a string field with required check and maximum length.
 * 
 * @param {unknown} value 
 * @param {string} fieldName 
 * @param {number} maxLen 
 * @param {boolean} required 
 * @returns {{ valid: boolean, error?: string, sanitized: string }}
 */
export function validateTextField(value, fieldName, maxLen = 500, required = true) {
  if (value === null || value === undefined || (typeof value === "string" && !value.trim())) {
    if (required) {
      return { valid: false, error: `Missing required field: ${fieldName}`, sanitized: "" };
    }
    return { valid: true, sanitized: "" };
  }
  const str = String(value).trim();
  if (str.length > maxLen) {
    return { valid: false, error: `${fieldName} exceeds maximum length of ${maxLen} characters.`, sanitized: "" };
  }
  return { valid: true, sanitized: str };
}

/**
 * Validates an explicit legal/privacy acknowledgment.
 * Must be strictly boolean true.
 *
 * @param {unknown} value
 * @returns {{ valid: boolean, error?: string, timestamp: string }}
 */
export function validatePrivacyAcknowledgment(value) {
  if (value !== true) {
    return {
      valid: false,
      error: "You must accept the Privacy Policy and Terms to proceed.",
      timestamp: ""
    };
  }
  return {
    valid: true,
    timestamp: new Date().toISOString()
  };
}

/**
 * Validates corporate email policy (consumer/disposable domain blocking & normalization).
 *
 * @param {string} email
 * @param {boolean} allowFreemail
 * @returns {{ valid: boolean, error?: string, domain?: string, isInternal?: boolean }}
 */
export function validateCorporateEmail(email, allowFreemail = false) {
  if (!isValidEmail(email)) {
    return { valid: false, error: "Invalid email format." };
  }
  const normalized = normalizeEmail(email);
  const domain = normalized.split("@")[1];
  const internal = isInternalDomain(domain);

  // Strictly enforce corporate email unless explicitly bypassed for isolated local tests in non-production environments
  const isProd = process.env.NODE_ENV === "production";
  const bypass = !isProd && (allowFreemail || process.env.ALLOW_FREEMAIL_FOR_TESTING === "true");

  if (!bypass && !internal && FREE_EMAIL_PROVIDERS.includes(domain)) {
    return {
      valid: false,
      error: "A valid corporate email address is required. Public email providers are not permitted.",
      domain,
      isInternal: false
    };
  }

  return { valid: true, domain, isInternal: internal, sanitized: normalized };
}


/**
 * Short-lived in-memory cache for MX verification results to bound DNS subrequests.
 * Map: domain -> { valid: boolean, isTransient: boolean, expiresAt: number }
 */
const mxCache = new Map();
const MX_CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

/**
 * Verifies that a domain has valid, mail-receiving MX records.
 * Handles timeouts, transient DNS outages, null MX records (RFC 7505), and nonexistent domains.
 * Does NOT probe SMTP mailboxes or perform SSRF-vulnerable HTTP fetching.
 *
 * @param {string} domain
 * @param {boolean} isDev
 * @returns {Promise<{ valid: boolean, error?: string, status: number, isTransient?: boolean }>}
 */
export async function verifyDomainMx(domain, isDev = false) {
  if (!domain || typeof domain !== "string") {
    return { valid: false, error: "Invalid domain format.", status: 400 };
  }
  const cleanDomain = domain.toLowerCase().trim();

  // Internal pyBIM domains are verified infrastructure
  if (isInternalDomain(cleanDomain) || isDev) {
    return { valid: true, status: 200 };
  }

  const now = Date.now();
  const cached = mxCache.get(cleanDomain);
  if (cached && now < cached.expiresAt) {
    if (cached.valid) {
      return { valid: true, status: 200 };
    }
    return {
      valid: false,
      error: cached.isTransient
        ? "Temporary DNS verification failure. Please try again shortly."
        : "Corporate domain does not possess valid mail receiving records.",
      status: cached.isTransient ? 503 : 400,
      isTransient: cached.isTransient
    };
  }

  try {
    const records = await dnsPromises.resolveMx(cleanDomain);

    if (!records || records.length === 0) {
      mxCache.set(cleanDomain, { valid: false, isTransient: false, expiresAt: now + MX_CACHE_TTL_MS });
      return {
        valid: false,
        error: "Corporate domain does not possess valid mail receiving records.",
        status: 400
      };
    }

    // Check for Null MX (RFC 7505): single record with exchange: "." or priority: 0 denoting no mail service
    const isNullMx = records.some(r => r.exchange === "." || (records.length === 1 && r.exchange === "" && r.priority === 0));
    if (isNullMx) {
      mxCache.set(cleanDomain, { valid: false, isTransient: false, expiresAt: now + MX_CACHE_TTL_MS });
      return {
        valid: false,
        error: "Domain explicitly advertises that it does not accept email.",
        status: 400
      };
    }

    mxCache.set(cleanDomain, { valid: true, isTransient: false, expiresAt: now + MX_CACHE_TTL_MS });
    return { valid: true, status: 200 };
  } catch (err) {
    const code = err.code || "";
    if (code === "ENOTFOUND" || code === "ENODATA") {
      mxCache.set(cleanDomain, { valid: false, isTransient: false, expiresAt: now + MX_CACHE_TTL_MS });
      return {
        valid: false,
        error: "Corporate domain could not be verified. Please use a valid corporate email address.",
        status: 400
      };
    }

    // Transient resolver errors (timeout, server failure)
    return {
      valid: false,
      error: "Temporary DNS resolution issue verifying email domain. Please try again in a few moments.",
      status: 503,
      isTransient: true
    };
  }
}

/**
 * Safely parses and bounds JSON request body by actual stream byte length.
 * Prevents memory exhaustion even if Content-Length header is missing, incorrect, or omitted.
 * 
 * @param {Request} req 
 * @param {number} maxBytes (default 64KB)
 * @returns {Promise<{ ok: boolean, body?: any, error?: string, status?: number }>}
 */
export async function parseBoundedJson(req, maxBytes = 64 * 1024) {
  try {
    const contentLength = req.headers.get("content-length");
    if (contentLength && parseInt(contentLength, 10) > maxBytes) {
      return { ok: false, error: "Payload too large. Maximum allowed size is 64KB.", status: 413 };
    }

    // Stream-based byte counting
    if (req.body && typeof req.body.getReader === "function") {
      const reader = req.body.getReader();
      const chunks = [];
      let totalBytes = 0;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        totalBytes += value.length;
        if (totalBytes > maxBytes) {
          return { ok: false, error: "Payload too large. Maximum allowed size is 64KB.", status: 413 };
        }
        chunks.push(value);
      }

      const totalBuffer = new Uint8Array(totalBytes);
      let offset = 0;
      for (const chunk of chunks) {
        totalBuffer.set(chunk, offset);
        offset += chunk.length;
      }
      const rawText = new TextDecoder().decode(totalBuffer);
      const body = JSON.parse(rawText);
      return { ok: true, body };
    }

    // Fallback for mock requests
    const rawText = await req.text();
    const byteLength = new TextEncoder().encode(rawText).length;
    if (byteLength > maxBytes) {
      return { ok: false, error: "Payload too large. Maximum allowed size is 64KB.", status: 413 };
    }
    const body = JSON.parse(rawText);
    return { ok: true, body };
  } catch (err) {
    return { ok: false, error: "Malformed JSON payload.", status: 400 };
  }
}

export const PRODUCTION_ALLOWED_TURNSTILE_HOSTNAMES = Object.freeze([
  "www.pybim.com",
  "pybim.com",
  "www.pybim.it",
  "pybim.it"
]);

export const DEV_ALLOWED_TURNSTILE_HOSTNAMES = Object.freeze([
  ...PRODUCTION_ALLOWED_TURNSTILE_HOSTNAMES,
  "localhost",
  "127.0.0.1"
]);

export const CLOUDFLARE_TEST_SECRET_KEYS = Object.freeze([
  "1x0000000000000000000000000000000AA", // Always passes
  "2x0000000000000000000000000000000AA", // Always fails
  "3x0000000000000000000000000000000AA"  // Yields token already spent
]);

/**
 * Verifies Cloudflare Turnstile token server-side via Siteverify API.
 *
 * Production Safety Invariants:
 * 1. Missing secret key in production NEVER bypasses verification (returns HTTP 503 fail-closed).
 * 2. Production strictly rejects known Cloudflare test secret keys.
 * 3. Production rejects missing or malformed tokens.
 * 4. Production validates expected hostname against approved pyBIM domains only.
 * 5. Production validates workflow action (missing action from Siteverify is rejected).
 * 6. Expired and duplicate tokens are safely rejected with stable error code.
 * 7. Network timeouts and fetch exceptions fail closed (HTTP 503).
 *
 * @param {string} token
 * @param {string} remoteIp
 * @param {string} expectedAction
 * @param {object} [options]
 * @param {boolean} [options.isProduction] Optional override for testing production invariants
 * @returns {Promise<{ ok: boolean, error?: string, code?: string, status: number }>}
 */
export async function verifyTurnstileToken(token, remoteIp, expectedAction, options = {}) {
  const secretKey = (process.env.TURNSTILE_SECRET_KEY || "").trim();
  const isProd = options.isProduction !== undefined
    ? options.isProduction
    : process.env.NODE_ENV === "production";

  // Production Rule 1: Missing secret key must fail closed in production
  if (!secretKey) {
    if (isProd) {
      console.error("[SECURITY ALERT] TURNSTILE_SECRET_KEY missing in production environment. Failing closed.");
      return {
        ok: false,
        code: "TURNSTILE_CONFIGURATION_ERROR",
        error: "Security verification service is unconfigured.",
        status: 503
      };
    }
    // Isolated non-production test without configured keys
    return { ok: true, status: 200 };
  }

  // Production Rule 2: Reject official test secrets if running in production
  const isTestKey = CLOUDFLARE_TEST_SECRET_KEYS.includes(secretKey);
  if (isProd && isTestKey) {
    console.error("[SECURITY ALERT] Cloudflare Turnstile test secret key detected in production environment. Rejecting.");
    return {
      ok: false,
      code: "TURNSTILE_TEST_KEY_IN_PRODUCTION",
      error: "Invalid security verification configuration in production.",
      status: 503
    };
  }

  // Production Rule 3: Reject missing or malformed token
  if (!token || typeof token !== "string" || !token.trim()) {
    return {
      ok: false,
      code: "TURNSTILE_TOKEN_REQUIRED",
      error: "Bot protection verification required. Please complete the security check.",
      status: 403
    };
  }

  try {
    const formData = new URLSearchParams();
    formData.append("secret", secretKey);
    formData.append("response", token.trim());
    if (remoteIp) {
      formData.append("remoteip", remoteIp);
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);

    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: formData,
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      signal: controller.signal
    });
    clearTimeout(timeout);

    const result = await res.json();
    if (!result.success) {
      const errorCodes = result["error-codes"] || [];
      const isExpiredOrReused =
        errorCodes.includes("timeout-or-duplicate") ||
        errorCodes.includes("invalid-input-response");

      return {
        ok: false,
        code: isExpiredOrReused ? "TURNSTILE_EXPIRED_OR_DUPLICATE" : "TURNSTILE_VERIFICATION_FAILED",
        error: isExpiredOrReused
          ? "Security verification expired or was already used. Please complete the challenge again."
          : "Security verification failed. Please refresh and try again.",
        status: 403
      };
    }

    const allowedHostnames = isProd
      ? PRODUCTION_ALLOWED_TURNSTILE_HOSTNAMES
      : DEV_ALLOWED_TURNSTILE_HOSTNAMES;

    // Production Rule 4: Validate hostname strictly
    if (isProd || (!isTestKey && result.hostname)) {
      if (!result.hostname) {
        console.warn("[SECURITY ALERT] Turnstile Siteverify did not return a valid hostname in production.");
        return {
          ok: false,
          code: "TURNSTILE_HOSTNAME_MISSING",
          error: "Security verification origin missing.",
          status: 403
        };
      }

      const host = result.hostname.toLowerCase().trim();
      const isAllowedHost = allowedHostnames.some(
        allowed => host === allowed || host.endsWith(`.${allowed}`)
      );
      if (!isAllowedHost) {
        console.warn("[SECURITY_TURNSTILE_HOSTNAME_MISMATCH] Turnstile token hostname mismatch.");
        return {
          ok: false,
          code: "TURNSTILE_HOSTNAME_MISMATCH",
          error: "Security verification origin mismatch.",
          status: 403
        };
      }
    }

    // Production Rule 5: Validate workflow action strictly
    if (expectedAction) {
      if (isProd || (!isTestKey && result.action)) {
        if (!result.action) {
          console.warn("[SECURITY ALERT] Turnstile Siteverify did not return action in production.");
          return {
            ok: false,
            code: "TURNSTILE_ACTION_MISSING",
            error: "Security verification action missing.",
            status: 403
          };
        }
        if (result.action !== expectedAction) {
          console.warn(`[SECURITY_TURNSTILE_ACTION_MISMATCH] Turnstile token action mismatch for expected action: ${expectedAction}.`);
          return {
            ok: false,
            code: "TURNSTILE_ACTION_MISMATCH",
            error: "Security verification action mismatch.",
            status: 403
          };
        }
      }
    }

    return { ok: true, status: 200 };
  } catch (err) {
    console.error("[SECURITY_TURNSTILE_ERROR] Turnstile verification request failed:", summarizeError(err));
    return {
      ok: false,
      code: "TURNSTILE_SERVICE_UNAVAILABLE",
      error: "Unable to verify security challenge. Please try again shortly.",
      status: 503
    };
  }
}

/**
 * Validates a client submission identifier (must be a valid UUID v4).
 * Enforces format and bounds without accepting arbitrary or PII strings.
 *
 * @param {unknown} id
 * @returns {{ valid: boolean, error?: string, sanitized: string }}
 */
export function validateSubmissionId(id) {
  if (!id || typeof id !== "string") {
    return { valid: false, error: "Missing submission identifier.", sanitized: "" };
  }
  const trimmed = id.trim().toLowerCase();
  const UUID_V4_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
  if (!UUID_V4_REGEX.test(trimmed)) {
    return { valid: false, error: "Invalid submission identifier format.", sanitized: "" };
  }
  return { valid: true, sanitized: trimmed };
}
