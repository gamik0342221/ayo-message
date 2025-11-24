import type { APIRoute } from 'astro';
import { verifyToken } from '../../../lib/auth';
import { getTelegramAccountById, getDb } from '../../../lib/db';
import { TelegramClient } from 'telegram';
import { StringSession } from 'telegram/sessions';

// Временное хранилище для клиентов в процессе авторизации
const authClients = new Map<string, { client: TelegramClient; phoneCodeHash: string }>();

/**
 * Шаг 1: Отправка кода на телефон
 */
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

    const { accountId, step, phone, phoneCode, password } = await request.json();

    const account = getTelegramAccountById(accountId);
    if (!account || account.userId !== payload.userId) {
      return new Response(JSON.stringify({ error: 'Account not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // Шаг 1: Отправка кода
    if (step === 'sendCode') {
      const session = new StringSession('');
      const client = new TelegramClient(
        session,
        parseInt(account.apiId),
        account.apiHash,
        { connectionRetries: 5 }
      );

      await client.connect();

      const result = await client.sendCode(
        {
          apiId: parseInt(account.apiId),
          apiHash: account.apiHash,
        },
        phone || account.phone
      );

      // Сохраняем клиента для следующего шага
      const authKey = `${accountId}_${Date.now()}`;
      authClients.set(authKey, {
        client,
        phoneCodeHash: result.phoneCodeHash,
      });

      // Очищаем через 5 минут
      setTimeout(() => {
        authClients.delete(authKey);
      }, 5 * 60 * 1000);

      return new Response(JSON.stringify({
        success: true,
        authKey,
        message: 'Code sent to your Telegram'
      }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // Шаг 2: Подтверждение кода
    if (step === 'confirmCode') {
      const { authKey } = await request.json();
      const authData = authClients.get(authKey);

      if (!authData) {
        return new Response(JSON.stringify({ error: 'Authorization session expired' }), {
          status: 400,
          headers: { 'Content-Type': 'application/json' }
        });
      }

      try {
        await authData.client.invoke(
          new (await import('telegram/tl')).Api.auth.SignIn({
            phoneNumber: phone || account.phone,
            phoneCodeHash: authData.phoneCodeHash,
            phoneCode: phoneCode,
          })
        );

        // Получаем строку сессии
        const sessionString = authData.client.session.save();

        // Сохраняем в базе
        getDb().prepare(`
          UPDATE telegram_accounts 
          SET sessionString = ? 
          WHERE id = ?
        `).run(sessionString as any, accountId);

        // Очищаем временные данные
        authClients.delete(authKey);

        return new Response(JSON.stringify({
          success: true,
          message: 'Authorization successful'
        }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' }
        });
      } catch (error: any) {
        // Требуется 2FA пароль
        if (error.errorMessage === 'SESSION_PASSWORD_NEEDED') {
          return new Response(JSON.stringify({
            success: false,
            needPassword: true,
            message: 'Two-factor authentication password required'
          }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
          });
        }

        return new Response(JSON.stringify({
          error: error.message || 'Invalid code'
        }), {
          status: 400,
          headers: { 'Content-Type': 'application/json' }
        });
      }
    }

    // Шаг 3: 2FA пароль (если требуется)
    if (step === 'confirmPassword') {
      const { authKey } = await request.json();
      const authData = authClients.get(authKey);

      if (!authData) {
        return new Response(JSON.stringify({ error: 'Authorization session expired' }), {
          status: 400,
          headers: { 'Content-Type': 'application/json' }
        });
      }

      try {
        await authData.client.invoke(
          new (await import('telegram/tl')).Api.auth.CheckPassword({
            password: await (await import('telegram/Password')).computeCheck(
              await authData.client.invoke(
                new (await import('telegram/tl')).Api.account.GetPassword()
              ),
              password
            ),
          })
        );

        // Получаем строку сессии
        const sessionString = authData.client.session.save();

        // Сохраняем в базе
        getDb().prepare(`
          UPDATE telegram_accounts 
          SET sessionString = ? 
          WHERE id = ?
        `).run(sessionString as any, accountId);

        // Очищаем временные данные
        authClients.delete(authKey);

        return new Response(JSON.stringify({
          success: true,
          message: 'Authorization successful'
        }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' }
        });
      } catch (error: any) {
        return new Response(JSON.stringify({
          error: error.message || 'Invalid password'
        }), {
          status: 400,
          headers: { 'Content-Type': 'application/json' }
        });
      }
    }

    return new Response(JSON.stringify({ error: 'Invalid step' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Authorization error:', error);
    return new Response(JSON.stringify({ error: 'Authorization failed' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};
