// Telegram service для работы с Telegram API через MTProto
import { TelegramClient } from 'telegram';
import { StringSession } from 'telegram/sessions';
import { Api } from 'telegram/tl';
import input from 'input';

export interface TelegramMessage {
  text: string;
  entities?: any[];
  media?: {
    type: 'photo' | 'video' | 'document';
    url: string;
  };
}

export interface TelegramDialog {
  id: string;
  name: string;
  type: 'private' | 'group' | 'channel';
}

class TelegramServiceClass {
  private clients: Map<number, TelegramClient> = new Map();
  private sessions: Map<number, string> = new Map();

  /**
   * Инициализирует сессию Telegram клиента
   */
  async initSession(
    accountId: number,
    apiId: string,
    apiHash: string,
    sessionString: string
  ): Promise<boolean> {
    try {
      const session = new StringSession(sessionString);
      const client = new TelegramClient(session, parseInt(apiId), apiHash, {
        connectionRetries: 5,
      });

      // Если сессия пустая, нужна авторизация
      if (!sessionString) {
        console.log(`Account ${accountId}: Starting authorization...`);
        
        await client.start({
          phoneNumber: async () => {
            throw new Error('Phone number required for new session. Please authorize through UI.');
          },
          password: async () => {
            throw new Error('Password required. Please authorize through UI.');
          },
          phoneCode: async () => {
            throw new Error('Phone code required. Please authorize through UI.');
          },
          onError: (err) => {
            console.error(`Account ${accountId}: Authorization error:`, err);
          },
        });

        // Сохраняем строку сессии после авторизации
        const newSessionString = client.session.save();
        this.sessions.set(accountId, newSessionString as any);
        
        console.log(`Account ${accountId}: Authorization successful`);
      } else {
        // Подключаемся с существующей сессией
        await client.connect();
        console.log(`Account ${accountId}: Connected with existing session`);
      }

      this.clients.set(accountId, client);
      return true;
    } catch (error: any) {
      console.error(`Account ${accountId}: Failed to init session:`, error.message);
      return false;
    }
  }

  /**
   * Получает строку сессии после авторизации
   */
  getSessionString(accountId: number): string | undefined {
    return this.sessions.get(accountId);
  }

  /**
   * Отправляет сообщение в чат
   */
  async sendMessage(
    accountId: number,
    chatId: string,
    message: TelegramMessage,
    addSignature: boolean = false
  ): Promise<{ success: boolean; messageId?: string; error?: string }> {
    try {
      const client = this.clients.get(accountId);
      if (!client || !client.connected) {
        return { success: false, error: 'Client not connected' };
      }

      // Добавляем подпись если нужно
      let finalText = message.text;
      if (addSignature) {
        finalText += '\n\n🤖 Бот для автоматической рассылки сообщений - @aYoProject';
      }

      // Парсим entities для форматирования (жирный, курсив, код и т.д.)
      const entities = message.entities || [];

      // Подготавливаем медиа если есть
      let file: any = undefined;
      if (message.media) {
        // Загружаем медиа файл
        if (message.media.url.startsWith('http')) {
          // URL - скачиваем файл
          const response = await fetch(message.media.url);
          const buffer = Buffer.from(await response.arrayBuffer());
          file = buffer;
        } else {
          // Локальный файл
          file = message.media.url;
        }
      }

      // Отправляем сообщение
      const result = await client.sendMessage(chatId, {
        message: finalText,
        ...(entities.length > 0 && { formattingEntities: entities }),
        ...(file && { file }),
      });

      return {
        success: true,
        messageId: result.id.toString(),
      };
    } catch (error: any) {
      console.error(`Account ${accountId}: Failed to send message to ${chatId}:`, error);
      
      // Обработка специфичных ошибок Telegram
      let errorMessage = error.message || 'Unknown error';
      
      if (error.errorMessage === 'CHAT_WRITE_FORBIDDEN') {
        errorMessage = 'No permission to write to this chat';
      } else if (error.errorMessage === 'USER_BANNED_IN_CHANNEL') {
        errorMessage = 'User is banned in this channel';
      } else if (error.errorMessage === 'CHAT_ADMIN_REQUIRED') {
        errorMessage = 'Admin rights required';
      } else if (error.errorMessage === 'PEER_ID_INVALID') {
        errorMessage = 'Invalid chat ID';
      }

      return {
        success: false,
        error: errorMessage,
      };
    }
  }

  /**
   * Получает список диалогов (чатов) пользователя
   */
  async getDialogs(accountId: number, limit: number = 100): Promise<TelegramDialog[]> {
    try {
      const client = this.clients.get(accountId);
      if (!client || !client.connected) {
        throw new Error('Client not connected');
      }

      const dialogs = await client.getDialogs({ limit });
      
      return dialogs.map((dialog) => {
        const entity = dialog.entity;
        let type: 'private' | 'group' | 'channel' = 'private';
        let name = dialog.title || 'Unknown';

        if (entity instanceof Api.User) {
          type = 'private';
          name = entity.firstName || entity.username || 'User';
        } else if (entity instanceof Api.Chat) {
          type = 'group';
          name = entity.title;
        } else if (entity instanceof Api.Channel) {
          type = entity.broadcast ? 'channel' : 'group';
          name = entity.title;
        }

        return {
          id: dialog.id?.toString() || '',
          name,
          type,
        };
      });
    } catch (error: any) {
      console.error(`Account ${accountId}: Failed to get dialogs:`, error);
      throw error;
    }
  }

  /**
   * Проверяет доступ к чату
   */
  async checkChatAccess(accountId: number, chatId: string): Promise<boolean> {
    try {
      const client = this.clients.get(accountId);
      if (!client || !client.connected) {
        return false;
      }

      // Пытаемся получить информацию о чате
      const entity = await client.getEntity(chatId);
      return !!entity;
    } catch (error) {
      return false;
    }
  }

  /**
   * Получает информацию о пользователе (для проверки сессии)
   */
  async getMe(accountId: number): Promise<any> {
    try {
      const client = this.clients.get(accountId);
      if (!client || !client.connected) {
        throw new Error('Client not connected');
      }

      const me = await client.getMe();
      return {
        id: me.id?.toString(),
        firstName: me.firstName,
        lastName: me.lastName,
        username: me.username,
        phone: me.phone,
      };
    } catch (error: any) {
      console.error(`Account ${accountId}: Failed to get user info:`, error);
      throw error;
    }
  }

  /**
   * Отключает сессию клиента
   */
  async disconnectSession(accountId: number): Promise<void> {
    const client = this.clients.get(accountId);
    if (client) {
      try {
        await client.disconnect();
        console.log(`Account ${accountId}: Disconnected`);
      } catch (error) {
        console.error(`Account ${accountId}: Error disconnecting:`, error);
      }
      this.clients.delete(accountId);
      this.sessions.delete(accountId);
    }
  }

  /**
   * Проверяет активна ли сессия
   */
  isSessionActive(accountId: number): boolean {
    const client = this.clients.get(accountId);
    return client ? client.connected : false;
  }

  /**
   * Переподключает клиента если отключился
   */
  async reconnect(accountId: number): Promise<boolean> {
    try {
      const client = this.clients.get(accountId);
      if (!client) {
        return false;
      }

      if (!client.connected) {
        await client.connect();
        console.log(`Account ${accountId}: Reconnected`);
      }
      return true;
    } catch (error) {
      console.error(`Account ${accountId}: Failed to reconnect:`, error);
      return false;
    }
  }

  /**
   * Очищает все сессии (для graceful shutdown)
   */
  async disconnectAll(): Promise<void> {
    const promises = Array.from(this.clients.keys()).map((accountId) =>
      this.disconnectSession(accountId)
    );
    await Promise.all(promises);
  }
}

// Singleton instance
export const telegramService = new TelegramServiceClass();

// Graceful shutdown
if (typeof process !== 'undefined') {
  process.on('SIGTERM', async () => {
    console.log('SIGTERM received, disconnecting all Telegram clients...');
    await telegramService.disconnectAll();
  });

  process.on('SIGINT', async () => {
    console.log('SIGINT received, disconnecting all Telegram clients...');
    await telegramService.disconnectAll();
  });
}
