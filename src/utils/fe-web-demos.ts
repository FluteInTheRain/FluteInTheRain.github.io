// Logic behind the interactive demos of the post fe-how-the-web-works. Pure functions, tested in fe-web-demos.test.ts.

// ---- Cookies: what one request looks like with and without the session cookie ----
export type CookieAction = 'open' | 'login';
export interface Exchange { request: string[]; response: string[]; hasCookie: boolean; loggedIn: boolean }

export function exchange(action: CookieAction, hasCookie: boolean): Exchange {
  const cookieLine = hasCookie ? ['Cookie: session=k3f9'] : [];
  if (action === 'login') {
    return {
      request: ['POST /login', ...cookieLine],
      response: ['200 OK', 'Set-Cookie: session=k3f9; HttpOnly'],
      hasCookie: true,
      loggedIn: true,
    };
  }
  return { request: ['GET /products/43', ...cookieLine], response: ['200 OK'], hasCookie, loggedIn: hasCookie };
}

// ---- Cache: what one visit downloads, and which version of the CSS the visitor sees ----
export type CachePolicy = 'long' | 'ask' | 'hash';
export type Version = 1 | 2;
export type Source = 'download' | 'not-modified' | 'cache';
export interface Visit { html: Source; css: Source; cssName: string; seen: Version }

export const cssName = (policy: CachePolicy, version: Version): string =>
  policy === 'hash' ? (version === 1 ? 'app.3fa9c1.css' : 'app.b72e04.css') : 'app.css';

/** `cached` is the CSS version from the visitor's last visit, or null on the first one. HTML is always `no-cache`. */
export function visit(policy: CachePolicy, server: Version, cached: Version | null): Visit {
  if (cached === null) return { html: 'download', css: 'download', cssName: cssName(policy, server), seen: server };
  const changed = cached !== server;
  if (policy === 'long') return { html: 'not-modified', css: 'cache', cssName: cssName(policy, server), seen: cached };
  if (policy === 'ask') return { html: 'not-modified', css: changed ? 'download' : 'not-modified', cssName: cssName(policy, server), seen: server };
  return { html: changed ? 'download' : 'not-modified', css: changed ? 'download' : 'cache', cssName: cssName(policy, server), seen: server };
}

// ---- Origins ----
export interface OriginPart { part: 'scheme' | 'host' | 'port'; base: string; other: string; same: boolean }

/** Compares two URLs part by part. Returns null when `other` is not a complete http(s) URL. */
export function compareOrigins(base: string, other: string): OriginPart[] | null {
  let a: URL;
  let b: URL;
  try {
    a = new URL(base);
    b = new URL(other);
  } catch {
    return null;
  }
  if (!/^https?:$/.test(b.protocol)) return null;
  const row = (part: OriginPart['part'], x: string, y: string): OriginPart => ({ part, base: x, other: y, same: x === y });
  return [
    row('scheme', a.protocol.slice(0, -1), b.protocol.slice(0, -1)),
    row('host', a.hostname, b.hostname),
    row('port', a.port, b.port),
  ];
}

// ---- XSS ----
export type XssResult = 'text' | 'cookie-stolen' | 'ran-without-cookie';
export const xss = (insert: 'innerHTML' | 'textContent', httpOnly: boolean): XssResult =>
  insert === 'textContent' ? 'text' : httpOnly ? 'ran-without-cookie' : 'cookie-stolen';

// ---- CSRF ----
export type CsrfResult = 'changed' | 'no-cookie' | 'no-token' | 'page-opened';
export interface CsrfCase { trigger: 'form' | 'link'; sameSite: 'None' | 'Lax'; token: boolean }

export const cookieSent = ({ trigger, sameSite }: CsrfCase): boolean => sameSite === 'None' || trigger === 'link';

export function csrf(c: CsrfCase): CsrfResult {
  if (c.trigger === 'link') return 'page-opened';
  if (!cookieSent(c)) return 'no-cookie';
  return c.token ? 'no-token' : 'changed';
}
