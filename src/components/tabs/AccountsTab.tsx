import React, { useState, useEffect } from 'react';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { Input } from '../ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { baseUrl } from '../../lib/base-url';
import type { User } from '../App';
import type { Limits } from '../Dashboard';

interface Account {
  id: number;
  phone: string;
  apiId: string;
  name: string;
  sessionString: string;
  createdAt: number;
}

interface AccountsTabProps {
  user: User;
  limits: Limits | null;
  onRefresh: () => void;
}

export const AccountsTab: React.FC<AccountsTabProps> = ({ user, limits, onRefresh }) => {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [selectedAccount, setSelectedAccount] = useState<Account | null>(null);

  // Form state
  const [phone, setPhone] = useState('');
  const [apiId, setApiId] = useState('');
  const [apiHash, setApiHash] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [adding, setAdding] = useState(false);

  // Auth state
  const [authStep, setAuthStep] = useState<'code' | 'password'>('code');
  const [authKey, setAuthKey] = useState('');
  const [phoneCode, setPhoneCode] = useState('');
  const [password, setPassword] = useState('');
  const [authorizing, setAuthorizing] = useState(false);

  useEffect(() => {
    loadAccounts();
  }, []);

  const loadAccounts = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('ayo_token');
      const response = await fetch(`${baseUrl}/api/accounts`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        setAccounts(data.accounts);
      }
    } catch (error) {
      console.error('Failed to load accounts:', error);
    }
    setLoading(false);
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setAdding(true);

    try {
      const token = localStorage.getItem('ayo_token');
      const response = await fetch(`${baseUrl}/api/accounts`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          phone,
          apiId,
          apiHash,
          sessionString: '',
          name
        })
      });

      const data = await response.json();

      if (response.ok) {
        setOpen(false);
        setPhone('');
        setApiId('');
        setApiHash('');
        setName('');
        loadAccounts();
        onRefresh();
        
        // Предлагаем авторизовать аккаунт
        setSelectedAccount(data.account);
        setAuthOpen(true);
      } else {
        setError(data.error || 'Failed to add account');
      }
    } catch (err) {
      setError('Connection error');
    }

    setAdding(false);
  };

  const handleStartAuth = async () => {
    if (!selectedAccount) return;
    
    setAuthorizing(true);
    setError('');

    try {
      const token = localStorage.getItem('ayo_token');
      const response = await fetch(`${baseUrl}/api/accounts/authorize`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          accountId: selectedAccount.id,
          step: 'sendCode',
          phone: selectedAccount.phone
        })
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setAuthKey(data.authKey);
        setAuthStep('code');
      } else {
        setError(data.error || 'Failed to send code');
      }
    } catch (err) {
      setError('Connection error');
    }

    setAuthorizing(false);
  };

  const handleConfirmCode = async () => {
    if (!selectedAccount || !authKey) return;

    setAuthorizing(true);
    setError('');

    try {
      const token = localStorage.getItem('ayo_token');
      const response = await fetch(`${baseUrl}/api/accounts/authorize`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          accountId: selectedAccount.id,
          step: 'confirmCode',
          authKey,
          phone: selectedAccount.phone,
          phoneCode
        })
      });

      const data = await response.json();

      if (data.success) {
        setAuthOpen(false);
        setPhoneCode('');
        setPassword('');
        loadAccounts();
        alert('✅ Account authorized successfully!');
      } else if (data.needPassword) {
        setAuthStep('password');
      } else {
        setError(data.error || 'Invalid code');
      }
    } catch (err) {
      setError('Connection error');
    }

    setAuthorizing(false);
  };

  const handleConfirmPassword = async () => {
    if (!selectedAccount || !authKey) return;

    setAuthorizing(true);
    setError('');

    try {
      const token = localStorage.getItem('ayo_token');
      const response = await fetch(`${baseUrl}/api/accounts/authorize`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          accountId: selectedAccount.id,
          step: 'confirmPassword',
          authKey,
          password
        })
      });

      const data = await response.json();

      if (data.success) {
        setAuthOpen(false);
        setPhoneCode('');
        setPassword('');
        loadAccounts();
        alert('✅ Account authorized successfully!');
      } else {
        setError(data.error || 'Invalid password');
      }
    } catch (err) {
      setError('Connection error');
    }

    setAuthorizing(false);
  };

  const handleDelete = async (accountId: number) => {
    if (!confirm('Вы уверены что хотите удалить этот аккаунт?')) return;

    try {
      const token = localStorage.getItem('ayo_token');
      await fetch(`${baseUrl}/api/accounts/${accountId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      loadAccounts();
      onRefresh();
    } catch (error) {
      console.error('Failed to delete account:', error);
    }
  };

  const canAddMore = !limits || limits.maxAccounts === -1 || accounts.length < limits.maxAccounts;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-white">Telegram аккаунты</h2>
          {limits && (
            <p className="text-sm text-gray-400 mt-1">
              {limits.maxAccounts === -1 
                ? 'Неограниченное количество аккаунтов'
                : `${accounts.length} / ${limits.maxAccounts} аккаунтов`}
            </p>
          )}
        </div>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button
              disabled={!canAddMore}
              className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
            >
              ➕ Добавить аккаунт
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-black/90 backdrop-blur-xl border-purple-500/30 text-white">
            <DialogHeader>
              <DialogTitle className="text-2xl">Добавить Telegram аккаунт</DialogTitle>
            </DialogHeader>

            <form onSubmit={handleAdd} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Название</label>
                <Input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="bg-white/10 border-purple-500/30 text-white"
                  placeholder="Мой аккаунт"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Номер телефона</label>
                <Input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="bg-white/10 border-purple-500/30 text-white"
                  placeholder="+79991234567"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">API ID</label>
                <Input
                  type="text"
                  value={apiId}
                  onChange={(e) => setApiId(e.target.value)}
                  className="bg-white/10 border-purple-500/30 text-white"
                  placeholder="1234567"
                  required
                />
                <p className="text-xs text-gray-400 mt-1">
                  Получите на <a href="https://my.telegram.org/apps" target="_blank" className="text-purple-400 hover:underline">my.telegram.org/apps</a>
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">API Hash</label>
                <Input
                  type="text"
                  value={apiHash}
                  onChange={(e) => setApiHash(e.target.value)}
                  className="bg-white/10 border-purple-500/30 text-white"
                  placeholder="abcdef1234567890abcdef1234567890"
                  required
                />
              </div>

              <div className="bg-blue-500/20 border border-blue-500/50 text-blue-200 px-4 py-3 rounded-lg text-sm">
                <p className="font-medium mb-1">ℹ️ Как получить API ключи:</p>
                <ol className="list-decimal list-inside space-y-1 text-xs">
                  <li>Перейдите на <a href="https://my.telegram.org/apps" target="_blank" className="underline">my.telegram.org/apps</a></li>
                  <li>Войдите с вашим номером телефона</li>
                  <li>Создайте новое приложение</li>
                  <li>Скопируйте API ID и API Hash</li>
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
                {adding ? 'Добавление...' : 'Добавить аккаунт'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Authorization Dialog */}
      <Dialog open={authOpen} onOpenChange={setAuthOpen}>
        <DialogContent className="bg-black/90 backdrop-blur-xl border-purple-500/30 text-white">
          <DialogHeader>
            <DialogTitle className="text-2xl">Авторизация аккаунта</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            {!authKey ? (
              <>
                <p className="text-gray-300">
                  Для использования аккаунта необходимо авторизоваться. 
                  Мы отправим код подтверждения в Telegram на номер: <strong>{selectedAccount?.phone}</strong>
                </p>
                
                <Button
                  onClick={handleStartAuth}
                  disabled={authorizing}
                  className="w-full bg-gradient-to-r from-green-600 to-emerald-600"
                >
                  {authorizing ? 'Отправка...' : '📱 Отправить код'}
                </Button>
              </>
            ) : authStep === 'code' ? (
              <>
                <p className="text-gray-300">
                  Введите код который вы получили в Telegram:
                </p>
                
                <Input
                  type="text"
                  value={phoneCode}
                  onChange={(e) => setPhoneCode(e.target.value)}
                  className="bg-white/10 border-purple-500/30 text-white text-center text-2xl tracking-widest"
                  placeholder="12345"
                  maxLength={5}
                  autoFocus
                />

                {error && (
                  <div className="bg-red-500/20 border border-red-500/50 text-red-200 px-4 py-3 rounded-lg text-sm">
                    {error}
                  </div>
                )}

                <Button
                  onClick={handleConfirmCode}
                  disabled={authorizing || phoneCode.length < 5}
                  className="w-full bg-gradient-to-r from-purple-600 to-blue-600"
                >
                  {authorizing ? 'Проверка...' : 'Подтвердить код'}
                </Button>
              </>
            ) : (
              <>
                <p className="text-gray-300">
                  У вас включена двухфакторная аутентификация. Введите пароль:
                </p>
                
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-white/10 border-purple-500/30 text-white"
                  placeholder="Пароль 2FA"
                  autoFocus
                />

                {error && (
                  <div className="bg-red-500/20 border border-red-500/50 text-red-200 px-4 py-3 rounded-lg text-sm">
                    {error}
                  </div>
                )}

                <Button
                  onClick={handleConfirmPassword}
                  disabled={authorizing || !password}
                  className="w-full bg-gradient-to-r from-purple-600 to-blue-600"
                >
                  {authorizing ? 'Проверка...' : 'Подтвердить пароль'}
                </Button>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {!canAddMore && (
        <Card className="bg-yellow-500/10 border-yellow-500/30 p-4">
          <p className="text-yellow-400 text-sm">
            ⚠️ Вы достигли максимального количества аккаунтов. Обновите подписку чтобы добавить больше.
          </p>
        </Card>
      )}

      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-400 mx-auto"></div>
        </div>
      ) : accounts.length === 0 ? (
        <Card className="bg-black/40 backdrop-blur-xl border-purple-500/30 p-8 text-center">
          <div className="text-6xl mb-4">👤</div>
          <h3 className="text-2xl font-bold text-white mb-2">Нет аккаунтов</h3>
          <p className="text-gray-400 mb-4">
            Добавьте свой Telegram аккаунт для начала работы
          </p>
          <div className="text-sm text-gray-500">
            <p>Ваши данные хранятся в зашифрованном виде и используются</p>
            <p>только для отправки сообщений от вашего имени</p>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {accounts.map(account => {
            const isAuthorized = account.sessionString && account.sessionString.length > 0;
            
            return (
              <Card key={account.id} className="bg-black/40 backdrop-blur-xl border-purple-500/30 p-6 hover:border-purple-400/50 transition-all duration-300">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-white mb-1">{account.name}</h3>
                    <p className="text-sm text-gray-400">{account.phone}</p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleDelete(account.id)}
                    className="border-red-500/30 text-red-400 hover:bg-red-500/10"
                  >
                    🗑️
                  </Button>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between text-gray-400">
                    <span>API ID:</span>
                    <span className="font-mono">•••{account.apiId.slice(-4)}</span>
                  </div>
                  <div className="flex items-center justify-between text-gray-400">
                    <span>Добавлен:</span>
                    <span>{new Date(account.createdAt).toLocaleDateString('ru-RU')}</span>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-purple-500/20">
                  {isAuthorized ? (
                    <div className="flex items-center justify-center space-x-2 text-green-400">
                      <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                      <span className="text-sm">Авторизован</span>
                    </div>
                  ) : (
                    <Button
                      size="sm"
                      onClick={() => {
                        setSelectedAccount(account);
                        setAuthOpen(true);
                      }}
                      className="w-full bg-gradient-to-r from-yellow-600 to-orange-600 hover:from-yellow-700 hover:to-orange-700"
                    >
                      🔐 Авторизовать
                    </Button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};
