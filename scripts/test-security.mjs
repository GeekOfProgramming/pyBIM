import assert from 'node:assert';
import { escapeHtml, isValidEmail, applySecurityHeaders } from '../lib/security.js';
import { getClientIp, checkRateLimit, _getRateLimitMapSize, _clearRateLimitMap } from '../lib/rateLimit.js';
import { signToken, verifyToken, authenticateUser } from '../lib/auth.js';

console.log('=== RUNNING TARGETED SECURITY TESTS ===');

// 1. escapeHtml tests
console.log('1. Testing escapeHtml...');
assert.strictEqual(escapeHtml('<script>alert(1)</script>'), '&lt;script&gt;alert(1)&lt;&#x2F;script&gt;');
assert.strictEqual(escapeHtml('hello & "world" \'test\' / path'), 'hello &amp; &quot;world&quot; &#39;test&#39; &#x2F; path');
assert.strictEqual(escapeHtml(null), '');
assert.strictEqual(escapeHtml(undefined), '');
assert.strictEqual(escapeHtml(123), '123');
assert.strictEqual(escapeHtml('Normal Company Name'), 'Normal Company Name');
console.log('   ✓ escapeHtml sanitized all test vectors correctly');

// 2. isValidEmail tests
console.log('2. Testing isValidEmail...');
assert.strictEqual(isValidEmail('test@pybim.com'), true);
assert.strictEqual(isValidEmail('first.last@enterprise.co.uk'), true);
assert.strictEqual(isValidEmail('invalid-email'), false);
assert.strictEqual(isValidEmail(''), false);
assert.strictEqual(isValidEmail('<script>@company.com'), false);
assert.strictEqual(isValidEmail('user@company..com'), false);
assert.strictEqual(isValidEmail('user@.company.com'), false);
console.log('   ✓ isValidEmail filtered email formats correctly');

// 3. getClientIp tests
console.log('3. Testing getClientIp header precedence...');
const cfReq = {
  headers: new Headers([
    ['cf-connecting-ip', '203.0.113.195'],
    ['x-real-ip', '198.51.100.1'],
    ['x-forwarded-for', '192.0.2.1']
  ])
};
assert.strictEqual(getClientIp(cfReq), '203.0.113.195', 'cf-connecting-ip must take precedence over forwarded-for');

const proxyReq = {
  headers: new Headers([
    ['x-forwarded-for', '198.51.100.77, 10.0.0.1']
  ])
};
assert.strictEqual(getClientIp(proxyReq), '198.51.100.77', 'first IP from x-forwarded-for must be selected when no cf-connecting-ip');
console.log('   ✓ getClientIp verified Cloudflare header priority');

// 4. checkRateLimit tests
console.log('4. Testing checkRateLimit...');
const ip = '198.51.100.99';
for (let i = 0; i < 5; i++) {
  const result = checkRateLimit(ip, 'test-burst', 5, 10000);
  assert.strictEqual(result.allowed, true);
  assert.strictEqual(result.remaining, 4 - i);
}
const overLimit = checkRateLimit(ip, 'test-burst', 5, 10000);
assert.strictEqual(overLimit.allowed, false);
assert.strictEqual(overLimit.remaining, 0);
console.log('   ✓ checkRateLimit correctly enforced window and throttled excessive requests');

// 4b. Rate limit map capacity, bounded FIFO eviction, and overflow resilience
console.log('4b. Testing rate limit bounded capacity and FIFO eviction...');
_clearRateLimitMap();

// Insert an initial batch of 1,000 distinct IPs
for (let i = 0; i < 1000; i++) {
  checkRateLimit(`10.0.0.${i}`, 'test-action', 5, 60000);
}
assert.strictEqual(_getRateLimitMapSize(), 1000, 'Initial 1000 entries should be tracked');

// Throttled target IP (inserted into active tracking)
const victimIp = '198.51.100.222';
for (let i = 0; i < 5; i++) {
  checkRateLimit(victimIp, 'test-action', 5, 60000);
}
const preOverflowCheck = checkRateLimit(victimIp, 'test-action', 5, 60000);
assert.strictEqual(preOverflowCheck.allowed, false, 'Target IP must be blocked before overflow');

// Flood with 1,200 additional unique IPs to push past MAX_MAP_ENTRIES (2,000)
for (let i = 0; i < 1200; i++) {
  checkRateLimit(`172.16.${Math.floor(i / 250)}.${i % 250}`, 'test-action', 5, 60000);
}

// Bounded capacity verification: Map size must NOT exceed MAX_MAP_ENTRIES (2000)
const postOverflowSize = _getRateLimitMapSize();
assert.ok(
  postOverflowSize <= 2000 && postOverflowSize > 0,
  `Map size (${postOverflowSize}) must remain bounded <= 2000`
);

// Crucial Regression Check: Target IP must NOT have been wiped by overflow
// (Old bug: map was completely cleared on overflow, resetting blocked attacker counters)
const postOverflowCheck = checkRateLimit(victimIp, 'test-action', 5, 60000);
assert.strictEqual(
  postOverflowCheck.allowed,
  false,
  'Recently throttled IP must remain blocked after map overflow eviction'
);
console.log('   ✓ Rate limiter enforced bounded capacity and FIFO eviction without wiping active throttles');


// 5. Auth tests (fail-closed behavior)
console.log('5. Testing auth fail-closed behavior...');
delete process.env.JWT_SECRET;
await assert.rejects(
  async () => await signToken({ user: 'test' }),
  /JWT_SECRET is not configured/
);
assert.strictEqual(await verifyToken('dummy-token'), null);
assert.strictEqual(await authenticateUser('test@pybim.com', 'wrongpassword'), null);

process.env.JWT_SECRET = 'super-secret-test-key-minimum-32-characters-long';
const token = await signToken({ sub: 'user-123', email: 'test@pybim.com' });
assert.ok(typeof token === 'string' && token.length > 20);
const payload = await verifyToken(token);
assert.strictEqual(payload.sub, 'user-123');
assert.strictEqual(payload.email, 'test@pybim.com');
console.log('   ✓ Auth verified token signing, verification, and fail-closed state');

// 6. Security headers test
console.log('6. Testing applySecurityHeaders...');
const mockResponse = {
  headers: new Headers()
};
applySecurityHeaders(mockResponse, true);
assert.strictEqual(mockResponse.headers.get('X-Content-Type-Options'), 'nosniff');
assert.strictEqual(mockResponse.headers.get('X-Frame-Options'), 'SAMEORIGIN');
assert.strictEqual(mockResponse.headers.get('Referrer-Policy'), 'strict-origin-when-cross-origin');
assert.strictEqual(mockResponse.headers.get('X-XSS-Protection'), '0');
assert.strictEqual(mockResponse.headers.get('X-Robots-Tag'), 'noindex, nofollow');
console.log('   ✓ Security headers applied correctly');

// 7. FORM-01 Form Validation & Corporate Eligibility Suite
console.log('7. Integrating FORM-01 Form Validation & Corporate Eligibility Suite...');
await import('./test-form-validation.mjs');

// 8. FORM-01 Full Connection Chain Integration Suite
console.log('8. Integrating FORM-01 Full Connection Chain Integration Suite...');
await import('./test-form-e2e.mjs');

// 9. TECH-PRIVACY-LOGGING-01 Privacy-Safe Application Logging Regression Suite
console.log('9. Testing Privacy-Safe Application Logging (TECH-PRIVACY-LOGGING-01)...');
{
  const fs = await import('node:fs');
  const { summarizeError } = await import('../lib/security.js');
  const { sendEmail } = await import('../lib/emailDelivery.js');
  const { verifyTurnstileToken } = await import('../lib/formValidation.js');
  const { POST: contactPost } = await import('../app/api/contact/route.js');
  const { POST: earlyAccessPost } = await import('../app/api/early-access/route.js');
  const { POST: roiPost } = await import('../app/api/roi-matrix/eligibility/route.js');

  const capturedLogs = [];
  const origWarn = console.warn;
  const origError = console.error;
  console.warn = (...args) => capturedLogs.push(args.map(a => (typeof a === 'string' ? a : JSON.stringify(a))).join(' '));
  console.error = (...args) => capturedLogs.push(args.map(a => (typeof a === 'string' ? a : JSON.stringify(a))).join(' '));

  const origFetch = global.fetch;
  const origMockDelivery = process.env.MOCK_EMAIL_DELIVERY;
  const origEmailTransport = process.env.EMAIL_TRANSPORT;
  const origResendKey = process.env.RESEND_API_KEY;
  const origContactTo = process.env.CONTACT_TO;
  const origEmailFrom = process.env.EMAIL_FROM;
  const origTurnstileSecret = process.env.TURNSTILE_SECRET_KEY;

  try {
    // 9a. summarizeError strict exact-match allowlisting & malformed input safety
    const err = new Error('Leak user@synthetic-domain.invalid and sk_test_secret_999');
    err.name = 'EmailDeliveryError';
    err.code = 'RESEND_DISPATCH_ERROR';
    err.statusCode = 502;
    const summary = summarizeError(err);
    assert.strictEqual(summary, 'EmailDeliveryError(code=RESEND_DISPATCH_ERROR,status=502)');
    assert.ok(!summary.includes('synthetic-domain.invalid'));
    assert.ok(!summary.includes('sk_test_secret_999'));

    // Arbitrary values matching old regexes must be rejected
    const regexBypassAttempt = {
      name: 'SyntheticPrivateName',
      code: 'SYNTHETIC_SECRET_TOKEN',
      statusCode: 502,
      message: 'ShouldNeverAppear',
    };
    assert.strictEqual(summarizeError(regexBypassAttempt), 'Error(status=502)');

    // Unknown names/codes, invalid statuses, and non-object inputs
    assert.strictEqual(summarizeError({ name: 'CustomAppError', code: 'UNKNOWN_UPPER_CODE', statusCode: 99 }), 'Error');
    assert.strictEqual(summarizeError({ name: 'FetchError', code: 'ECONNRESET', status: 600 }), 'FetchError(code=ECONNRESET)');
    assert.strictEqual(summarizeError({ name: 'TypeError', statusCode: 404.5 }), 'TypeError');
    assert.strictEqual(summarizeError({ name: 'Error', status: '500' }), 'Error');
    assert.strictEqual(summarizeError(null), 'UnknownError');
    assert.strictEqual(summarizeError(undefined), 'UnknownError');
    assert.strictEqual(summarizeError('secret-string'), 'UnknownError');
    assert.strictEqual(summarizeError(42), 'UnknownError');
    assert.strictEqual(summarizeError(['secret-array']), 'UnknownError');

    // 9b. Contact, Early Access, ROI rate limits omit IP
    const rateLimitedRoutes = [
      [contactPost, 'http://localhost/api/contact', '203.0.113.45'],
      [earlyAccessPost, 'http://localhost/api/early-access', '203.0.113.46'],
      [roiPost, 'http://localhost/api/roi-matrix/eligibility', '203.0.113.47'],
    ];
    for (const [handler, url, ip] of rateLimitedRoutes) {
      for (let i = 0; i < 6; i++) {
        const res = await handler(new Request(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'cf-connecting-ip': ip },
          body: JSON.stringify({}),
        }));
        if (i === 5) assert.strictEqual(res.status, 429);
      }
    }

    // 9c. Turnstile hostname mismatch, action mismatch & fetch error logs
    process.env.TURNSTILE_SECRET_KEY = 'synthetic-turnstile-secret-123';
    global.fetch = async () => new Response(
      JSON.stringify({ success: true, hostname: 'synthetic-evil-host.invalid', action: 'synthetic-evil-action' }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
    const tsHostRes = await verifyTurnstileToken('synthetic-ts-token-123', '203.0.113.48', 'contact', { isProduction: true });
    assert.strictEqual(tsHostRes.ok, false);
    assert.strictEqual(tsHostRes.code, 'TURNSTILE_HOSTNAME_MISMATCH');

    global.fetch = async () => new Response(
      JSON.stringify({ success: true, hostname: 'www.pybim.com', action: 'synthetic-unexpected-action-999' }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
    const tsActionRes = await verifyTurnstileToken('synthetic-ts-token-123', '203.0.113.48', 'contact', { isProduction: true });
    assert.strictEqual(tsActionRes.ok, false);
    assert.strictEqual(tsActionRes.code, 'TURNSTILE_ACTION_MISMATCH');

    global.fetch = async () => {
      const e = new Error('Synthetic network failure for token=synthetic-ts-token-123');
      e.name = 'FetchError';
      e.code = 'ECONNRESET';
      throw e;
    };
    const tsErrRes = await verifyTurnstileToken('synthetic-ts-token-123', '203.0.113.48', 'contact', { isProduction: true });
    assert.strictEqual(tsErrRes.ok, false);
    assert.strictEqual(tsErrRes.code, 'TURNSTILE_SERVICE_UNAVAILABLE');

    // 9d. Resend provider error metadata allowlisting & raw message isolation
    delete process.env.MOCK_EMAIL_DELIVERY;
    process.env.EMAIL_TRANSPORT = 'resend';
    process.env.RESEND_API_KEY = 're_synthetic_test_key_12345';
    process.env.CONTACT_TO = 'support@pybim.com';
    process.env.EMAIL_FROM = 'pyBIM Support <support@pybim.com>';

    // Allowlisted provider name + sensitive message must not leak message
    global.fetch = async () => new Response(
      JSON.stringify({ name: 'validation_error', message: 'Sensitive provider leak synthetic-user@example-corp.invalid sk_test_secret_999' }),
      { status: 422, headers: { 'Content-Type': 'application/json' } }
    );
    await assert.rejects(
      async () => sendEmail({ to: 'support@pybim.com', from: 'support@pybim.com', subject: 'Test', text: 'Test' }, { isProduction: true }),
      (thrown) => thrown.code === 'RESEND_DISPATCH_ERROR' && !thrown.message.includes('synthetic-user@example-corp.invalid')
    );

    // Unknown provider name matching old regex must map to generic category
    global.fetch = async () => new Response(
      JSON.stringify({ name: 'syntheticPrivateIdentifier', message: 'Raw provider details' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
    await assert.rejects(
      async () => sendEmail({ to: 'support@pybim.com', from: 'support@pybim.com', subject: 'Test', text: 'Test' }, { isProduction: true }),
      (thrown) => thrown.code === 'RESEND_DISPATCH_ERROR' && thrown.statusCode === 502 && !thrown.message.includes('Raw provider details')
    );

    // Malformed non-JSON provider response
    global.fetch = async () => new Response('not-json-provider-body', { status: 502 });
    await assert.rejects(
      async () => sendEmail({ to: 'support@pybim.com', from: 'support@pybim.com', subject: 'Test', text: 'Test' }, { isProduction: true }),
      (thrown) => thrown.code === 'RESEND_DISPATCH_ERROR' && thrown.statusCode === 502
    );

    const joined = capturedLogs.join('\n');
    const forbiddenValues = [
      '203.0.113.45',
      '203.0.113.46',
      '203.0.113.47',
      '203.0.113.48',
      'synthetic-user@example-corp.invalid',
      'synthetic-evil-host.invalid',
      'synthetic-evil-action',
      'synthetic-unexpected-action-999',
      'syntheticPrivateIdentifier',
      'Raw provider details',
      'not-json-provider-body',
      'synthetic-ts-token-123',
      'synthetic-turnstile-secret-123',
      'sk_test_secret_999',
      're_synthetic_test_key_12345',
    ];
    for (const val of forbiddenValues) {
      assert.ok(!joined.includes(val), `Sensitive synthetic value leaked in logs: ${val}`);
    }
    for (const expectedEvent of [
      '[SECURITY_RATE_LIMIT]',
      '[SECURITY_TURNSTILE_HOSTNAME_MISMATCH]',
      '[SECURITY_TURNSTILE_ACTION_MISMATCH]',
      '[SECURITY_TURNSTILE_ERROR]',
      '[DELIVERY_ERROR_RESEND]',
      'unknown_provider_error',
    ]) {
      assert.ok(joined.includes(expectedEvent), `Expected operational event missing from logs: ${expectedEvent}`);
    }

    // 9e. Source-level guard across all route/helper files (including Next.js-bundled routes)
    const guardedFiles = [
      '../app/api/auth/login/route.js',
      '../app/api/careers/spontaneous/route.js',
      '../app/api/contact/route.js',
      '../app/api/early-access/route.js',
      '../app/api/roi-matrix/eligibility/route.js',
      '../lib/emailDelivery.js',
      '../lib/formValidation.js',
    ];
    const unsafePatterns = [
      /console\.\w+\([^;]*clientIp/,
      /console\.\w+\([^;]*emailPolicy\.domain/,
      /console\.\w+\([^;]*\$\{email\}/,
      /console\.\w+\([^;]*company_website_url/,
      /console\.\w+\([^;]*\.message\b/,
      /console\.\w+\([^;]*safeErrorMsg/,
      /console\.\w+\([^;]*result\.hostname/,
      /console\.\w+\([^;]*result\.action/,
    ];
    for (const rel of guardedFiles) {
      const src = fs.readFileSync(new URL(rel, import.meta.url), 'utf8');
      for (const pat of unsafePatterns) {
        assert.ok(!pat.test(src), `Unsafe logging pattern ${pat} found in ${rel}`);
      }
    }
    console.log('   ✓ All synthetic PII/secrets absent from logs and operational events preserved');
  } finally {
    console.warn = origWarn;
    console.error = origError;
    global.fetch = origFetch;
    if (origMockDelivery === undefined) delete process.env.MOCK_EMAIL_DELIVERY; else process.env.MOCK_EMAIL_DELIVERY = origMockDelivery;
    if (origEmailTransport === undefined) delete process.env.EMAIL_TRANSPORT; else process.env.EMAIL_TRANSPORT = origEmailTransport;
    if (origResendKey === undefined) delete process.env.RESEND_API_KEY; else process.env.RESEND_API_KEY = origResendKey;
    if (origContactTo === undefined) delete process.env.CONTACT_TO; else process.env.CONTACT_TO = origContactTo;
    if (origEmailFrom === undefined) delete process.env.EMAIL_FROM; else process.env.EMAIL_FROM = origEmailFrom;
    if (origTurnstileSecret === undefined) delete process.env.TURNSTILE_SECRET_KEY; else process.env.TURNSTILE_SECRET_KEY = origTurnstileSecret;
  }
}

// 10. TECH-SMTP-TLS-01 Email Transport Policy & Mandatory SMTP TLS Suite
console.log('10. Testing Email Transport Policy & Mandatory SMTP TLS (TECH-SMTP-TLS-01)...');
{
  const net = await import('node:net');
  const {
    getEmailConfig,
    isEmailConfigured,
    checkEmailConfiguration,
    parseSmtpPort,
    buildSmtpTransportConfig,
    sendEmail,
  } = await import('../lib/emailDelivery.js');

  const envBackup = {
    NODE_ENV: process.env.NODE_ENV,
    EMAIL_TRANSPORT: process.env.EMAIL_TRANSPORT,
    RESEND_API_KEY: process.env.RESEND_API_KEY,
    MOCK_EMAIL_DELIVERY: process.env.MOCK_EMAIL_DELIVERY,
    SMTP_HOST: process.env.SMTP_HOST,
    SMTP_PORT: process.env.SMTP_PORT,
    SMTP_USER: process.env.SMTP_USER,
    SMTP_PASS: process.env.SMTP_PASS,
    CONTACT_TO: process.env.CONTACT_TO,
    EMAIL_FROM: process.env.EMAIL_FROM,
  };

  const origFetch = global.fetch;

  try {
    delete process.env.MOCK_EMAIL_DELIVERY;
    process.env.CONTACT_TO = 'support@pybim.com';
    process.env.EMAIL_FROM = 'pyBIM Support <support@pybim.com>';

    // 10a. Valid production Resend config
    process.env.EMAIL_TRANSPORT = 'resend';
    process.env.RESEND_API_KEY = 're_synthetic_prod_key_12345';
    assert.strictEqual(getEmailConfig({ isProduction: true }).transport, 'resend');
    assert.strictEqual(checkEmailConfiguration({ isProduction: true }).ok, true);

    // 10b. Missing production Resend credentials fails closed
    delete process.env.RESEND_API_KEY;
    assert.strictEqual(checkEmailConfiguration({ isProduction: true }).ok, false);
    assert.strictEqual(checkEmailConfiguration({ isProduction: true }).statusCode, 503);

    // 10c. Missing or invalid transport in production fails closed
    process.env.RESEND_API_KEY = 're_synthetic_prod_key_12345';
    delete process.env.EMAIL_TRANSPORT;
    assert.strictEqual(getEmailConfig({ isProduction: true }).transport, 'unconfigured');
    assert.strictEqual(checkEmailConfiguration({ isProduction: true }).ok, false);

    process.env.EMAIL_TRANSPORT = 'sendmail';
    assert.strictEqual(getEmailConfig({ isProduction: true }).transport, 'unconfigured');
    assert.strictEqual(checkEmailConfiguration({ isProduction: true }).ok, false);

    // 10d. Production SMTP & mock rejection (including NODE_ENV=production bypass attempt)
    process.env.EMAIL_TRANSPORT = 'smtp';
    process.env.SMTP_HOST = 'smtp.example.invalid';
    process.env.SMTP_PORT = '587';
    process.env.SMTP_USER = 'synthetic-user';
    process.env.SMTP_PASS = 'synthetic-pass';
    assert.strictEqual(getEmailConfig({ isProduction: true }).transport, 'unconfigured');
    assert.strictEqual(checkEmailConfiguration({ isProduction: true }).ok, false);
    await assert.rejects(
      async () => sendEmail({ to: 'support@pybim.com', from: 'support@pybim.com', subject: 'Test', text: 'Test' }, { isProduction: true }),
      (e) => e.statusCode === 503
    );

    process.env.NODE_ENV = 'production';
    process.env.MOCK_EMAIL_DELIVERY = 'true';
    assert.strictEqual(getEmailConfig({ isProduction: false }).transport, 'unconfigured');
    assert.strictEqual(checkEmailConfiguration({ isProduction: false }).ok, false);
    delete process.env.MOCK_EMAIL_DELIVERY;
    process.env.NODE_ENV = envBackup.NODE_ENV;

    // 10e. No fallback from failed Resend delivery to SMTP
    process.env.EMAIL_TRANSPORT = 'resend';
    process.env.RESEND_API_KEY = 're_synthetic_prod_key_12345';
    global.fetch = async () => new Response(JSON.stringify({ name: 'internal_server_error' }), { status: 500 });
    await assert.rejects(
      async () => sendEmail({ to: 'support@pybim.com', from: 'support@pybim.com', subject: 'Test', text: 'Test' }, { isProduction: true }),
      (e) => e.code === 'RESEND_DISPATCH_ERROR'
    );

    // 10f. Non-production SMTP TLS config: port 465 implicit TLS & port 587 mandatory STARTTLS
    process.env.EMAIL_TRANSPORT = 'smtp';
    process.env.SMTP_PORT = '465';
    const cfg465 = buildSmtpTransportConfig();
    assert.strictEqual(cfg465.port, 465);
    assert.strictEqual(cfg465.secure, true);
    assert.strictEqual(cfg465.tls.rejectUnauthorized, true);

    process.env.SMTP_PORT = '587';
    const cfg587 = buildSmtpTransportConfig();
    assert.strictEqual(cfg587.port, 587);
    assert.strictEqual(cfg587.secure, false);
    assert.strictEqual(cfg587.requireTLS, true);
    assert.strictEqual(cfg587.tls.rejectUnauthorized, true);

    // 10g. Invalid SMTP port rejection
    for (const badPort of ['abc', '0', '70000', '-1', '587.5']) {
      process.env.SMTP_PORT = badPort;
      assert.strictEqual(parseSmtpPort(badPort), null);
      assert.strictEqual(isEmailConfigured({ isProduction: false }), false);
      assert.throws(() => buildSmtpTransportConfig(), (e) => e.code === 'SMTP_NOT_CONFIGURED');
    }

    // 10h. STARTTLS failure without plaintext fallback against isolated local TCP socket
    const fakePlainSmtp = net.createServer((socket) => {
      socket.write('220 localhost ESMTP FakePlaintext\r\n');
      socket.on('data', (chunk) => {
        const line = chunk.toString('utf8');
        if (line.startsWith('EHLO') || line.startsWith('HELO')) {
          socket.write('250-localhost\r\n250 AUTH PLAIN LOGIN\r\n');
        } else {
          socket.end('500 Plaintext refused\r\n');
        }
      });
    });
    await new Promise((resolve) => fakePlainSmtp.listen(0, '127.0.0.1', resolve));
    const addr = fakePlainSmtp.address();
    try {
      process.env.SMTP_HOST = '127.0.0.1';
      process.env.SMTP_PORT = String(addr.port);
      await assert.rejects(
        async () => sendEmail({ to: 'support@pybim.com', from: 'support@pybim.com', subject: 'TLS Check', text: 'TLS Check' }, { isProduction: false })
      );
    } finally {
      await new Promise((resolve) => fakePlainSmtp.close(resolve));
    }

    console.log('   ✓ Production Resend-only policy and mandatory SMTP TLS verified');
  } finally {
    global.fetch = origFetch;
    for (const [k, v] of Object.entries(envBackup)) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
  }
}

// 11. TEST-EMAIL-LOCALIZATION-01: Transactional Email Localization & Positioning Regression Suite
console.log('11. Testing Transactional Email Localization & Positioning (TEST-EMAIL-LOCALIZATION-01)...');
{
  const {
    resolveEmailLocale,
    buildContactConfirmationEmail,
    buildRoiConfirmationEmail,
    buildEarlyAccessConfirmationEmail,
  } = await import('../lib/customerConfirmationEmails.js');
  const { _getMockSentEmails, _clearMockSentEmails } = await import('../lib/emailDelivery.js');
  const { POST: earlyAccessPost } = await import('../app/api/early-access/route.js');

  // 11a. Locale resolution & normalization
  assert.strictEqual(resolveEmailLocale('en'), 'en');
  assert.strictEqual(resolveEmailLocale('it'), 'it');
  assert.strictEqual(resolveEmailLocale('de'), 'de');
  assert.strictEqual(resolveEmailLocale(' IT '), 'it');
  assert.strictEqual(resolveEmailLocale('DE'), 'de');
  assert.strictEqual(resolveEmailLocale(undefined), 'en');
  assert.strictEqual(resolveEmailLocale(null), 'en');
  assert.strictEqual(resolveEmailLocale('fr'), 'en');
  assert.strictEqual(resolveEmailLocale(123), 'en');
  assert.strictEqual(resolveEmailLocale({}), 'en');

  // 11b. Early Access template builder across EN/IT/DE + XSS escaping + positioning
  const eaEn = buildEarlyAccessConfirmationEmail({ name: 'Alice <script>alert(1)</script>', referenceId: 'PYBIM-APP-123<b>', locale: 'en' });
  assert.strictEqual(eaEn.subject, 'Confirmation of Your pyBIM Early Access Request');
  assert.ok(eaEn.html.includes('// EXPRESSION OF INTEREST RECEIVED'));
  assert.ok(eaEn.html.includes('Your Request Has Been Received'));
  assert.ok(eaEn.html.includes('Application Reference: PYBIM-APP-123&lt;b&gt;'));
  assert.ok(eaEn.html.includes('Alice &lt;script&gt;alert(1)&lt;'));
  assert.ok(!eaEn.html.includes('<script>'));
  assert.ok(!eaEn.html.includes('deploying pyBIM sovereign AI infrastructure'));
  assert.ok(eaEn.text.includes('Application Reference: PYBIM-APP-123<b>'));
  assert.ok(eaEn.text.includes('The pyBIM Engineering Team'));

  const eaIt = buildEarlyAccessConfirmationEmail({ name: 'Marco', referenceId: 'PYBIM-APP-456', locale: 'it' });
  assert.strictEqual(eaIt.subject, 'Conferma di ricezione della richiesta Early Access | pyBIM');
  assert.ok(eaIt.html.includes('// MANIFESTAZIONE DI INTERESSE RICEVUTA'));
  assert.ok(eaIt.html.includes('Abbiamo ricevuto la tua richiesta'));
  assert.ok(eaIt.html.includes('Codice di riferimento: PYBIM-APP-456'));
  assert.ok(eaIt.text.includes('Gentile Marco,'));
  assert.ok(eaIt.text.includes('Il Team di Ingegneria pyBIM'));

  const eaDe = buildEarlyAccessConfirmationEmail({ name: 'Markus', referenceId: 'PYBIM-APP-789', locale: 'de' });
  assert.strictEqual(eaDe.subject, 'Bestätigung Ihrer Early-Access-Anfrage | pyBIM');
  assert.ok(eaDe.html.includes('// INTERESSENBEKUNDUNG EINGEGANGEN'));
  assert.ok(eaDe.html.includes('Ihre Anfrage ist eingegangen'));
  assert.ok(eaDe.html.includes('Referenznummer: PYBIM-APP-789'));
  assert.ok(eaDe.text.includes('Guten Tag Markus,'));
  assert.ok(eaDe.text.includes('Ihr pyBIM Engineering-Team'));

  // Fallback to EN on unsupported locale
  const eaFallback = buildEarlyAccessConfirmationEmail({ name: 'Claire', referenceId: 'PYBIM-APP-000', locale: 'es' });
  assert.strictEqual(eaFallback.subject, 'Confirmation of Your pyBIM Early Access Request');

  // 11c. ROI confirmation accuracy across EN/IT/DE (no pre-response download-initiated claim)
  const roiEn = buildRoiConfirmationEmail({ name: 'Alice', referenceId: 'ROI-SESS-2026-ABCD', locale: 'en' });
  assert.ok(roiEn.text.includes('generated directly in your browser and is not attached to this email'));
  assert.ok(!roiEn.text.includes('download was initiated'));
  assert.ok(roiEn.html.includes('support@pybim.com'));

  const roiIt = buildRoiConfirmationEmail({ name: 'Marco', referenceId: 'ROI-SESS-2026-ABCD', locale: 'it' });
  assert.ok(roiIt.text.includes('viene generato direttamente nel tuo browser e non è allegato'));
  assert.ok(!roiIt.text.includes('è stato avviato'));

  const roiDe = buildRoiConfirmationEmail({ name: 'Markus', referenceId: 'ROI-SESS-2026-ABCD', locale: 'de' });
  assert.ok(roiDe.text.includes('wird direkt in Ihrem Browser erstellt und ist dieser E-Mail nicht angehängt'));
  assert.ok(!roiDe.text.includes('wurde direkt in Ihrem Browser gestartet'));

  // 11d. Contact confirmation regression preservation
  const cDe = buildContactConfirmationEmail({ name: '<b>Hans</b>', locale: 'de' });
  assert.strictEqual(cDe.subject, 'Wir haben Ihre Projektanfrage erhalten | pyBIM');
  assert.ok(cDe.html.includes('&lt;b&gt;Hans&lt;') && !cDe.html.includes('<b>Hans</b>'));

  // 11e. Early Access route mocked integration (locale propagation + English internal notification + Reply-To)
  const prevMock = process.env.MOCK_EMAIL_DELIVERY;
  const prevNodeEnv = process.env.NODE_ENV;
  const prevTurnstileSecret = process.env.TURNSTILE_SECRET_KEY;
  const origFetchEa = global.fetch;
  try {
    process.env.NODE_ENV = 'development';
    process.env.MOCK_EMAIL_DELIVERY = 'true';
    process.env.TURNSTILE_SECRET_KEY = '1x0000000000000000000000000000000AA';
    global.fetch = async (url) => {
      if (String(url).includes('siteverify')) {
        return new Response(JSON.stringify({ success: true, hostname: 'www.pybim.com', action: 'early-access' }), { status: 200 });
      }
      return origFetchEa(url);
    };
    _clearMockSentEmails();
    const subId = '11111111-2222-4333-8444-555555555555';
    const req = new Request('http://localhost/api/early-access', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-forwarded-for': '203.0.113.77' },
      body: JSON.stringify({
        submissionId: subId,
        name: 'Elena Rostagno',
        companyName: 'Studio BIM Srl',
        email: 'elena@pybim.com',
        phone: '+39 049 000000',
        architecture: 'pyBIM Cloud Connect',
        teamScale: '11-50',
        ecosystem: 'Autodesk Revit',
        securityLevel: 'Standard NDA',
        notes: 'Technical evaluation interest',
        privacyAccepted: true,
        turnstileToken: 'mock-valid-token',
        locale: 'it',
      }),
    });
    const res = await earlyAccessPost(req);
    assert.strictEqual(res.status, 200);
    const json = await res.json();
    assert.strictEqual(json.ok, true);
    assert.ok(json.applicationReference.startsWith('PYBIM-APP-'));

    const sent = _getMockSentEmails();
    assert.strictEqual(sent.length, 2);
    const internal = sent[0];
    const applicant = sent[1];
    assert.ok(internal.subject.includes('[Early Access Application]'), 'Internal notification remains English');
    assert.strictEqual(internal.replyTo, 'elena@pybim.com');
    assert.strictEqual(internal.idempotencyKey, `early-${subId}-staff`);
    assert.strictEqual(applicant.to, 'elena@pybim.com');
    assert.strictEqual(applicant.replyTo, 'support@pybim.com');
    assert.strictEqual(applicant.idempotencyKey, `early-${subId}-applicant`);
    assert.strictEqual(applicant.subject, 'Conferma di ricezione della richiesta Early Access | pyBIM');
    assert.ok(applicant.html.includes('Codice di riferimento:'));
  } finally {
    global.fetch = origFetchEa;
    if (prevMock === undefined) delete process.env.MOCK_EMAIL_DELIVERY; else process.env.MOCK_EMAIL_DELIVERY = prevMock;
    if (prevNodeEnv === undefined) delete process.env.NODE_ENV; else process.env.NODE_ENV = prevNodeEnv;
    if (prevTurnstileSecret === undefined) delete process.env.TURNSTILE_SECRET_KEY; else process.env.TURNSTILE_SECRET_KEY = prevTurnstileSecret;
  }

  console.log('   ✓ Locale resolution, Early Access EN/IT/DE templates, ROI accuracy, and route integration verified');
}

console.log('\n=== ALL TARGETED SECURITY & FORM-01 TESTS PASSED SUCCESSFULLY ===\n');

