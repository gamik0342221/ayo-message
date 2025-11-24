globalThis.process ??= {}; globalThis.process.env ??= {};
import { s as sessionsExports, t as telegramExports } from './index_D8eSdHaF.mjs';
import { t as tlExports } from './index_B4ldq1pR.mjs';

class TelegramServiceClass {
  clients = /* @__PURE__ */ new Map();
  sessions = /* @__PURE__ */ new Map();
  /**
   * Инициализирует сессию Telegram клиента
   */
  async initSession(accountId, apiId, apiHash, sessionString) {
    try {
      const session = new sessionsExports.StringSession(sessionString);
      const client = new telegramExports.TelegramClient(session, parseInt(apiId), apiHash, {
        connectionRetries: 5
      });
      if (!sessionString) {
        console.log(`Account ${accountId}: Starting authorization...`);
        await client.start({
          phoneNumber: async () => {
            throw new Error("Phone number required for new session. Please authorize through UI.");
          },
          password: async () => {
            throw new Error("Password required. Please authorize through UI.");
          },
          phoneCode: async () => {
            throw new Error("Phone code required. Please authorize through UI.");
          },
          onError: (err) => {
            console.error(`Account ${accountId}: Authorization error:`, err);
          }
        });
        const newSessionString = client.session.save();
        this.sessions.set(accountId, newSessionString);
        console.log(`Account ${accountId}: Authorization successful`);
      } else {
        await client.connect();
        console.log(`Account ${accountId}: Connected with existing session`);
      }
      this.clients.set(accountId, client);
      return true;
    } catch (error) {
      console.error(`Account ${accountId}: Failed to init session:`, error.message);
      return false;
    }
  }
  /**
   * Получает строку сессии после авторизации
   */
  getSessionString(accountId) {
    return this.sessions.get(accountId);
  }
  /**
   * Отправляет сообщение в чат
   */
  async sendMessage(accountId, chatId, message, addSignature = false) {
    try {
      const client = this.clients.get(accountId);
      if (!client || !client.connected) {
        return { success: false, error: "Client not connected" };
      }
      let finalText = message.text;
      if (addSignature) {
        finalText += "\n\n🤖 Бот для автоматической рассылки сообщений - @aYoProject";
      }
      const entities = message.entities || [];
      let file = void 0;
      if (message.media) {
        if (message.media.url.startsWith("http")) {
          const response = await fetch(message.media.url);
          const buffer = Buffer.from(await response.arrayBuffer());
          file = buffer;
        } else {
          file = message.media.url;
        }
      }
      const result = await client.sendMessage(chatId, {
        message: finalText,
        ...entities.length > 0 && { formattingEntities: entities },
        ...file && { file }
      });
      return {
        success: true,
        messageId: result.id.toString()
      };
    } catch (error) {
      console.error(`Account ${accountId}: Failed to send message to ${chatId}:`, error);
      let errorMessage = error.message || "Unknown error";
      if (error.errorMessage === "CHAT_WRITE_FORBIDDEN") {
        errorMessage = "No permission to write to this chat";
      } else if (error.errorMessage === "USER_BANNED_IN_CHANNEL") {
        errorMessage = "User is banned in this channel";
      } else if (error.errorMessage === "CHAT_ADMIN_REQUIRED") {
        errorMessage = "Admin rights required";
      } else if (error.errorMessage === "PEER_ID_INVALID") {
        errorMessage = "Invalid chat ID";
      }
      return {
        success: false,
        error: errorMessage
      };
    }
  }
  /**
   * Получает список диалогов (чатов) пользователя
   */
  async getDialogs(accountId, limit = 100) {
    try {
      const client = this.clients.get(accountId);
      if (!client || !client.connected) {
        throw new Error("Client not connected");
      }
      const dialogs = await client.getDialogs({ limit });
      return dialogs.map((dialog) => {
        const entity = dialog.entity;
        let type = "private";
        let name = dialog.title || "Unknown";
        if (entity instanceof tlExports.Api.User) {
          type = "private";
          name = entity.firstName || entity.username || "User";
        } else if (entity instanceof tlExports.Api.Chat) {
          type = "group";
          name = entity.title;
        } else if (entity instanceof tlExports.Api.Channel) {
          type = entity.broadcast ? "channel" : "group";
          name = entity.title;
        }
        return {
          id: dialog.id?.toString() || "",
          name,
          type
        };
      });
    } catch (error) {
      console.error(`Account ${accountId}: Failed to get dialogs:`, error);
      throw error;
    }
  }
  /**
   * Проверяет доступ к чату
   */
  async checkChatAccess(accountId, chatId) {
    try {
      const client = this.clients.get(accountId);
      if (!client || !client.connected) {
        return false;
      }
      const entity = await client.getEntity(chatId);
      return !!entity;
    } catch (error) {
      return false;
    }
  }
  /**
   * Получает информацию о пользователе (для проверки сессии)
   */
  async getMe(accountId) {
    try {
      const client = this.clients.get(accountId);
      if (!client || !client.connected) {
        throw new Error("Client not connected");
      }
      const me = await client.getMe();
      return {
        id: me.id?.toString(),
        firstName: me.firstName,
        lastName: me.lastName,
        username: me.username,
        phone: me.phone
      };
    } catch (error) {
      console.error(`Account ${accountId}: Failed to get user info:`, error);
      throw error;
    }
  }
  /**
   * Отключает сессию клиента
   */
  async disconnectSession(accountId) {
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
  isSessionActive(accountId) {
    const client = this.clients.get(accountId);
    return client ? client.connected : false;
  }
  /**
   * Переподключает клиента если отключился
   */
  async reconnect(accountId) {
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
  async disconnectAll() {
    const promises = Array.from(this.clients.keys()).map(
      (accountId) => this.disconnectSession(accountId)
    );
    await Promise.all(promises);
  }
}
const telegramService = new TelegramServiceClass();
if (typeof process !== "undefined") {
  process.on("SIGTERM", async () => {
    console.log("SIGTERM received, disconnecting all Telegram clients...");
    await telegramService.disconnectAll();
  });
  process.on("SIGINT", async () => {
    console.log("SIGINT received, disconnecting all Telegram clients...");
    await telegramService.disconnectAll();
  });
}

export { telegramService as t };
