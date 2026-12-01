/**
 * pyBIM Email Delivery Transport Adapter Interface
 * Provides a uniform, provider-agnostic abstraction for email delivery.
 * Facilitates safe testing, mocking, and provider switching (HTTPS Resend API, SMTP, or Mock)
 * without rewriting route handlers or validation logic.
 */

import { sanitizeHeader } from "./formValidation.js";
import { summarizeError } from "./security.js";

const ALLOWED_RESEND_ERROR_NAMES = new Set([
  "missing_required_field",
  "invalid_idempotency_key",
  "invalid_idempotent_request",
  "concurrent_idempotent_requests",
  "idempotency_key_mismatch",
  "invalid_access",
  "invalid_parameter",
  "invalid_region",
  "rate_limit_exceeded",
  "daily_quota_exceeded",
  "monthly_quota_exceeded",
  "security_error",
  "application_error",
  "internal_server_error",
  "validation_error",
  "not_found",
  "method_not_allowed",
  "missing_api_key",
  "invalid_api_key",
  "restricted_api_key",
  "invalid_from_address",
  "invalid_attachment",
]);

export class EmailDeliveryError extends Error {
  constructor(message, statusCode = 502, code = "DELIVERY_FAILED") {
    super(message);
    this.name = "EmailDeliveryError";
    this.statusCode = statusCode;
    this.code = code;
  }
}

/**
 * In-memory mock storage for automated tests and CI verification.
 */
let mockSentEmails = [];

export function _getMockSentEmails() {
  return [...mockSentEmails];
}

export function _clearMockSentEmails() {
  mockSentEmails = [];
}

export function parseSmtpPort(rawPort = process.env.SMTP_PORT) {
  if (rawPort === undefined || rawPort === null || String(rawPort).trim() === "") {
    return 587;
  }
  const trimmed = String(rawPort).trim();
  if (!/^\d+$/.test(trimmed)) {
    return null;
  }
  const port = Number(trimmed);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    return null;
  }
  return port;
}

export function buildSmtpTransportConfig() {
  const host = (process.env.SMTP_HOST || "").trim();
  const user = (process.env.SMTP_USER || "").trim();
  const pass = process.env.SMTP_PASS || "";
  const port = parseSmtpPort(process.env.SMTP_PORT);

  if (!host || !user || !pass || port === null) {
    throw new EmailDeliveryError(
      "SMTP transport is not validly configured.",
      503,
      "SMTP_NOT_CONFIGURED"
    );
  }

  const useImplicitTls = port === 465;
  return {
    host,
    port,
    secure: useImplicitTls,
    ...(useImplicitTls ? {} : { requireTLS: true }),
    tls: {
      minVersion: "TLSv1.2",
      rejectUnauthorized: true,
    },
    auth: {
      user,
      pass,
    },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
  };
}

/**
 * Resolves standard email routing configuration from environment variables.
 * Defaults are established per owner directives:
 * - CONTACT_TO defaults to support@pybim.com
 * - EMAIL_FROM defaults to pyBIM Support <support@pybim.com>
 * - Auto-responder Reply-To defaults to support@pybim.com
 *
 * Production policy:
 * - Resend (EMAIL_TRANSPORT=resend) is the only supported production transport.
 * - Mock and SMTP transports are forbidden in production and fail closed.
 *
 * @param {object} [options]
 * @param {boolean} [options.isProduction]
 * @returns {{ contactTo: string, emailFrom: string, supportReplyTo: string, transport: 'resend'|'smtp'|'mock'|'unconfigured', error?: string }}
 */
export function getEmailConfig(options = {}) {
  const isProd = process.env.NODE_ENV === "production" || options.isProduction === true;

  const contactTo = (process.env.CONTACT_TO || "support@pybim.com").trim();
  const emailFrom = (process.env.EMAIL_FROM || process.env.SMTP_FROM || `pyBIM Support <${contactTo}>`).trim();
  const supportReplyTo = (process.env.SUPPORT_REPLY_TO || contactTo).trim();
  const requestedTransport = (process.env.EMAIL_TRANSPORT || "").trim().toLowerCase();

  // Production Safety: Mock delivery is strictly forbidden in production
  const requestedMock = process.env.MOCK_EMAIL_DELIVERY === "true";
  if (isProd && requestedMock) {
    console.error("[SECURITY ALERT] MOCK_EMAIL_DELIVERY requested in production environment! Forbidding mock transport.");
    return {
      contactTo,
      emailFrom,
      supportReplyTo,
      transport: "unconfigured",
      error: "Mock email delivery is strictly forbidden in production environments."
    };
  }

  if (isProd) {
    if (requestedTransport === "smtp" || (!requestedTransport && process.env.SMTP_HOST)) {
      return {
        contactTo,
        emailFrom,
        supportReplyTo,
        transport: "unconfigured",
        error: "SMTP email transport is not permitted in production environments."
      };
    }
    if (requestedTransport !== "resend") {
      return {
        contactTo,
        emailFrom,
        supportReplyTo,
        transport: "unconfigured",
        error: "Email delivery service is not configured on this environment (EMAIL_TRANSPORT=resend is required in production)."
      };
    }
    return {
      contactTo,
      emailFrom,
      supportReplyTo,
      transport: "resend"
    };
  }

  let transport = "unconfigured";
  if (requestedMock) {
    transport = "mock";
  } else if (requestedTransport === "resend" || (!requestedTransport && process.env.RESEND_API_KEY)) {
    transport = "resend";
  } else if (requestedTransport === "smtp" || (!requestedTransport && process.env.SMTP_HOST)) {
    transport = "smtp";
  }

  return {
    contactTo,
    emailFrom,
    supportReplyTo,
    transport
  };
}

/**
 * Checks whether outbound email delivery is configured in the current environment.
 * Validates requirements specific to the selected/active transport.
 *
 * @param {object} [options]
 * @param {boolean} [options.isProduction]
 * @returns {boolean}
 */
export function isEmailConfigured(options = {}) {
  const config = getEmailConfig(options);
  if (config.transport === "unconfigured") {
    return false;
  }

  if (config.transport === "mock") {
    return true;
  }

  if (config.transport === "resend") {
    return Boolean(
      process.env.RESEND_API_KEY &&
      process.env.RESEND_API_KEY.trim().startsWith("re_") &&
      config.contactTo &&
      config.emailFrom
    );
  }

  if (config.transport === "smtp") {
    return Boolean(
      (process.env.SMTP_HOST || "").trim() &&
      (process.env.SMTP_USER || "").trim() &&
      process.env.SMTP_PASS &&
      parseSmtpPort(process.env.SMTP_PORT) !== null &&
      config.contactTo
    );
  }

  return false;
}

/**
 * Validates delivery configuration fail-closed.
 *
 * @param {object} [options]
 * @param {boolean} [options.isProduction]
 * @returns {{ ok: boolean, error?: string, statusCode?: number }}
 */
export function checkEmailConfiguration(options = {}) {
  const config = getEmailConfig(options);
  if (config.error) {
    return {
      ok: false,
      error: config.error,
      statusCode: 503
    };
  }

  if (!isEmailConfigured(options)) {
    return {
      ok: false,
      error: "Email delivery service is not configured on this environment.",
      statusCode: 503
    };
  }
  return { ok: true };
}

/**
 * Prepares standard email payload with proper Reply-To semantics:
 * - Internal notification: Reply-To is the customer's email.
 * - Applicant auto-response: Reply-To is support@pybim.com.
 *
 * @param {object} params
 * @param {'internal_notification'|'applicant_autoresponder'} params.type
 * @param {string} params.customerEmail
 * @param {string} params.subject
 * @param {string} params.html
 * @param {string} [params.text]
 * @returns {object}
 */
export function buildEmailPayload({ type, customerEmail, subject, html, text, idempotencyKey }) {
  const { contactTo, emailFrom, supportReplyTo } = getEmailConfig();
  const safeCustomerEmail = typeof customerEmail === "string" ? customerEmail.trim() : "";

  const payload = {
    from: emailFrom,
    to: type === "internal_notification" ? contactTo : safeCustomerEmail,
    replyTo: type === "internal_notification" ? safeCustomerEmail : supportReplyTo,
    subject: sanitizeHeader(subject),
    html,
    text
  };

  if (idempotencyKey) {
    payload.idempotencyKey = String(idempotencyKey);
  }

  return payload;
}

/**
 * Dispatches an email using the HTTPS Resend API via native fetch().
 * Includes request timeout, optional Idempotency-Key support, and safe error extraction without secret exposure.
 *
 * @param {object} payload
 * @param {object} [options]
 * @param {string} [options.idempotencyKey]
 * @returns {Promise<{ id: string }>}
 */
async function sendViaResend(payload, options = {}) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    throw new EmailDeliveryError("Resend API key is not configured.", 503, "RESEND_NOT_CONFIGURED");
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10000); // 10s request timeout

  const headers = {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${apiKey.trim()}`
  };

  const idempotencyKey = options.idempotencyKey || payload.idempotencyKey;
  if (idempotencyKey && typeof idempotencyKey === "string" && idempotencyKey.trim()) {
    headers["Idempotency-Key"] = sanitizeHeader(idempotencyKey.trim());
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers,
      body: JSON.stringify({
        from: payload.from,
        to: Array.isArray(payload.to) ? payload.to : [payload.to],
        reply_to: payload.replyTo,
        subject: payload.subject,
        html: payload.html,
        text: payload.text
      }),
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      const providerMsgLower = typeof data?.message === "string" ? data.message.toLowerCase() : "";
      const providerCategory = typeof data?.name === "string" && ALLOWED_RESEND_ERROR_NAMES.has(data.name)
        ? data.name
        : "unknown_provider_error";
      console.error(`[DELIVERY_ERROR_RESEND] Provider HTTP status ${res.status} (${providerCategory})`);

      // Handle Resend 409 concurrent_idempotent_requests explicitly
      if (res.status === 409 || data?.name === "concurrent_idempotent_requests") {
        throw new EmailDeliveryError(
          "A request with this submission key is currently processing. Please wait a moment and try again.",
          409,
          "CONCURRENT_IDEMPOTENT_REQUESTS"
        );
      }

      // Handle Resend 400 idempotency payload mismatch explicitly
      if (res.status === 400 && (data?.name === "idempotency_key_mismatch" || providerMsgLower.includes("idempotency"))) {
        throw new EmailDeliveryError(
          "Idempotency conflict: submission payload has changed for this identifier.",
          400,
          "IDEMPOTENCY_PAYLOAD_MISMATCH"
        );
      }

      throw new EmailDeliveryError(
        `Email delivery failed with provider status ${res.status}.`,
        res.status >= 500 ? 502 : 400,
        "RESEND_DISPATCH_ERROR"
      );
    }

    return { id: data.id || "resend-ok" };
  } catch (err) {
    clearTimeout(timeoutId);
    if (err instanceof EmailDeliveryError) throw err;
    if (err.name === "AbortError") {
      throw new EmailDeliveryError("Delivery request timed out.", 504, "DELIVERY_TIMEOUT");
    }
    console.error("[DELIVERY_ERROR_RESEND] Network failure:", summarizeError(err));
    throw new EmailDeliveryError("Network failure connecting to delivery provider.", 502, "RESEND_NETWORK_ERROR");
  }
}

/**
 * Dispatches an email via SMTP (Nodemailer).
 *
 * @param {object} payload
 * @returns {Promise<{ messageId: string }>}
 */
async function sendViaSmtp(payload, isProd = false) {
  if (isProd) {
    throw new EmailDeliveryError(
      "SMTP email transport is not permitted in production environments.",
      503,
      "TRANSPORT_UNCONFIGURED"
    );
  }

  const transportConfig = buildSmtpTransportConfig();
  const nodemailerModule = await import("nodemailer");
  const nodemailer = nodemailerModule.default || nodemailerModule;

  const transporter = nodemailer.createTransport(transportConfig);

  const info = await transporter.sendMail({
    from: payload.from,
    to: payload.to,
    replyTo: payload.replyTo,
    subject: payload.subject,
    html: payload.html,
    text: payload.text
  });

  return { messageId: info.messageId };
}

/**
 * Uniform email delivery dispatch function.
 * Routes through Mock, Resend HTTPS API, or SMTP based on environment configuration.
 *
 * @param {object} payload
 * @returns {Promise<{ ok: boolean, messageId?: string, id?: string }>}
 */
export async function sendEmail(payload, options = {}) {
  const isProd = process.env.NODE_ENV === "production" || options.isProduction === true;

  const config = getEmailConfig(options);
  const { transport } = config;

  if (transport === "mock") {
    if (isProd) {
      throw new EmailDeliveryError(
        "Mock email delivery is strictly forbidden in production environments.",
        503,
        "MOCK_FORBIDDEN_IN_PRODUCTION"
      );
    }
    const idempotencyKey = options.idempotencyKey || payload.idempotencyKey;
    mockSentEmails.push({
      ...payload,
      idempotencyKey: idempotencyKey ? String(idempotencyKey) : undefined,
      sentAt: new Date().toISOString()
    });
    return { ok: true, id: `mock-${Date.now()}` };
  }

  if (transport === "resend") {
    const res = await sendViaResend(payload, options);
    return { ok: true, id: res.id };
  }

  if (transport === "smtp" && !isProd) {
    const res = await sendViaSmtp(payload, isProd);
    return { ok: true, messageId: res.messageId };
  }

  throw new EmailDeliveryError(
    config.error || "Outbound email service is not configured on this environment.",
    503,
    "TRANSPORT_UNCONFIGURED"
  );
}
