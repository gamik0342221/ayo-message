import React, { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { baseUrl } from '../lib/base-url';
import type { User } from './App';

interface AdminUser {
  id: number;
  username: string;
  subscriptionType: string;
  subscriptionExpiry: number | null;
  createdAt: number;
}

interface AdminPanelProps {
  user: User;
  onBack: () => void;
  onLogout: () => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ user, onBack, onLogout }) => {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState<number | null>(null);
  const [actionType, setActionType] = useState<'add' | 'remove'>('add');
  const [subscriptionType, setSubscriptionType] = useState<'basic' | 'premium'>('basic');
  const [days, setDays] = useState('30');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('ayo_token');
      const response = await fetch(`${baseUrl}/api/admin/users`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        setUsers(data.users);
      }
    } catch (error) {
      console.error('Failed to load users:', error);
    }
    setLoading(false);
  };

  const handleAction = async () => {
    if (!selectedUser) return;

    setProcessing(true);
    try {
      const token = localStorage.getItem('ayo_token');
      const response = await fetch(`${baseUrl}/api/admin/users`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          userId: selectedUser,
          action: actionType,
          subscriptionType,
          days: parseInt(days)
        })
      });

      if (response.ok) {
        loadUsers();
        setSelectedUser(null);
      }
    } catch (error) {
      console.error('Failed to perform action:', error);
    }
    setProcessing(false);
  };

  const filteredUsers = users.filter(u =>
    u.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.id.toString().includes(searchTerm)
  );

  const stats = {
    totalUsers: users.length,
    activeSubscriptions: users.filter(u => u.subscriptionExpiry && u.subscriptionExpiry > Date.now()).length,
    premiumUsers: users.filter(u => u.subscriptionType === 'premium').length,
    basicUsers: users.filter(u => u.subscriptionType === 'basic').length
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-black">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-1/2 -left-1/2 w-full h-full bg-gradient-to-br from-red-500/10 to-transparent rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-1/2 -right-1/2 w-full h-full bg-gradient-to-tl from-orange-500/10 to-transparent rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
      </div>

      {/* Header */}
      <div className="relative z-10 border-b border-red-500/30 bg-black/20 backdrop-blur-lg">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold bg-gradient-to-r from-red-400 to-orange-400 bg-clip-text text-transparent">
                👑 Админ Панель
              </h1>
              <span className="text-gray-400">@{user.username}</span>
            </div>
            
            <div className="flex items-center space-x-2">
              <Button
                onClick={onBack}
                variant="outline"
                className="border-purple-500/30 text-purple-400 hover:bg-purple-500/10"
              >
                ← Назад
              </Button>
              <Button
                onClick={onLogout}
                variant="outline"
                className="border-red-500/30 text-red-400 hover:bg-red-500/10"
              >
                Выход
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="relative z-10 container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="bg-black/40 backdrop-blur-xl border-red-500/30 p-4">
            <div className="text-sm text-gray-400 mb-1">Всего пользователей</div>
            <div className="text-2xl font-bold text-white">{stats.totalUsers}</div>
          </Card>

          <Card className="bg-black/40 backdrop-blur-xl border-green-500/30 p-4">
            <div className="text-sm text-gray-400 mb-1">Активных подписок</div>
            <div className="text-2xl font-bold text-white">{stats.activeSubscriptions}</div>
          </Card>

          <Card className="bg-black/40 backdrop-blur-xl border-yellow-500/30 p-4">
            <div className="text-sm text-gray-400 mb-1">Premium</div>
            <div className="text-2xl font-bold text-white">{stats.premiumUsers}</div>
          </Card>

          <Card className="bg-black/40 backdrop-blur-xl border-blue-500/30 p-4">
            <div className="text-sm text-gray-400 mb-1">Basic</div>
            <div className="text-2xl font-bold text-white">{stats.basicUsers}</div>
          </Card>
        </div>
      </div>

      {/* Main content */}
      <div className="relative z-10 container mx-auto px-4 pb-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Control panel */}
          <Card className="bg-black/40 backdrop-blur-xl border-red-500/30 p-6">
            <h3 className="text-xl font-bold text-white mb-4">Управление подписками</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Выберите пользователя
                </label>
                <Select value={selectedUser?.toString() || ''} onValueChange={(v) => setSelectedUser(parseInt(v))}>
                  <SelectTrigger className="bg-white/10 border-purple-500/30 text-white">
                    <SelectValue placeholder="Выберите пользователя" />
                  </SelectTrigger>
                  <SelectContent>
                    {users.map(u => (
                      <SelectItem key={u.id} value={u.id.toString()}>
                        #{u.id} - {u.username}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Действие
                </label>
                <Select value={actionType} onValueChange={(v: any) => setActionType(v)}>
                  <SelectTrigger className="bg-white/10 border-purple-500/30 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="add">➕ Добавить подписку</SelectItem>
                    <SelectItem value="remove">❌ Удалить подписку</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {actionType === 'add' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Тип подписки
                    </label>
                    <Select value={subscriptionType} onValueChange={(v: any) => setSubscriptionType(v)}>
                      <SelectTrigger className="bg-white/10 border-purple-500/30 text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="basic">⭐ Basic</SelectItem>
                        <SelectItem value="premium">💎 Premium</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Количество дней
                    </label>
                    <Input
                      type="number"
                      value={days}
                      onChange={(e) => setDays(e.target.value)}
                      className="bg-white/10 border-purple-500/30 text-white"
                      min="1"
                    />
                  </div>
                </>
              )}

              <Button
                onClick={handleAction}
                disabled={!selectedUser || processing}
                className="w-full bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700"
              >
                {processing ? 'Обработка...' : actionType === 'add' ? 'Добавить подписку' : 'Удалить подписку'}
              </Button>
            </div>
          </Card>

          {/* Users list */}
          <Card className="bg-black/40 backdrop-blur-xl border-red-500/30 p-6 lg:col-span-2">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-white">Пользователи</h3>
              <Button
                onClick={loadUsers}
                variant="outline"
                className="border-purple-500/30 text-purple-400 hover:bg-purple-500/10"
              >
                🔄
              </Button>
            </div>

            <Input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-white/10 border-purple-500/30 text-white mb-4"
              placeholder="🔍 Поиск по ID или имени..."
            />

            {loading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-400 mx-auto"></div>
              </div>
            ) : (
              <div className="space-y-2 max-h-[600px] overflow-y-auto">
                {filteredUsers.map(u => {
                  const hasActive = u.subscriptionExpiry && u.subscriptionExpiry > Date.now();
                  const daysLeft = u.subscriptionExpiry 
                    ? Math.ceil((u.subscriptionExpiry - Date.now()) / (1000 * 60 * 60 * 24))
                    : 0;

                  return (
                    <div
                      key={u.id}
                      className={`bg-white/5 rounded-lg p-4 border transition-all hover:bg-white/10 cursor-pointer ${
                        selectedUser === u.id ? 'border-red-500/50' : 'border-white/10'
                      }`}
                      onClick={() => setSelectedUser(u.id)}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <div className="flex items-center space-x-2">
                            <span className="text-white font-bold">#{u.id}</span>
                            <span className="text-gray-300">@{u.username}</span>
                          </div>
                          <div className="text-sm text-gray-400 mt-1">
                            Регистрация: {new Date(u.createdAt).toLocaleDateString('ru-RU')}
                          </div>
                        </div>
                        <div className="text-right">
                          {hasActive ? (
                            <div>
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                u.subscriptionType === 'premium'
                                  ? 'bg-yellow-500/20 text-yellow-400'
                                  : 'bg-green-500/20 text-green-400'
                              }`}>
                                {u.subscriptionType === 'premium' ? '💎 PREMIUM' : '⭐ BASIC'}
                              </span>
                              <div className="text-xs text-gray-400 mt-1">
                                {daysLeft} {daysLeft === 1 ? 'день' : daysLeft < 5 ? 'дня' : 'дней'}
                              </div>
                            </div>
                          ) : (
                            <span className="px-2 py-1 rounded-full text-xs font-medium bg-gray-500/20 text-gray-400">
                              НЕТ ПОДПИСКИ
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}

                {filteredUsers.length === 0 && (
                  <div className="text-center py-8 text-gray-400">
                    Пользователи не найдены
                  </div>
                )}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};
