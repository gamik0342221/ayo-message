import React, { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { AccountsTab } from './tabs/AccountsTab';
import { ChatsTab } from './tabs/ChatsTab';
import { CampaignsTab } from './tabs/CampaignsTab';
import { SubscriptionTab } from './tabs/SubscriptionTab';
import { baseUrl } from '../lib/base-url';
import type { User } from './App';

interface DashboardProps {
  user: User;
  onLogout: () => void;
  onOpenAdmin?: () => void;
}

export interface Stats {
  accounts: number;
  chats: number;
  campaigns: number;
  messagesSent: number;
}

export interface Limits {
  maxAccounts: number;
  maxChats: number;
  minInterval: number;
  maxMessagesPerDay: number;
  addSignature: boolean;
}

export const Dashboard: React.FC<DashboardProps> = ({ user, onLogout, onOpenAdmin }) => {
  const [stats, setStats] = useState<Stats | null>(null);
  const [limits, setLimits] = useState<Limits | null>(null);
  const [activeTab, setActiveTab] = useState('campaigns');
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    loadStats();
  }, [refreshKey]);

  const loadStats = async () => {
    try {
      const token = localStorage.getItem('ayo_token');
      const response = await fetch(`${baseUrl}/api/stats`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        setStats(data.stats);
        setLimits(data.limits);
      }
    } catch (error) {
      console.error('Failed to load stats:', error);
    }
  };

  const refresh = () => {
    setRefreshKey(prev => prev + 1);
  };

  const hasActiveSubscription = user.subscriptionExpiry && user.subscriptionExpiry > Date.now();
  const daysLeft = user.subscriptionExpiry 
    ? Math.ceil((user.subscriptionExpiry - Date.now()) / (1000 * 60 * 60 * 24))
    : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-black">
      {/* Background effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-1/2 -left-1/2 w-full h-full bg-gradient-to-br from-purple-500/10 to-transparent rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-1/2 -right-1/2 w-full h-full bg-gradient-to-tl from-blue-500/10 to-transparent rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
      </div>

      {/* Header */}
      <div className="relative z-10 border-b border-purple-500/30 bg-black/20 backdrop-blur-lg">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
                aYo Message
              </h1>
              <div className="flex items-center space-x-2">
                <span className="text-gray-400">@{user.username}</span>
                {user.subscriptionType === 'premium' && hasActiveSubscription && (
                  <span className="bg-gradient-to-r from-yellow-400 to-orange-400 text-black text-xs font-bold px-2 py-1 rounded-full">
                    💎 PREMIUM
                  </span>
                )}
                {user.subscriptionType === 'basic' && hasActiveSubscription && (
                  <span className="bg-gradient-to-r from-green-400 to-emerald-400 text-black text-xs font-bold px-2 py-1 rounded-full">
                    ✓ BASIC
                  </span>
                )}
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              {onOpenAdmin && (
                <Button
                  onClick={onOpenAdmin}
                  className="bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700"
                >
                  👑 Админ панель
                </Button>
              )}
              <Button
                onClick={onLogout}
                variant="outline"
                className="border-purple-500/30 text-purple-400 hover:bg-purple-500/10"
              >
                Выход
              </Button>
            </div>
          </div>

          {/* Subscription info */}
          {hasActiveSubscription && (
            <div className="mt-3 text-sm text-gray-400">
              Подписка активна еще {daysLeft} {daysLeft === 1 ? 'день' : daysLeft < 5 ? 'дня' : 'дней'}
            </div>
          )}
        </div>
      </div>

      {/* Stats */}
      {stats && (
        <div className="relative z-10 container mx-auto px-4 py-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card className="bg-black/40 backdrop-blur-xl border-purple-500/30 p-4">
              <div className="text-sm text-gray-400 mb-1">Аккаунтов</div>
              <div className="text-2xl font-bold text-white">
                {stats.accounts}
                {limits && limits.maxAccounts !== -1 && (
                  <span className="text-sm text-gray-500 ml-2">/ {limits.maxAccounts}</span>
                )}
              </div>
            </Card>

            <Card className="bg-black/40 backdrop-blur-xl border-purple-500/30 p-4">
              <div className="text-sm text-gray-400 mb-1">Чатов</div>
              <div className="text-2xl font-bold text-white">
                {stats.chats}
                {limits && limits.maxChats !== -1 && (
                  <span className="text-sm text-gray-500 ml-2">/ {limits.maxChats}</span>
                )}
              </div>
            </Card>

            <Card className="bg-black/40 backdrop-blur-xl border-purple-500/30 p-4">
              <div className="text-sm text-gray-400 mb-1">Кампаний</div>
              <div className="text-2xl font-bold text-white">{stats.campaigns}</div>
            </Card>

            <Card className="bg-black/40 backdrop-blur-xl border-purple-500/30 p-4">
              <div className="text-sm text-gray-400 mb-1">Отправлено</div>
              <div className="text-2xl font-bold text-white">{stats.messagesSent}</div>
            </Card>
          </div>
        </div>
      )}

      {/* Main content */}
      <div className="relative z-10 container mx-auto px-4 pb-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="bg-black/40 backdrop-blur-xl border border-purple-500/30">
            <TabsTrigger value="campaigns" className="data-[state=active]:bg-purple-600">
              🚀 Рассылки
            </TabsTrigger>
            <TabsTrigger value="accounts" className="data-[state=active]:bg-purple-600">
              👤 Аккаунты
            </TabsTrigger>
            <TabsTrigger value="chats" className="data-[state=active]:bg-purple-600">
              💬 Чаты
            </TabsTrigger>
            <TabsTrigger value="subscription" className="data-[state=active]:bg-purple-600">
              💎 Подписка
            </TabsTrigger>
          </TabsList>

          <TabsContent value="campaigns">
            <CampaignsTab user={user} limits={limits} onRefresh={refresh} />
          </TabsContent>

          <TabsContent value="accounts">
            <AccountsTab user={user} limits={limits} onRefresh={refresh} />
          </TabsContent>

          <TabsContent value="chats">
            <ChatsTab user={user} limits={limits} onRefresh={refresh} />
          </TabsContent>

          <TabsContent value="subscription">
            <SubscriptionTab user={user} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};
