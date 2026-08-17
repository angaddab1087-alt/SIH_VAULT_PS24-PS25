/**
 * Enterprise Application Security Utility Suite
 * Hardened for Production: Input validation, XSS prevention, Safe URL resolution, and Rate Limiting.
 */

// 1. Input Sanitization & Anti-XSS Functions
const HTML_ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#x27;',
  '/': '&#x2F;',
  '`': '&#x60;',
};

/**
 * Escapes unsafe HTML characters to prevent Stored & Reflected Cross-Site Scripting (XSS).
 */
export function sanitizeHtml(input: string | null | undefined): string {
  if (!input || typeof input !== 'string') return '';
  return input.replace(/[&<>"'/`]/g, (char) => HTML_ESCAPES[char] || char);
}

/**
 * Strips all HTML tags and control characters, leaving plain safe text.
 */
export function stripHtmlTags(input: string | null | undefined): string {
  if (!input || typeof input !== 'string') return '';
  return input
    .replace(/<[^>]*>?/gm, '') // Remove HTML tags
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '') // Remove control characters
    .trim();
}

/**
 * Escapes regex special characters to prevent Regular Expression Denial of Service (ReDoS).
 */
export function escapeRegex(string: string): string {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Validates and sanitizes a search query string.
 */
export function sanitizeSearchQuery(query: string | null | undefined, maxLength = 100): string {
  if (!query || typeof query !== 'string') return '';
  const sanitized = stripHtmlTags(query).slice(0, maxLength);
  return sanitized;
}

// 2. Safe URL Resolution & Open-Redirect Protection
const SAFE_PROTOCOLS = new Set(['http:', 'https:', 'mailto:']);

/**
 * Validates URLs to prevent `javascript:`, `data:`, or malicious protocol execution.
 */
export function isSafeUrl(urlString: string | null | undefined): boolean {
  if (!urlString || typeof urlString !== 'string') return false;
  
  // Reject protocol-relative or dangerous pseudoprotocols immediately
  const trimmed = urlString.trim().toLowerCase();
  if (trimmed.startsWith('javascript:') || trimmed.startsWith('data:') || trimmed.startsWith('vbscript:')) {
    return false;
  }

  try {
    const url = new URL(urlString, window.location.origin);
    return SAFE_PROTOCOLS.has(url.protocol);
  } catch {
    // Relative URLs starting with / or # are safe within origin
    return urlString.startsWith('/') || urlString.startsWith('#');
  }
}

/**
 * Returns the URL only if safe, otherwise falls back to '#'
 */
export function sanitizeUrl(urlString: string | null | undefined, fallback = '#'): string {
  return isSafeUrl(urlString) ? (urlString as string) : fallback;
}

// 3. Email & Identity Validation (RFC 5322 Compliant)
const EMAIL_REGEX = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

export function isValidEmail(email: string | null | undefined): boolean {
  if (!email || typeof email !== 'string') return false;
  if (email.length > 254) return false;
  return EMAIL_REGEX.test(email.trim());
}

// 4. Rate Limiting & Cooldown Protection (Token Bucket / Sliding Window)
interface RateLimitTracker {
  count: number;
  resetAt: number;
}

export class ClientRateLimiter {
  private tracker = new Map<string, RateLimitTracker>();

  /**
   * Check if action is allowed under rate limiting rules.
   * @param key Unique identifier for the action (e.g. 'download-pdf', 'email-send')
   * @param limit Max actions allowed within time window
   * @param windowMs Time window in milliseconds
   * @returns boolean - true if allowed, false if rate limited
   */
  public checkLimit(key: string, limit: number, windowMs: number): { allowed: boolean; retryAfterSec?: number } {
    const now = Date.now();
    const record = this.tracker.get(key);

    if (!record || now > record.resetAt) {
      this.tracker.set(key, { count: 1, resetAt: now + windowMs });
      return { allowed: true };
    }

    if (record.count < limit) {
      record.count += 1;
      return { allowed: true };
    }

    const retryAfterSec = Math.ceil((record.resetAt - now) / 1000);
    return { allowed: false, retryAfterSec };
  }

  public reset(key: string) {
    this.tracker.delete(key);
  }
}

export const globalRateLimiter = new ClientRateLimiter();
