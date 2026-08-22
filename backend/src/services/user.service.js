import bcrypt from 'bcrypt';
import User from '../models/User.js';

const SALT_ROUNDS = 10;

const AVATAR_COLORS = ['#4C56F0', '#21C99A', '#FF6152', '#F0A04C', '#7B61FF'];
const randomColor = () => AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];

export async function registerUser({ name, email, password }) {
  const existing = await User.findOne({ email });
  if (existing) {
    const err = new Error('An account with this email already exists');
    err.status = 409;
    throw err;
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const user = await User.create({ name, email, passwordHash, avatarColor: randomColor() });
  return user;
}

export async function validateCredentials({ email, password }) {
  const user = await User.findOne({ email });
  if (!user) {
    const err = new Error('Invalid email or password');
    err.status = 401;
    throw err;
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    const err = new Error('Invalid email or password');
    err.status = 401;
    throw err;
  }

  return user;
}

export async function searchUsers(query, excludeUserId) {
  const filter = {
    _id: { $ne: excludeUserId },
    ...(query ? { name: { $regex: query, $options: 'i' } } : {}),
  };
  return User.find(filter).select('name email avatarColor status').limit(20);
}

export async function setUserStatus(userId, status) {
  return User.findByIdAndUpdate(
    userId,
    { status, lastSeenAt: new Date() },
    { new: true }
  );
}
