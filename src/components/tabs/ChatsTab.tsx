import React, { useState, useEffect } from 'react';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { Input } from '../ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { baseUrl } from '../../lib/base-url';
import type { User } from '../App';
import type { Limits } from '../Dashboard';

interface Chat {
  id: number;
  chatId: string;
  chatName: string;
  chatType: string;
  createdAt: number;
}

interface Account {
  id: number;
  name: string;
  phone: string;
  sessionString: string;
}

interface TelegramDialog {
  id: string;
  name: string;
  type: 'private' | 'group' | 'channel';
}

interface ChatsTabProps {
  user: User;
  limits: Limits | null;
  onRefresh: () => void;
}

export const ChatsTab: React.FC<ChatsTabProps> = ({ user, limits, onRefresh }) => {
  const [chats, setChats] = useState<Chat[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Form state
  const [chatId, setChatId] = useState('');
  const [chatName, setChatName] = useState('');
  const [chatType, setChatType] = useState<string>('group');
  const [error, setError] = useState('');
  const [adding, setAdding] = useState(false);

  // Import state
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [selectedAccount, setSelectedAccount] = useState<string>('');
  const [dialogs, setDialogs] = useState<TelegramDialog[]>([]);
  const [loadingDialogs, setLoadingDialogs] = useState(false);
  const [selectedDialogs, setSelectedDialogs] = useState<Set<string>>(new Set());
  const [importing, setImporting] = useState(false);

  useEffect(() => {
    loadChats();
    loadAccounts();
  }, []);

  const loadChats = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('ayo_token');
      const response = await fetch(`${baseUrl}/api/chats`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        setChats(data.chats);
      }
    } catch (error) {
      console.error('Failed to load chats:', error);
    }
    setLoading(false);
  };

  const loadAccounts = async () => {
    try {
      const token = localStorage.getItem('ayo_token');
      const response = await fetch(`${baseUrl}/api/accounts`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        // Только авторизованные аккаунты
        const authorized = data.accounts.filter((a: Account) => a.sessionString);
        setAccounts(authorized);
      }
    } catch (error) {
      console.error('Failed to load accounts:', error);
    }
  };

  const handleLoadDialogs = async () => {
    if (!selectedAccount) return;

    setLoadingDialogs(true);
    setError('');
    setDialogs([]);

    try {
      const token = localStorage.getItem('ayo_token');
      const response = await fetch(
        `${baseUrl}/api/accounts/dialogs?accountId=${selectedAccount}`,
        {
          headers: { 'Authorization': `Bearer ${token}` }
        }
      );

      const data = await response.json();

      if (response.ok) {
        setDialogs(data.dialogs);
      } else {
        setError(data.error || 'Failed to load dialogs');
      }
    } catch (err) {
      setError('Connection error');
    }

    setLoadingDialogs(false);
  };

  const handleToggleDialog = (dialogId: string) => {
    const newSelected = new Set(selectedDialogs);
    if (newSelected.has(dialogId)) {
      newSelected.delete(dialogId);
    } else {
      newSelected.add(dialogId);
    }
    setSelectedDialogs(newSelected);
  };

  const handleImportDialogs = async () => {
    if (selectedDialogs.size === 0) return;

    setImporting(true);
    setError('');

    try {
      const token = localStorage.getItem('ayo_token');
      const promises = Array.from(selectedDialogs).map(dialogId => {
        const dialog = dialogs.find(d => d.id === dialogId);
        if (!dialog) return Promise.resolve();

        return fetch(`${baseUrl}/api/chats`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            chatId: dialog.id,
            chatName: dialog.name,
            chatType: dialog.type
          })
        });
      });

      await Promise.all(promises);

      setImportOpen(false);
      setSelectedDialogs(new Set());
      setDialogs([]);
      setSelectedAccount('');
      loadChats();
      onRefresh();
      
      alert(`✅ Импортировано ${selectedDialogs.size} чатов!`);
    } catch (err) {
      setError('Failed to import chats');
    }

    setImporting(false);
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setAdding(true);

    try {
      const token = localStorage.getItem('ayo_token');
      const response = await fetch(`${baseUrl}/api/chats`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          chatId,
          chatName,
          chatType
        })
      });

      const data = await response.json();

      if (response.ok) {
        setOpen(false);
        setChatId('');
        setChatName('');
        setChatType('group');
        loadChats();
        onRefresh();
      } else {
        setError(data.error || 'Failed to add chat');
      }
    } catch (err) {
      setError('Connection error');
    }

    setAdding(false);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Вы уверены что хотите удалить этот чат?')) return;

    try {
      const token = localStorage.getItem('ayo_token');
      await fetch(`${baseUrl}/api/chats/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      loadChats();
      onRefresh();
    } catch (error) {
      console.error('Failed to delete chat:', error);
    }
  };

  const canAddMore = !limits || limits.maxChats === -1 || chats.length < limits.maxChats;

  const filteredChats = chats.filter(chat =>
    chat.chatName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    chat.chatId.includes(searchTerm)
  );

  const getChatIcon = (type: string) => {
    switch (type) {
      case 'private': return '👤';
      case 'group': return '👥';
      case 'channel': return '📢';
      default: return '💬';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">Чаты для рассылки</h2>
          {limits && (
            <p className="text-sm text-gray-400 mt-1">
              {limits.maxChats === -1 
                ? 'Неограниченное количество чатов'
                : `${chats.length} / ${limits.maxChats} чатов`}
            </p>
          )}
        </div>

        <div className="flex gap-2">
          <Dialog open={importOpen} onOpenChange={setImportOpen}>
            <DialogTrigger asChild>
              <Button
                disabled={accounts.length === 0}
                className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
              >
                📥 Импорт из Telegram
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-black/90 backdrop-blur-xl border-purple-500/30 text-white max-w-2xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="text-2xl">Импорт чатов из Telegram</DialogTitle>
              </DialogHeader>

              <div className="space-y-4">
                {accounts.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-gray-400">
                      Сначала добавьте и авторизуйте Telegram аккаунт
                    </p>
                  </div>
                ) : (
                  <>
                    <div>
                      <label className="block text-sm font-medium mb-2">Выберите аккаунт</label>
                      <Select value={selectedAccount} onValueChange={setSelectedAccount}>
                        <SelectTrigger className="bg-white/10 border-purple-500/30 text-white">
                          <SelectValue placeholder="Выберите аккаунт..." />
                        </SelectTrigger>
                        <SelectContent>
                          {accounts.map(account => (
                            <SelectItem key={account.id} value={account.id.toString()}>
                              {account.name} ({account.phone})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {selectedAccount && (
                      <>
                        <Button
                          onClick={handleLoadDialogs}
                          disabled={loadingDialogs}
                          className="w-full bg-gradient-to-r from-blue-600 to-purple-600"
                        >
                          {loadingDialogs ? 'Загрузка...' : '📋 Загрузить список диалогов'}
                        </Button>

                        {dialogs.length > 0 && (
                          <>
                            <div className="text-sm text-gray-400">
                              Выбрано: {selectedDialogs.size} из {dialogs.length}
                            </div>

                            <div className="space-y-2 max-h-96 overflow-y-auto">
                              {dialogs.map(dialog => (
                                <Card
                                  key={dialog.id}
                                  onClick={() => handleToggleDialog(dialog.id)}
                                  className={`p-4 cursor-pointer transition-all ${
                                    selectedDialogs.has(dialog.id)
                                      ? 'bg-purple-500/30 border-purple-400'
                                      : 'bg-white/5 border-purple-500/20 hover:border-purple-500/40'
                                  }`}
                                >
                                  <div className="flex items-center space-x-3">
                                    <div className="text-2xl">{getChatIcon(dialog.type)}</div>
                                    <div className="flex-1">
                                      <h4 className="font-medium text-white">{dialog.name}</h4>
                                      <p className="text-xs text-gray-400 font-mono">{dialog.id}</p>
                                    </div>
                                    <div>
                                      {selectedDialogs.has(dialog.id) && (
                                        <div className="text-green-400">✓</div>
                                      )}
                                    </div>
                                  </div>
                                </Card>
                              ))}
                            </div>

                            <Button
                              onClick={handleImportDialogs}
                              disabled={importing || selectedDialogs.size === 0}
                              className="w-full bg-gradient-to-r from-green-600 to-emerald-600"
                            >
                              {importing 
                                ? 'Импортирование...' 
                                : `Импортировать выбранные (${selectedDialogs.size})`}
                            </Button>
                          </>
                        )}
                      </>
                    )}

                    {error && (
                      <div className="bg-red-500/20 border border-red-500/50 text-red-200 px-4 py-3 rounded-lg text-sm">
                        {error}
                      </div>
                    )}
                  </>
                )}
              </div>
            </DialogContent>
          </Dialog>

          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button
                disabled={!canAddMore}
                className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
              >
                ➕ Добавить чат
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-black/90 backdrop-blur-xl border-purple-500/30 text-white">
              <DialogHeader>
                <DialogTitle className="text-2xl">Добавить чат вручную</DialogTitle>
              </DialogHeader>

              <form onSubmit={handleAdd} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Название чата</label>
                  <Input
                    type="text"
                    value={chatName}
                    onChange={(e) => setChatName(e.target.value)}
                    className="bg-white/10 border-purple-500/30 text-white"
                    placeholder="Моя группа"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">ID чата</label>
                  <Input
                    type="text"
                    value={chatId}
                    onChange={(e) => setChatId(e.target.value)}
                    className="bg-white/10 border-purple-500/30 text-white"
                    placeholder="-1001234567890"
                    required
                  />
                  <p className="text-xs text-gray-400 mt-1">
                    Для получения ID используйте @username_to_id_bot
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Тип чата</label>
                  <Select value={chatType} onValueChange={setChatType}>
                    <SelectTrigger className="bg-white/10 border-purple-500/30 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="private">👤 Личный чат</SelectItem>
                      <SelectItem value="group">👥 Группа</SelectItem>
                      <SelectItem value="channel">📢 Канал</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="bg-blue-500/20 border border-blue-500/50 text-blue-200 px-4 py-3 rounded-lg text-sm">
                  <p className="font-medium mb-1">ℹ️ Как получить ID чата:</p>
                  <ol className="list-decimal list-inside space-y-1 text-xs">
                    <li>Откройте чат в Telegram</li>
                    <li>Напишите @username_to_id_bot</li>
                    <li>Перешлите сообщение из нужного чата боту</li>
                    <li>Бот отправит вам ID чата</li>
                  </ol>
                </div>

                {error && (
                  <div className="bg-red-500/20 border border-red-500/50 text-red-200 px-4 py-3 rounded-lg text-sm">
                    {error}
                  </div>
                )}

                <Button
                  type="submit"
                  disabled={adding}
                  className="w-full bg-gradient-to-r from-purple-600 to-blue-600"
                >
                  {adding ? 'Добавление...' : 'Добавить чат'}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {!canAddMore && (
        <Card className="bg-yellow-500/10 border-yellow-500/30 p-4">
          <p className="text-yellow-400 text-sm">
            ⚠️ Вы достигли максимального количества чатов. Обновите подписку чтобы добавить больше.
          </p>
        </Card>
      )}

      {chats.length > 0 && (
        <div>
          <Input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="bg-black/40 border-purple-500/30 text-white"
            placeholder="🔍 Поиск по чатам..."
          />
        </div>
      )}

      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-400 mx-auto"></div>
        </div>
      ) : filteredChats.length === 0 ? (
        <Card className="bg-black/40 backdrop-blur-xl border-purple-500/30 p-8 text-center">
          <div className="text-6xl mb-4">💬</div>
          <h3 className="text-2xl font-bold text-white mb-2">
            {searchTerm ? 'Чаты не найдены' : 'Нет чатов'}
          </h3>
          <p className="text-gray-400">
            {searchTerm 
              ? 'Попробуйте изменить поисковый запрос'
              : 'Добавьте чаты для отправки рассылок'}
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredChats.map(chat => (
            <Card key={chat.id} className="bg-black/40 backdrop-blur-xl border-purple-500/30 p-6 hover:border-purple-400/50 transition-all duration-300">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-start space-x-3 flex-1">
                  <div className="text-3xl">{getChatIcon(chat.chatType)}</div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-bold text-white mb-1 truncate">
                      {chat.chatName}
                    </h3>
                    <p className="text-xs text-gray-400 font-mono truncate">
                      {chat.chatId}
                    </p>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleDelete(chat.id)}
                  className="border-red-500/30 text-red-400 hover:bg-red-500/10 ml-2 flex-shrink-0"
                >
                  🗑️
                </Button>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between text-gray-400">
                  <span>Тип:</span>
                  <span className="capitalize">
                    {chat.chatType === 'private' ? 'Личный' :
                     chat.chatType === 'group' ? 'Группа' :
                     chat.chatType === 'channel' ? 'Канал' : chat.chatType}
                  </span>
                </div>
                <div className="flex items-center justify-between text-gray-400">
                  <span>Добавлен:</span>
                  <span>{new Date(chat.createdAt).toLocaleDateString('ru-RU')}</span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
