globalThis.process ??= {}; globalThis.process.env ??= {};
import { d as defineMiddleware, s as sequence } from './chunks/index_CTXv5Xww.mjs';
import { g as getActiveCampaigns, a as getCampaignById, u as updateCampaignStatus, b as getUserById, c as getTelegramAccountById, d as getChatById, e as createMessage, f as updateMessageStatus, i as incrementCampaignSentCount, h as initDatabase } from './chunks/db_sY694onh.mjs';
import { t as telegramService } from './chunks/telegram-service_B0_CI95M.mjs';
import { h as hasActiveSubscription, g as getSubscriptionLimits } from './chunks/auth_1X8ElgLZ.mjs';
import require$$0 from 'fs';
import './chunks/astro-designed-error-pages_Dimdb9Fx.mjs';
import './chunks/astro/server_BVfubdnJ.mjs';

class CampaignWorkerClass {
  isRunning = false;
  jobs = /* @__PURE__ */ new Map();
  checkInterval = null;
  /**
   * Запускает воркер
   */
  start(intervalMs = 1e4) {
    if (this.isRunning) {
      console.log("Campaign worker already running");
      return;
    }
    this.isRunning = true;
    console.log("🚀 Campaign worker started");
    this.checkInterval = setInterval(() => {
      this.processCampaigns();
    }, intervalMs);
    this.processCampaigns();
  }
  /**
   * Останавливает воркер
   */
  stop() {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
      this.checkInterval = null;
    }
    this.isRunning = false;
    console.log("Campaign worker stopped");
  }
  /**
   * Обрабатывает все активные кампании
   */
  async processCampaigns() {
    try {
      const campaigns = getActiveCampaigns();
      for (const campaign of campaigns) {
        await this.processCampaign(campaign.id);
      }
    } catch (error) {
      console.error("Error processing campaigns:", error);
    }
  }
  /**
   * Обрабатывает одну кампанию
   */
  async processCampaign(campaignId) {
    try {
      const campaign = getCampaignById(campaignId);
      if (!campaign || campaign.status !== "active") {
        return;
      }
      if (Date.now() > campaign.endTime) {
        updateCampaignStatus(campaignId, "completed");
        console.log(`Campaign ${campaignId}: Completed (expired)`);
        return;
      }
      const job = this.jobs.get(campaignId);
      const now = Date.now();
      if (job && now - job.lastRunTime < campaign.interval) {
        return;
      }
      const user = getUserById(campaign.userId);
      if (!user) {
        updateCampaignStatus(campaignId, "cancelled");
        console.log(`Campaign ${campaignId}: User not found`);
        return;
      }
      if (!hasActiveSubscription(user)) {
        updateCampaignStatus(campaignId, "paused");
        console.log(`Campaign ${campaignId}: Subscription expired`);
        return;
      }
      const isPremium = user.subscriptionType === "premium";
      const limits = getSubscriptionLimits(user.subscriptionType, isPremium);
      const account = getTelegramAccountById(campaign.accountId);
      if (!account) {
        updateCampaignStatus(campaignId, "cancelled");
        console.log(`Campaign ${campaignId}: Account not found`);
        return;
      }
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
      const targetChatIds = JSON.parse(campaign.targetChats);
      for (const chatDbId of targetChatIds) {
        const chat = getChatById(chatDbId);
        if (!chat) continue;
        const messageRecord = createMessage(campaignId, chat.chatId);
        if (!messageRecord) continue;
        try {
          const result = await telegramService.sendMessage(
            account.id,
            chat.chatId,
            {
              text: campaign.message,
              media: campaign.mediaUrl ? {
                type: campaign.mediaType || "photo",
                url: campaign.mediaUrl
              } : void 0
            },
            limits.addSignature
          );
          if (result.success) {
            updateMessageStatus(messageRecord.id, "sent", result.messageId);
            incrementCampaignSentCount(campaignId);
            console.log(`Campaign ${campaignId}: Message sent to ${chat.chatName}`);
          } else {
            updateMessageStatus(messageRecord.id, "failed", void 0, result.error);
            console.error(`Campaign ${campaignId}: Failed to send to ${chat.chatName}: ${result.error}`);
          }
        } catch (error) {
          updateMessageStatus(messageRecord.id, "failed", void 0, error.message);
          console.error(`Campaign ${campaignId}: Exception sending to ${chat.chatName}:`, error);
        }
        await this.sleep(1e3);
      }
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
  sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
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
const campaignWorker = new CampaignWorkerClass();
if (typeof process !== "undefined" && true) {
  campaignWorker.start();
}
if (typeof process !== "undefined") {
  process.on("SIGTERM", () => {
    console.log("SIGTERM received, stopping campaign worker...");
    campaignWorker.stop();
  });
  process.on("SIGINT", () => {
    console.log("SIGINT received, stopping campaign worker...");
    campaignWorker.stop();
  });
}

const dataDir = "./data";
if (!require$$0.existsSync(dataDir)) {
  require$$0.mkdirSync(dataDir, { recursive: true });
}
try {
  initDatabase();
  console.log("✅ Database initialized successfully");
} catch (error) {
  console.error("❌ Failed to initialize database:", error);
}
{
  try {
    campaignWorker.start(1e4);
    console.log("✅ Campaign worker started");
  } catch (error) {
    console.error("❌ Failed to start campaign worker:", error);
  }
}
const onRequest$2 = defineMiddleware(async (context, next) => {
  return next();
});

const onRequest$1 = (context, next) => {
  if (context.isPrerendered) {
    context.locals.runtime ??= {
      env: process.env
    };
  }
  return next();
};

const onRequest = sequence(
	onRequest$1,
	onRequest$2
	
);

export { onRequest };
