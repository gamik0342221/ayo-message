import type { APIRoute } from 'astro';
import { verifyToken } from '../../../lib/auth';
import { getUserTelegramAccounts } from '../../../lib/db';
import { telegramService } from '../../../lib/telegram-service';

export const GET: APIRoute = async ({ request, url }) => {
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

    const accountId = url.searchParams.get('accountId');
    if (!accountId) {
      return new Response(JSON.stringify({ error: 'Account ID required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // Проверяем что аккаунт принадлежит пользователю
    const accounts = getUserTelegramAccounts(payload.userId);
    const account = accounts.find(a => a.id === parseInt(accountId));

    if (!account) {
      return new Response(JSON.stringify({ error: 'Account not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // Инициализируем сессию если нужно
    if (!telegramService.isSessionActive(account.id)) {
      const initialized = await telegramService.initSession(
        account.id,
        account.apiId,
        account.apiHash,
        account.sessionString
      );

      if (!initialized) {
        return new Response(JSON.stringify({ 
          error: 'Failed to connect. Please re-authorize your account.' 
        }), {
          status: 500,
          headers: { 'Content-Type': 'application/json' }
        });
      }
    }

    // Получаем диалоги
    const dialogs = await telegramService.getDialogs(account.id);

    return new Response(JSON.stringify({ dialogs }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error: any) {
    console.error('Get dialogs error:', error);
    return new Response(JSON.stringify({ 
      error: error.message || 'Failed to get dialogs' 
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};
