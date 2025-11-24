import React, { useState, useEffect } from 'react';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { baseUrl } from '../../lib/base-url';
import type { User } from '../App';
import type { Limits } from '../Dashboard';

interface Campaign {
  id: number;
  message: string;
  interval: number;
  startTime: number;
  endTime: number;
  status: string;
  sentCount: number;
  targetChats: string;
}

interface CampaignsTabProps {
  user: User;
  limits: Limits | null;
  onRefresh: () => void;
}

export const CampaignsTab: React.FC<CampaignsTabProps> = ({ user, limits, onRefresh }) => {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [accounts, setAccounts] = useState<any[]>([]);
  const [chats, setChats] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);

  // Form state
  const [selectedAccount, setSelectedAccount] = useState('');
  const [message, setMessage] = useState('');
  const [selectedChats, setSelectedChats] = useState<number[]>([]);
  const [interval, setInterval] = useState('900'); // 15 minutes in seconds
  const [duration, setDuration] = useState('3600'); // 1 hour in seconds
  const [error, setError] = useState('');
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    const token = localStorage.getItem('ayo_token');

    try {
      const [campaignsRes, accountsRes, chatsRes] = await Promise.all([
        fetch(`${baseUrl}/api/campaigns`, {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch(`${baseUrl}/api/accounts`, {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch(`${baseUrl}/api/chats`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })
      ]);

      if (campaignsRes.ok) {
        const data = await campaignsRes.json();
        setCampaigns(data.campaigns);
      }

      if (accountsRes.ok) {
        const data = await accountsRes.json();
        setAccounts(data.accounts);
      }

      if (chatsRes.ok) {
        const data = await chatsRes.json();
        setChats(data.chats);
      }
    } catch (error) {
      console.error('Failed to load data:', error);
    }

    setLoading(false);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setCreating(true);

    try {
      const token = localStorage.getItem('ayo_token');
      const response = await fetch(`${baseUrl}/api/campaigns`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          accountId: parseInt(selectedAccount),
          message,
          interval: parseInt(interval) * 1000,
          duration: parseInt(duration) * 1000,
          targetChats: selectedChats
        })
      });

      const data = await response.json();

      if (response.ok) {
        setOpen(false);
        setMessage('');
        setSelectedChats([]);
        loadData();
        onRefresh();
      } else {
        setError(data.error || 'Failed to create campaign');
      }
    } catch (err) {
      setError('Connection error');
    }

    setCreating(false);
  };

  const handleStatusChange = async (campaignId: number, status: string) => {
    try {
      const token = localStorage.getItem('ayo_token');
      await fetch(`${baseUrl}/api/campaigns/${campaignId}`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status })
      });

      loadData();
      onRefresh();
    } catch (error) {
      console.error('Failed to update campaign:', error);
    }
  };

  const handleDelete = async (campaignId: number) => {
    if (!confirm('Вы уверены что хотите удалить эту кампанию?')) return;

    try {
      const token = localStorage.getItem('ayo_token');
      await fetch(`${baseUrl}/api/campaigns/${campaignId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      loadData();
      onRefresh();
    } catch (error) {
      console.error('Failed to delete campaign:', error);
    }
  };

  const hasActiveSubscription = user.subscriptionExpiry && user.subscriptionExpiry > Date.now();

  if (!hasActiveSubscription) {
    return (
      <Card className="bg-black/40 backdrop-blur-xl border-purple-500/30 p-8 text-center">
        <div className="text-6xl mb-4">🔒</div>
        <h3 className="text-2xl font-bold text-white mb-2">Требуется подписка</h3>
        <p className="text-gray-400 mb-4">
          Для создания рассылок необходима активная подписка
        </p>
        <Button className="bg-gradient-to-r from-purple-600 to-blue-600">
          Купить подписку
        </Button>
      </Card>
    );
  }

  if (accounts.length === 0) {
    return (
      <Card className="bg-black/40 backdrop-blur-xl border-purple-500/30 p-8 text-center">
        <div className="text-6xl mb-4">👤</div>
        <h3 className="text-2xl font-bold text-white mb-2">Нет аккаунтов</h3>
        <p className="text-gray-400">
          Добавьте Telegram аккаунт чтобы начать создавать рассылки
        </p>
      </Card>
    );
  }

  if (chats.length === 0) {
    return (
      <Card className="bg-black/40 backdrop-blur-xl border-purple-500/30 p-8 text-center">
        <div className="text-6xl mb-4">💬</div>
        <h3 className="text-2xl font-bold text-white mb-2">Нет чатов</h3>
        <p className="text-gray-400">
          Добавьте чаты для рассылки сообщений
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-white">Мои рассылки</h2>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700">
              ➕ Создать рассылку
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-black/90 backdrop-blur-xl border-purple-500/30 text-white max-w-2xl">
            <DialogHeader>
              <DialogTitle className="text-2xl">Новая рассылка</DialogTitle>
            </DialogHeader>

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Аккаунт</label>
                <Select value={selectedAccount} onValueChange={setSelectedAccount} required>
                  <SelectTrigger className="bg-white/10 border-purple-500/30">
                    <SelectValue placeholder="Выберите аккаунт" />
                  </SelectTrigger>
                  <SelectContent>
                    {accounts.map(acc => (
                      <SelectItem key={acc.id} value={acc.id.toString()}>
                        {acc.name} ({acc.phone})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Сообщение</label>
                <Textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="bg-white/10 border-purple-500/30 text-white min-h-[120px]"
                  placeholder="Введите текст сообщения..."
                  required
                />
                {limits?.addSignature && (
                  <p className="text-xs text-yellow-400 mt-1">
                    ⚠️ К сообщениям будет добавлена подпись бота
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Чаты ({selectedChats.length} выбрано)</label>
                <div className="bg-white/10 border border-purple-500/30 rounded-lg p-3 max-h-40 overflow-y-auto space-y-2">
                  {chats.map(chat => (
                    <label key={chat.id} className="flex items-center space-x-2 cursor-pointer hover:bg-white/5 p-2 rounded">
                      <input
                        type="checkbox"
                        checked={selectedChats.includes(chat.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedChats([...selectedChats, chat.id]);
                          } else {
                            setSelectedChats(selectedChats.filter(id => id !== chat.id));
                          }
                        }}
                        className="rounded border-purple-500/30"
                      />
                      <span className="text-sm">{chat.chatName}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Интервал</label>
                  <Select value={interval} onValueChange={setInterval}>
                    <SelectTrigger className="bg-white/10 border-purple-500/30">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {limits && limits.minInterval <= 10000 && (
                        <>
                          <SelectItem value="10">10 секунд</SelectItem>
                          <SelectItem value="30">30 секунд</SelectItem>
                          <SelectItem value="60">1 минута</SelectItem>
                        </>
                      )}
                      <SelectItem value="300">5 минут</SelectItem>
                      <SelectItem value="900">15 минут</SelectItem>
                      <SelectItem value="1800">30 минут</SelectItem>
                      <SelectItem value="3600">1 час</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Длительность</label>
                  <Select value={duration} onValueChange={setDuration}>
                    <SelectTrigger className="bg-white/10 border-purple-500/30">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="3600">1 час</SelectItem>
                      <SelectItem value="10800">3 часа</SelectItem>
                      <SelectItem value="21600">6 часов</SelectItem>
                      <SelectItem value="43200">12 часов</SelectItem>
                      <SelectItem value="86400">1 день</SelectItem>
                      <SelectItem value="259200">3 дня</SelectItem>
                      <SelectItem value="604800">7 дней</SelectItem>
                      <SelectItem value="1296000">15 дней</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {error && (
                <div className="bg-red-500/20 border border-red-500/50 text-red-200 px-4 py-3 rounded-lg text-sm">
                  {error}
                </div>
              )}

              <Button
                type="submit"
                disabled={creating || !selectedAccount || !message || selectedChats.length === 0}
                className="w-full bg-gradient-to-r from-purple-600 to-blue-600"
              >
                {creating ? 'Создание...' : 'Создать рассылку'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-400 mx-auto"></div>
        </div>
      ) : campaigns.length === 0 ? (
        <Card className="bg-black/40 backdrop-blur-xl border-purple-500/30 p-8 text-center">
          <div className="text-6xl mb-4">🚀</div>
          <h3 className="text-2xl font-bold text-white mb-2">Нет активных рассылок</h3>
          <p className="text-gray-400">
            Создайте свою первую рассылку
          </p>
        </Card>
      ) : (
        <div className="grid gap-4">
          {campaigns.map(campaign => {
            const targetChatsArray = JSON.parse(campaign.targetChats);
            const progress = ((Date.now() - campaign.startTime) / (campaign.endTime - campaign.startTime)) * 100;
            const isActive = campaign.status === 'active' && Date.now() < campaign.endTime;

            return (
              <Card key={campaign.id} className="bg-black/40 backdrop-blur-xl border-purple-500/30 p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        isActive ? 'bg-green-500/20 text-green-400' :
                        campaign.status === 'paused' ? 'bg-yellow-500/20 text-yellow-400' :
                        'bg-gray-500/20 text-gray-400'
                      }`}>
                        {isActive ? '🟢 Активна' : campaign.status === 'paused' ? '⏸️ Пауза' : '⏹️ Завершена'}
                      </span>
                      <span className="text-sm text-gray-400">
                        ID: {campaign.id}
                      </span>
                    </div>
                    <p className="text-white mb-2 line-clamp-2">{campaign.message}</p>
                    <div className="text-sm text-gray-400 space-y-1">
                      <div>📊 Отправлено: {campaign.sentCount} сообщений</div>
                      <div>💬 Чатов: {targetChatsArray.length}</div>
                      <div>⏱️ Интервал: {campaign.interval / 1000}сек</div>
                      <div>
                        📅 Завершится: {new Date(campaign.endTime).toLocaleString('ru-RU')}
                      </div>
                    </div>
                  </div>

                  <div className="flex space-x-2">
                    {isActive && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleStatusChange(campaign.id, 'paused')}
                        className="border-yellow-500/30 text-yellow-400 hover:bg-yellow-500/10"
                      >
                        ⏸️
                      </Button>
                    )}
                    {campaign.status === 'paused' && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleStatusChange(campaign.id, 'active')}
                        className="border-green-500/30 text-green-400 hover:bg-green-500/10"
                      >
                        ▶️
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDelete(campaign.id)}
                      className="border-red-500/30 text-red-400 hover:bg-red-500/10"
                    >
                      🗑️
                    </Button>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="w-full bg-gray-700/30 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-purple-500 to-blue-500 h-full transition-all duration-500"
                    style={{ width: `${Math.min(progress, 100)}%` }}
                  ></div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};
