import { searchUsers } from '../services/user.service.js';

export async function search(req, res, next) {
  try {
    const { q } = req.query;
    const users = await searchUsers(q, req.userId);
    res.json({ users });
  } catch (err) {
    next(err);
  }
}
