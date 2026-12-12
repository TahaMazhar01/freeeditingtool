import {
  validateAdminCredentials,
  signToken,
  buildSetCookieHeader
} from '../../lib/auth.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    let body = req.body;
    if (typeof body === 'string') {
      try {
        body = JSON.parse(body);
      } catch {}
    }
    const { username, password } = body || {};

    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password required' });
    }

    const valid = validateAdminCredentials(username, password);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid admin credentials' });
    }

    const token = signToken(valid.username);
    const cookieHeader = buildSetCookieHeader(token);

    res.setHeader('Set-Cookie', cookieHeader);
    return res.status(200).json({ success: true, user: valid });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}
