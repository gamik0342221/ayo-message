import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'ayo-message-secret-key-change-in-production';

export interface JWTPayload {
  userId: number;
  username: string;
  isAdmin: boolean;
}

export function hashPassword(password: string): string {
  return bcrypt.hashSync(password, 10);
}

export function verifyPassword(password: string, hash: string): boolean {
  return bcrypt.compareSync(password, hash);
}

export function generateToken(payload: JWTPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '30d' });
}

export function verifyToken(token: string): JWTPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as JWTPayload;
  } catch {
    return null;
  }
}

export function getSubscriptionLimits(subscriptionType: string, isPremium: boolean) {
  if (isPremium) {
    return {
      maxAccounts: -1, // unlimited
      maxChats: -1, // unlimited
      minInterval: 10000, // 10 seconds
      maxMessagesPerDay: -1, // unlimited
      addSignature: false
    };
  }

  if (subscriptionType === 'none') {
    return {
      maxAccounts: 0,
      maxChats: 0,
      minInterval: 900000, // 15 minutes
      maxMessagesPerDay: 0,
      addSignature: true
    };
  }

  // Basic subscription
  return {
    maxAccounts: 3,
    maxChats: 200,
    minInterval: 900000, // 15 minutes
    maxMessagesPerDay: 100,
    addSignature: true
  };
}

export function hasActiveSubscription(user: { subscriptionType: string; subscriptionExpiry: number | null }): boolean {
  if (user.subscriptionType === 'none') return false;
  if (!user.subscriptionExpiry) return false;
  return user.subscriptionExpiry > Date.now();
}
