import { getAdminUserFromRequest } from '../../lib/auth.js';

export default async function handler(req, res) {
  try {
    const user = getAdminUserFromRequest(req);
    if (!user) {
      return res.status(401).json({ authenticated: false });
    }
    return res
      .status(200)
      .json({
        authenticated: true,
        user: { username: user.username, role: 'admin' }
      });
  } catch (err) {
    return res.status(500).json({ error: 'Auth check failed' });
  }
}
