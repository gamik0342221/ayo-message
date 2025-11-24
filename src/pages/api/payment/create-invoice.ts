import type { APIRoute } from 'astro';
import { verifyToken } from '../../../lib/auth';

const CRYPTOBOT_TOKEN = import.meta.env.CRYPTOBOT_TOKEN || '';
const CRYPTOBOT_API = 'https://pay.crypt.bot/api';

interface PricingPlan {
  days: number;
  price: number;
  name: string;
}

const PRICING: Record<string, PricingPlan> = {
  '1d-basic': { days: 1, price: 20, name: '1 день (Базовая)' },
  '14d-basic': { days: 14, price: 280, name: '14 дней (Базовая)' },
  '30d-basic': { days: 30, price: 600, name: '30 дней (Базовая)' },
  '90d-basic': { days: 90, price: 1800, name: '3 месяца (Базовая)' },
  '365d-basic': { days: 365, price: 6500, name: '1 год (Базовая)' },
  
  '1d-premium': { days: 1, price: 24, name: '1 день (Premium)' },
  '14d-premium': { days: 14, price: 336, name: '14 дней (Premium)' },
  '30d-premium': { days: 30, price: 720, name: '30 дней (Premium)' },
  '90d-premium': { days: 90, price: 2160, name: '3 месяца (Premium)' },
  '365d-premium': { days: 365, price: 7800, name: '1 год (Premium)' },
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

    const { planId } = await request.json();
    const plan = PRICING[planId];

    if (!plan) {
      return new Response(JSON.stringify({ error: 'Invalid plan' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    if (!CRYPTOBOT_TOKEN) {
      return new Response(JSON.stringify({ error: 'Payment system not configured' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // Создаем инвойс в CryptoBot
    const response = await fetch(`${CRYPTOBOT_API}/createInvoice`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Crypto-Pay-API-Token': CRYPTOBOT_TOKEN
      },
      body: JSON.stringify({
        amount: plan.price,
        currency_type: 'fiat',
        fiat: 'RUB',
        description: `aYo Message - ${plan.name}`,
        payload: JSON.stringify({
          userId: payload.userId,
          planId,
          days: plan.days,
          isPremium: planId.includes('premium')
        })
      })
    });

    if (!response.ok) {
      throw new Error('Failed to create invoice');
    }

    const data = await response.json();

    return new Response(JSON.stringify({
      invoiceId: data.result.invoice_id,
      payUrl: data.result.pay_url,
      amount: plan.price,
      currency: 'RUB'
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Create invoice error:', error);
    return new Response(JSON.stringify({ error: 'Failed to create invoice' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};
