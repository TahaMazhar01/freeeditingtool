import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

function loadEnv() {
  if (process.env.FET_SESSION_SECRET) return;
  try {
    const envPath = path.resolve(process.cwd(), '.env.local');
    if (fs.existsSync(envPath)) {
      const content = fs.readFileSync(envPath, 'utf8');
      for (const line of content.split('\n')) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        const [k, ...v] = trimmed.split('=');
        if (k && v.length) process.env[k.trim()] = v.join('=').trim();
      }
    }
  } catch {}
}

const COOKIE_NAME = 'fet_admin_session';

export function parseCookies(cookieHeader) {
  const cookies = {};
  if (!cookieHeader) return cookies;
  for (const part of cookieHeader.split(';')) {
    const [key, ...val] = part.trim().split('=');
    if (key) cookies[key.trim()] = decodeURIComponent(val.join('=').trim());
  }
  return cookies;
}

export function signToken(username) {
  loadEnv();
  const secret =
    process.env.FET_SESSION_SECRET || 'fet_super_secret_session_key_2026';
  const expiresAt = Date.now() + 7 * 24 * 60 * 60 * 1000; // 7 days
  const payload = `${username}:${expiresAt}`;
  const hmac = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('hex');
  return Buffer.from(`${payload}:${hmac}`).toString('base64');
}

export function verifyToken(token) {
  loadEnv();
  if (!token) return null;
  try {
    const decoded = Buffer.from(token, 'base64').toString('utf8');
    const [username, expiresAtStr, hmac] = decoded.split(':');
    if (!username || !expiresAtStr || !hmac) return null;

    const expiresAt = parseInt(expiresAtStr, 10);
    if (isNaN(expiresAt) || Date.now() > expiresAt) return null;

    const secret =
      process.env.FET_SESSION_SECRET || 'fet_super_secret_session_key_2026';
    const expected = crypto
      .createHmac('sha256', secret)
      .update(`${username}:${expiresAt}`)
      .digest('hex');
    if (expected !== hmac) return null;

    return { username, expiresAt };
  } catch {
    return null;
  }
}

export function getAdminUserFromRequest(req) {
  const cookieHeader = req.headers?.cookie || req.headers?.Cookie || '';
  const cookies = parseCookies(cookieHeader);
  const token = cookies[COOKIE_NAME];
  return verifyToken(token);
}

export function buildSetCookieHeader(token, isLogout = false) {
  if (isLogout) {
    return `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`;
  }
  const maxAge = 7 * 24 * 60 * 60; // 7 days in seconds
  return `${COOKIE_NAME}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}`;
}

export function validateAdminCredentials(username, password) {
  loadEnv();
  const validUser = process.env.FET_ADMIN_USER || 'admin';
  const validPass = process.env.FET_ADMIN_PASSWORD || 'FreeEditingTools#2026!';

  if (username === validUser && password === validPass) {
    return { username: validUser, role: 'admin' };
  }
  return null;
}
