import type { APIRoute } from 'astro';
import { updateUserSubscription } from '../../../lib/db';
import crypto from 'crypto';

const CRYPTOBOT_TOKEN = import.meta.env.CRYPTOBOT_TOKEN || '';

export const POST: APIRoute = async ({ request }) => {
  try {
    const signature = request.headers.get('crypto-pay-api-signature');
    const body = await request.text();
    
    // Проверяем подпись
    const secret = crypto.createHash('sha256').update(CRYPTOBOT_TOKEN).digest();
    const checkString = JSON.stringify(JSON.parse(body));
    const hmac = crypto.createHmac('sha256', secret).update(checkString).digest('hex');
    
    if (signature !== hmac) {
      return new Response('Invalid signature', { status: 403 });
    }

    const data = JSON.parse(body);
    
    // Обрабатываем успешный платеж
    if (data.update_type === 'invoice_paid') {
      const payload = JSON.parse(data.payload);
      const { userId, days, isPremium } = payload;
      
      // Добавляем подписку пользователю
      updateUserSubscription(
        userId,
        isPremium ? 'premium' : 'basic',
        days
      );
      
      console.log(`Subscription activated for user ${userId}: ${days} days, premium: ${isPremium}`);
    }

    return new Response('OK', { status: 200 });
  } catch (error) {
    console.error('Webhook error:', error);
    return new Response('Error', { status: 500 });
  }
};
