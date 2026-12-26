/**
 * Minimal Kavenegar REST client for OTP delivery (verify/lookup).
 * Official docs: https://kavenegar.com/rest.html
 *
 * Pattern ported from this user's garajivo project (backend/src/lib/kavenegar-client.ts),
 * which has the same rules proven out in production:
 *  - the request URL contains the API key (and, for GET, the text): it is NEVER logged and NEVER put in errors;
 *  - every request has a timeout;
 *  - failures are classified so callers can decide between "retry", "give up" and "do not retry blindly":
 *      connect   the request certainly did not reach the provider (refused / DNS / connect timeout) => safe to resend
 *      network   connection broke or timed out after the request may have been sent => AMBIGUOUS
 *      api       the provider answered with an error code (`code` is Kavenegar's return status)
 *      malformed the provider answered with something that is not the documented JSON
 */

export type KavenegarFailure = 'connect' | 'network' | 'api' | 'malformed';

export class KavenegarError extends Error {
  constructor(
    readonly kind: KavenegarFailure,
    message: string,
    /** Kavenegar `return.status` (or the HTTP status when the body had none). */
    readonly code: number | null = null,
  ) {
    super(message);
    this.name = 'KavenegarError';
  }
}

export interface KavenegarOptions {
  apiKey: string;
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
  baseUrl?: string;
}

/** `cause.code` values of undici/Node errors that mean the request never left the machine. */
const PRE_CONNECT_CODES = new Set([
  'ECONNREFUSED',
  'ENOTFOUND',
  'EAI_AGAIN',
  'ENETUNREACH',
  'EHOSTUNREACH',
  'UND_ERR_CONNECT_TIMEOUT',
]);

interface Envelope<T> {
  return?: { status?: number; message?: string };
  entries?: T[] | T;
}

export class KavenegarClient {
  private readonly timeoutMs: number;
  private readonly fetchImpl: typeof fetch;
  private readonly baseUrl: string;

  constructor(private readonly opts: KavenegarOptions) {
    this.timeoutMs = opts.timeoutMs ?? 8000;
    this.fetchImpl = opts.fetchImpl ?? fetch;
    this.baseUrl = opts.baseUrl ?? 'https://api.kavenegar.com/v1';
  }

  /**
   * Calls `{base}/{apiKey}/{path}.json`. GET puts params in the query (URL-encoded); POST sends them as a
   * form body (used for sms/send so long texts and the key-bearing URL stay short).
   */
  async call<T = unknown>(
    path: string,
    params: Record<string, string>,
    method: 'GET' | 'POST' = 'GET',
  ): Promise<T[]> {
    const url = `${this.baseUrl}/${encodeURIComponent(this.opts.apiKey)}/${path}.json`;
    const body = new URLSearchParams(params);
    let res: Response;
    try {
      res =
        method === 'GET'
          ? await this.fetchImpl(`${url}?${body}`, { signal: AbortSignal.timeout(this.timeoutMs) })
          : await this.fetchImpl(url, {
              method: 'POST',
              headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
              body,
              signal: AbortSignal.timeout(this.timeoutMs),
            });
    } catch (err) {
      // No `cause` is attached: undici errors can carry the request URL (and with it the API key / the text).
      const code = (err as { cause?: { code?: string } }).cause?.code;
      if (code && PRE_CONNECT_CODES.has(code))
        throw new KavenegarError('connect', 'Kavenegar is unreachable');
      throw new KavenegarError('network', 'Kavenegar request failed (network or timeout)');
    }

    let payload: Envelope<T> | undefined;
    try {
      payload = (await res.json()) as Envelope<T>;
    } catch {
      payload = undefined;
    }
    const status = payload?.return?.status;
    if (typeof status !== 'number') {
      throw new KavenegarError(
        'malformed',
        `Unexpected Kavenegar response (http ${res.status})`,
        res.ok ? null : res.status,
      );
    }
    if (status !== 200) throw new KavenegarError('api', `Kavenegar returned status ${status}`, status);
    const entries = payload?.entries;
    return Array.isArray(entries) ? entries : entries === undefined ? [] : [entries];
  }

  /** OTP: template based "verify/lookup" (top priority line, never filtered). */
  async verifyLookup(receptor: string, token: string, template: string): Promise<void> {
    await this.call('verify/lookup', { receptor, token, template });
  }
}
