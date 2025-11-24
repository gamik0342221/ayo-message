import type { APIRoute } from 'astro';
import { getUserCampaigns, createCampaign, getUserById } from '../../../lib/db';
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

    const campaigns = getUserCampaigns(payload.userId);
    
    return new Response(JSON.stringify({ campaigns }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Get campaigns error:', error);
    return new Response(JSON.stringify({ error: 'Failed to get campaigns' }), {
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

    // Check subscription
    const isActive = hasActiveSubscription(user);
    if (!isActive) {
      return new Response(JSON.stringify({ 
        error: 'Active subscription required to create campaigns' 
      }), {
        status: 403,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const isPremium = user.subscriptionType === 'premium';
    const limits = getSubscriptionLimits(user.subscriptionType, isPremium);

    const { accountId, message, mediaUrl, mediaType, interval, duration, targetChats } = await request.json();

    if (!accountId || !message || !duration || !targetChats || targetChats.length === 0) {
      return new Response(JSON.stringify({ error: 'Missing required fields' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // Validate interval
    if (interval < limits.minInterval) {
      return new Response(JSON.stringify({ 
        error: `Minimum interval is ${limits.minInterval / 1000} seconds for your subscription` 
      }), {
        status: 403,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const startTime = Date.now();
    const endTime = startTime + duration;

    const campaign = createCampaign(
      payload.userId,
      accountId,
      message,
      mediaUrl || null,
      mediaType || null,
      interval,
      startTime,
      endTime,
      targetChats
    );

    if (!campaign) {
      return new Response(JSON.stringify({ error: 'Failed to create campaign' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    return new Response(JSON.stringify({ campaign }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Create campaign error:', error);
    return new Response(JSON.stringify({ error: 'Failed to create campaign' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};
