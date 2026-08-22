import {
  registerUser,
  validateCredentials,
} from '../services/user.service.js';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/jwt.js';

export async function register(req, res, next) {
  try {
    const user = await registerUser(req.body);
    const accessToken = signAccessToken(user.id);
    const refreshToken = signRefreshToken(user.id);
    res.status(201).json({ user, accessToken, refreshToken });
  } catch (err) {
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const user = await validateCredentials(req.body);
    const accessToken = signAccessToken(user.id);
    const refreshToken = signRefreshToken(user.id);
    res.json({ user, accessToken, refreshToken });
  } catch (err) {
    next(err);
  }
}

export async function refresh(req, res, next) {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(400).json({ message: 'refreshToken is required' });
    }
    const decoded = verifyRefreshToken(refreshToken);
    const accessToken = signAccessToken(decoded.sub);
    res.json({ accessToken });
  } catch (err) {
    err.status = 401;
    err.message = 'Invalid or expired refresh token';
    next(err);
  }
}

// Stateless JWT — logout is a client-side action (discard the tokens).
// Kept as an endpoint for symmetry / future token-blacklisting if needed.
export function logout(_req, res) {
  res.json({ message: 'Logged out' });
}
