// Campaign Worker - обрабатывает активные кампании и отправляет сообщения
import { 
  getActiveCampaigns, 
  getCampaignById, 
  getUserById,
  getTelegramAccountById,
  getChatById,
  createMessage,
  updateMessageStatus,
  incrementCampaignSentCount,
  updateCampaignStatus
} from './db';
import { telegramService } from './telegram-service';
import { getSubscriptionLimits, hasActiveSubscription } from './auth';

interface CampaignJob {
  campaignId: number;
  lastRunTime: number;
}

class CampaignWorkerClass {
  private isRunning = false;
  private jobs: Map<number, CampaignJob> = new Map();
  private checkInterval: NodeJS.Timeout | null = null;

  /**
   * Запускает воркер
   */
  start(intervalMs: number = 10000): void {
    if (this.isRunning) {
      console.log('Campaign worker already running');
      return;
    }

    this.isRunning = true;
    console.log('🚀 Campaign worker started');

    // Проверяем кампании каждые N секунд
    this.checkInterval = setInterval(() => {
      this.processCampaigns();
    }, intervalMs);

    // Первая проверка сразу
    this.processCampaigns();
  }

  /**
   * Останавливает воркер
   */
  stop(): void {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
      this.checkInterval = null;
    }
    this.isRunning = false;
    console.log('Campaign worker stopped');
  }

  /**
   * Обрабатывает все активные кампании
   */
  private async processCampaigns(): Promise<void> {
    try {
      const campaigns = getActiveCampaigns();
      
      for (const campaign of campaigns) {
        await this.processCampaign(campaign.id);
      }
    } catch (error) {
      console.error('Error processing campaigns:', error);
    }
  }

  /**
   * Обрабатывает одну кампанию
   */
  private async processCampaign(campaignId: number): Promise<void> {
    try {
      const campaign = getCampaignById(campaignId);
      if (!campaign || campaign.status !== 'active') {
        return;
      }

      // Проверяем что кампания не истекла
      if (Date.now() > campaign.endTime) {
        updateCampaignStatus(campaignId, 'completed');
        console.log(`Campaign ${campaignId}: Completed (expired)`);
        return;
      }

      // Проверяем что пора отправлять следующее сообщение
      const job = this.jobs.get(campaignId);
      const now = Date.now();

      if (job && now - job.lastRunTime < campaign.interval) {
        // Еще не время
        return;
      }

      // Проверяем пользователя и подписку
      const user = getUserById(campaign.userId);
      if (!user) {
        updateCampaignStatus(campaignId, 'cancelled');
        console.log(`Campaign ${campaignId}: User not found`);
        return;
      }

      // Проверяем активность подписки
      if (!hasActiveSubscription(user)) {
        updateCampaignStatus(campaignId, 'paused');
        console.log(`Campaign ${campaignId}: Subscription expired`);
        return;
      }

      // Получаем лимиты
      const isPremium = user.subscriptionType === 'premium';
      const limits = getSubscriptionLimits(user.subscriptionType, isPremium);

      // Получаем аккаунт
      const account = getTelegramAccountById(campaign.accountId);
      if (!account) {
        updateCampaignStatus(campaignId, 'cancelled');
        console.log(`Campaign ${campaignId}: Account not found`);
        return;
      }

      // Инициализируем Telegram клиент если нужно
      if (!telegramService.isSessionActive(account.id)) {
        const initialized = await telegramService.initSession(
          account.id,
          account.apiId,
          account.apiHash,
          account.sessionString
        );

        if (!initialized) {
          console.error(`Campaign ${campaignId}: Failed to initialize Telegram session`);
          return;
        }
      }

      // Получаем список чатов для рассылки
      const targetChatIds = JSON.parse(campaign.targetChats) as number[];
      
      // Отправляем в каждый чат
      for (const chatDbId of targetChatIds) {
        const chat = getChatById(chatDbId);
        if (!chat) continue;

        // Создаем запись о сообщении
        const messageRecord = createMessage(campaignId, chat.chatId);
        if (!messageRecord) continue;

        try {
          // Отправляем сообщение
          const result = await telegramService.sendMessage(
            account.id,
            chat.chatId,
            {
              text: campaign.message,
              media: campaign.mediaUrl ? {
                type: (campaign.mediaType as any) || 'photo',
                url: campaign.mediaUrl
              } : undefined
            },
            limits.addSignature
          );

          if (result.success) {
            // Успешно отправлено
            updateMessageStatus(messageRecord.id, 'sent', result.messageId);
            incrementCampaignSentCount(campaignId);
            console.log(`Campaign ${campaignId}: Message sent to ${chat.chatName}`);
          } else {
            // Ошибка отправки
            updateMessageStatus(messageRecord.id, 'failed', undefined, result.error);
            console.error(`Campaign ${campaignId}: Failed to send to ${chat.chatName}: ${result.error}`);
          }
        } catch (error: any) {
          // Исключение
          updateMessageStatus(messageRecord.id, 'failed', undefined, error.message);
          console.error(`Campaign ${campaignId}: Exception sending to ${chat.chatName}:`, error);
        }

        // Небольшая задержка между сообщениями (защита от флуда)
        await this.sleep(1000);
      }

      // Обновляем время последнего запуска
      this.jobs.set(campaignId, {
        campaignId,
        lastRunTime: now
      });

      console.log(`Campaign ${campaignId}: Cycle completed. Sent: ${campaign.sentCount + targetChatIds.length}`);

    } catch (error) {
      console.error(`Error processing campaign ${campaignId}:`, error);
    }
  }

  /**
   * Утилита для задержки
   */
  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Получает статус воркера
   */
  getStatus() {
    return {
      running: this.isRunning,
      activeCampaigns: this.jobs.size
    };
  }
}

// Singleton instance
export const campaignWorker = new CampaignWorkerClass();

// Автоматический запуск в production
if (typeof process !== 'undefined' && process.env.NODE_ENV === 'production') {
  campaignWorker.start();
}

// Graceful shutdown
if (typeof process !== 'undefined') {
  process.on('SIGTERM', () => {
    console.log('SIGTERM received, stopping campaign worker...');
    campaignWorker.stop();
  });

  process.on('SIGINT', () => {
    console.log('SIGINT received, stopping campaign worker...');
    campaignWorker.stop();
  });
}
