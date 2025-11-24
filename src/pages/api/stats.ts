import type { APIRoute } from 'astro';
import { getUserStats, getUserById } from '../../lib/db';
import { verifyToken, getSubscriptionLimits, hasActiveSubscription } from '../../lib/auth';

export const GET: APIRoute = async ({ request }) => {
  try {
    const authHeader = request.headers.get('Authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const token = authHeader.substring(7);
    const payload = verifyToken(token);
    
    if (!payload) {
      return new Response(JSON.stringify({ error: 'Invalid token' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const user = getUserById(payload.userId);
    if (!user) {
      return new Response(JSON.stringify({ error: 'User not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const stats = getUserStats(payload.userId);
    const isActive = hasActiveSubscription(user);
    const isPremium = user.subscriptionType === 'premium' && isActive;
    const limits = getSubscriptionLimits(user.subscriptionType, isPremium);

    return new Response(JSON.stringify({ 
      stats,
      limits,
      subscription: {
        type: user.subscriptionType,
        isPremium,
        isActive,
        expiry: user.subscriptionExpiry
      }
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Get stats error:', error);
    return new Response(JSON.stringify({ error: 'Failed to get stats' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};
