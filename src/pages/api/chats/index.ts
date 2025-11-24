import type { APIRoute } from 'astro';
import { getUserChats, addChat, getUserById } from '../../../lib/db';
import { verifyToken, getSubscriptionLimits, hasActiveSubscription } from '../../../lib/auth';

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

    const chats = getUserChats(payload.userId);
    
    return new Response(JSON.stringify({ chats }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Get chats error:', error);
    return new Response(JSON.stringify({ error: 'Failed to get chats' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};

export const POST: APIRoute = async ({ request }) => {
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

    // Check subscription and limits
    const isActive = hasActiveSubscription(user);
    const isPremium = user.subscriptionType === 'premium' && isActive;
    const limits = getSubscriptionLimits(user.subscriptionType, isPremium);
    
    const currentChats = getUserChats(payload.userId);
    
    if (limits.maxChats !== -1 && currentChats.length >= limits.maxChats) {
      return new Response(JSON.stringify({ 
        error: `You have reached the maximum number of chats (${limits.maxChats}). Upgrade to add more.` 
      }), {
        status: 403,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const { chatId, chatName, chatType } = await request.json();

    if (!chatId || !chatName || !chatType) {
      return new Response(JSON.stringify({ error: 'Missing required fields' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const chat = addChat(payload.userId, chatId, chatName, chatType);

    if (!chat) {
      return new Response(JSON.stringify({ error: 'Chat already exists or failed to add' }), {
        status: 409,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    return new Response(JSON.stringify({ chat }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Add chat error:', error);
    return new Response(JSON.stringify({ error: 'Failed to add chat' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};
