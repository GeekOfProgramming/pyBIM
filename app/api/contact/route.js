import { checkRateLimit, getClientIp } from "../../../lib/rateLimit.js";
import { escapeHtml, summarizeError } from "../../../lib/security.js";
import {
  parseBoundedJson,
  validateTextField,
  validateCorporateEmail,
  verifyDomainMx,
  validatePrivacyAcknowledgment,
  verifyTurnstileToken,
  validateSubmissionId
} from "../../../lib/formValidation.js";
import { getEmailConfig, checkEmailConfiguration, buildEmailPayload, sendEmail } from "../../../lib/emailDelivery.js";
import { buildContactConfirmationEmail } from "../../../lib/customerConfirmationEmails.js";

export async function POST(req) {
  try {
    const clientIp = getClientIp(req);

    // Rate Limiting: Max 5 submissions per 60 seconds per IP
    const rateCheck = checkRateLimit(clientIp, 'contact', 5, 60 * 1000);
    if (!rateCheck.allowed) {
      console.warn("[SECURITY_RATE_LIMIT] Contact request rejected.");
      return Response.json(
        { ok: false, code: "RATE_LIMIT_EXCEEDED", error: `Too many submissions. Please wait ${rateCheck.retryAfterSeconds} seconds before trying again.` },
        { 
          status: 429, 
          headers: { 
            'Retry-After': String(rateCheck.retryAfterSeconds),
            'X-RateLimit-Limit': '5',
            'X-RateLimit-Remaining': '0',
          } 
        }
      );
    }

    // Safely parse bounded JSON payload (64KB stream limit)
    const jsonResult = await parseBoundedJson(req, 64 * 1024);
    if (!jsonResult.ok) {
      return Response.json(
        { ok: false, code: jsonResult.status === 413 ? "PAYLOAD_TOO_LARGE" : "INVALID_PAYLOAD", error: jsonResult.error },
        { status: jsonResult.status }
      );
    }
    const body = jsonResult.body || {};

    const {
      submissionId,
      name,
      companyName,
      email,
      phone,
      service,
      serviceId,
      teamScale,
      architecture,
      fileSize,
      message,
      privacyAccepted,
      disciplines,
      otherScope,
      turnstileToken,
      locale,
      language
    } = body;

    // Canonical service map covering EN, IT, DE and IDs
    const CANONICAL_SERVICES = {
      bim_modeling: "BIM Modeling & Engineering Delivery",
      bim_coordination: "BIM Coordination & Clash Resolution",
      bim_qa: "BIM Model Quality Assurance & Audits",
      revit_automation: "Revit Automation & Computational Design",
      computational_design: "Computational Engineering & Algorithmic Geometry",
      software_integrations: "Custom Software & BIM API Integrations",
      other: "Other / Custom Project Scope"
    };

    // Determine canonical service key
    let resolvedServiceId = serviceId;
    if (!resolvedServiceId && (service || architecture)) {
      const raw = String(service || architecture).toLowerCase().trim();
      if (raw.includes("model") || raw.includes("modellazione") || raw.includes("modellierung")) {
        resolvedServiceId = "bim_modeling";
      } else if (raw.includes("coordin") || raw.includes("koordination")) {
        resolvedServiceId = "bim_coordination";
      } else if (raw.includes("qa") || raw.includes("qualit") || raw.includes("audit") || raw.includes("prüfung")) {
        resolvedServiceId = "bim_qa";
      } else if (raw.includes("revit") || raw.includes("dynamo") || raw.includes("automazi") || raw.includes("automatisierung")) {
        resolvedServiceId = "revit_automation";
      } else if (raw.includes("computat") || raw.includes("algorit") || raw.includes("geometrie")) {
        resolvedServiceId = "computational_design";
      } else if (raw.includes("integrat") || raw.includes("software") || raw.includes("api")) {
        resolvedServiceId = "software_integrations";
      } else if (raw.includes("other") || raw.includes("altro") || raw.includes("sonst") || raw.includes("custom")) {
        resolvedServiceId = "other";
      }
    }

    if (!resolvedServiceId || !CANONICAL_SERVICES[resolvedServiceId]) {
      return Response.json({ ok: false, code: "SERVICE_REQUIRED", error: "Please select a valid service or project scope." }, { status: 400 });
    }

    const humanReadableService = CANONICAL_SERVICES[resolvedServiceId];

    // 1. Validate Required Text Fields and Bounds
    const nameCheck = validateTextField(name, "Full Name", 100, true);
    if (!nameCheck.valid) return Response.json({ ok: false, code: "NAME_INVALID", error: nameCheck.error }, { status: 400 });

    const companyCheck = validateTextField(companyName, "Company Name", 120, true);
    if (!companyCheck.valid) return Response.json({ ok: false, code: "COMPANY_INVALID", error: companyCheck.error }, { status: 400 });

    const phoneCheck = validateTextField(phone, "Phone Number", 40, true);
    if (!phoneCheck.valid) return Response.json({ ok: false, code: "PHONE_INVALID", error: phoneCheck.error }, { status: 400 });

    const selectedTeamScale = teamScale || fileSize;
    const scaleCheck = validateTextField(selectedTeamScale, "Company Size", 80, true);
    if (!scaleCheck.valid) return Response.json({ ok: false, code: "TEAM_SCALE_INVALID", error: scaleCheck.error }, { status: 400 });

    const messageCheck = validateTextField(message, "Project Requirements", 5000, true);
    if (!messageCheck.valid) return Response.json({ ok: false, code: "MESSAGE_INVALID", error: messageCheck.error }, { status: 400 });

    // 2. Conditional Field Validation Across Locales (Strictly Enforced by canonical ID)
    let formattedDisciplines = "-";
    if (resolvedServiceId === "bim_modeling") {
      if (!Array.isArray(disciplines) || disciplines.length === 0) {
        return Response.json({ ok: false, code: "DISCIPLINES_REQUIRED", error: "Please select at least one engineering discipline." }, { status: 400 });
      }
      formattedDisciplines = disciplines.map(d => String(d).trim()).slice(0, 10).join(", ");
    }

    let customScope = "-";
    if (resolvedServiceId === "other") {
      const otherCheck = validateTextField(otherScope, "Custom Scope Specification", 500, true);
      if (!otherCheck.valid) return Response.json({ ok: false, code: "OTHER_SCOPE_INVALID", error: otherCheck.error }, { status: 400 });
      customScope = otherCheck.sanitized;
    }

    // 3. Mandatory Explicit Privacy Acknowledgment
    const privacyCheck = validatePrivacyAcknowledgment(privacyAccepted);
    if (!privacyCheck.valid) {
      return Response.json({ ok: false, code: "PRIVACY_REQUIRED", error: privacyCheck.error }, { status: 400 });
    }

    // 4. Anti-Bot Turnstile Verification
    const turnstileCheck = await verifyTurnstileToken(turnstileToken, clientIp, "contact");
    if (!turnstileCheck.ok) {
      return Response.json(
        { ok: false, code: turnstileCheck.code || "TURNSTILE_FAILED", error: turnstileCheck.error },
        { status: turnstileCheck.status }
      );
    }

    // 5. Corporate Email Eligibility
    const emailPolicy = validateCorporateEmail(email);
    if (!emailPolicy.valid) {
      return Response.json(
        { ok: false, code: emailPolicy.domain ? "CORPORATE_EMAIL_REQUIRED" : "INVALID_EMAIL_FORMAT", error: emailPolicy.error },
        { status: 400 }
      );
    }

    // 6. Server-Side DNS/MX Capability Verification
    const isDev = process.env.NODE_ENV !== "production";
    const mxCheck = await verifyDomainMx(emailPolicy.domain, isDev);
    if (!mxCheck.valid) {
      return Response.json(
        { ok: false, code: mxCheck.isTransient ? "DNS_UNAVAILABLE" : "DNS_MX_INVALID", error: mxCheck.error },
        { status: mxCheck.status }
      );
    }

    // 7. Validate Client Submission Identifier (UUID v4)
    const submissionIdCheck = validateSubmissionId(submissionId);
    if (!submissionIdCheck.valid) {
      return Response.json({ ok: false, code: "INVALID_SUBMISSION_ID", error: submissionIdCheck.error }, { status: 400 });
    }
    const safeSubmissionId = submissionIdCheck.sanitized;

    // 8. Check Outbound Delivery Configuration (Fail-Closed)
    const configCheck = checkEmailConfiguration();
    if (!configCheck.ok) {
      console.warn("[FORM_CONFIG_ERROR] Contact outbound email service unconfigured; request rejected fail-closed.");
      return Response.json({ ok: false, code: "EMAIL_SERVICE_UNCONFIGURED", error: configCheck.error }, { status: configCheck.statusCode });
    }

    // 8. Dispatch Email via Configured Delivery Transport
    try {
      const safeName = escapeHtml(nameCheck.sanitized);
      const safeCompany = escapeHtml(companyCheck.sanitized);
      const safeEmail = escapeHtml(email.trim());
      const safePhone = escapeHtml(phoneCheck.sanitized);
      const safeService = escapeHtml(humanReadableService);
      const safeTeamScale = escapeHtml(scaleCheck.sanitized);
      const safeDisciplines = escapeHtml(formattedDisciplines);
      const safeCustomScope = escapeHtml(customScope);
      const safeMessage = escapeHtml(messageCheck.sanitized);
      const safeTimestamp = escapeHtml(privacyCheck.timestamp);

      const payload = buildEmailPayload({
        type: "internal_notification",
        customerEmail: safeEmail,
        subject: `New Technical Audit Request: ${companyCheck.sanitized}`,
        idempotencyKey: `contact-${safeSubmissionId}-internal`,
        html: `
          <h2>New Technical Audit Request</h2>
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
            <tr><td style="padding: 8px; border: 1px solid #ddd;"><strong>Name:</strong></td><td style="padding: 8px; border: 1px solid #ddd;">${safeName}</td></tr>
            <tr><td style="padding: 8px; border: 1px solid #ddd;"><strong>Company:</strong></td><td style="padding: 8px; border: 1px solid #ddd;">${safeCompany}</td></tr>
            <tr><td style="padding: 8px; border: 1px solid #ddd;"><strong>Email:</strong></td><td style="padding: 8px; border: 1px solid #ddd;">${safeEmail}</td></tr>
            <tr><td style="padding: 8px; border: 1px solid #ddd;"><strong>Phone:</strong></td><td style="padding: 8px; border: 1px solid #ddd;">${safePhone}</td></tr>
            <tr><td style="padding: 8px; border: 1px solid #ddd;"><strong>Service of Interest:</strong></td><td style="padding: 8px; border: 1px solid #ddd;">${safeService}</td></tr>
            <tr><td style="padding: 8px; border: 1px solid #ddd;"><strong>Engineering Disciplines:</strong></td><td style="padding: 8px; border: 1px solid #ddd;">${safeDisciplines}</td></tr>
            <tr><td style="padding: 8px; border: 1px solid #ddd;"><strong>Custom Scope:</strong></td><td style="padding: 8px; border: 1px solid #ddd;">${safeCustomScope}</td></tr>
            <tr><td style="padding: 8px; border: 1px solid #ddd;"><strong>Team / Practice Scale:</strong></td><td style="padding: 8px; border: 1px solid #ddd;">${safeTeamScale}</td></tr>
            <tr><td style="padding: 8px; border: 1px solid #ddd;"><strong>Consent Verified:</strong></td><td style="padding: 8px; border: 1px solid #ddd;">Privacy Policy & Terms Accepted (${safeTimestamp})</td></tr>
          </table>
          <p><strong>Message / Project Description:</strong></p>
          <p style="white-space: pre-wrap; padding: 12px; background: #f5f5f5; border-radius: 4px;">${safeMessage}</p>
        `
      });

      await sendEmail(payload);

      // Customer Confirmation Email (non-fatal if delivery fails after primary support notification)
      try {
        const confirmation = buildContactConfirmationEmail({
          name: nameCheck.sanitized,
          locale: locale || language,
        });
        const customerPayload = buildEmailPayload({
          type: "applicant_autoresponder",
          customerEmail: emailPolicy.sanitized,
          subject: confirmation.subject,
          text: confirmation.text,
          html: confirmation.html,
          idempotencyKey: `contact-${safeSubmissionId}-customer`,
        });
        await sendEmail(customerPayload);
      } catch (autoErr) {
        console.error("[DELIVERY_ERROR] Contact customer confirmation dispatch failed (non-fatal):", summarizeError(autoErr));
      }

      return Response.json({ ok: true });
    } catch (emailError) {
      console.error("[DELIVERY_ERROR] Contact notification dispatch failed:", summarizeError(emailError));
      return Response.json(
        { ok: false, code: emailError.statusCode === 409 ? "EMAIL_CONFLICT" : "EMAIL_DELIVERY_FAILED", error: "Failed to dispatch email. Please try again later." },
        { status: emailError.statusCode || 502 }
      );
    }
  } catch (error) {
    console.error("[API_ERROR] Contact request failed:", summarizeError(error));
    return Response.json({ ok: false, code: "INTERNAL_SERVER_ERROR", error: "Failed to process request" }, { status: 500 });
  }
}
