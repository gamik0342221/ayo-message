import React, { useState } from 'react';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { baseUrl } from '../../lib/base-url';
import type { User } from '../App';

interface SubscriptionTabProps {
  user: User;
}

interface PricingPlan {
  id: string;
  name: string;
  days: number;
  price: number;
  popular?: boolean;
}

const BASIC_PLANS: PricingPlan[] = [
  { id: '1d-basic', name: '1 день', days: 1, price: 20 },
  { id: '14d-basic', name: '14 дней', days: 14, price: 280, popular: true },
  { id: '30d-basic', name: '30 дней', days: 30, price: 600 },
  { id: '90d-basic', name: '3 месяца', days: 90, price: 1800 },
  { id: '365d-basic', name: '1 год', days: 365, price: 6500 },
];

const PREMIUM_PLANS: PricingPlan[] = [
  { id: '1d-premium', name: '1 день', days: 1, price: 24 },
  { id: '14d-premium', name: '14 дней', days: 14, price: 336, popular: true },
  { id: '30d-premium', name: '30 дней', days: 30, price: 720 },
  { id: '90d-premium', name: '3 месяца', days: 90, price: 2160 },
  { id: '365d-premium', name: '1 год', days: 365, price: 7800 },
];

export const SubscriptionTab: React.FC<SubscriptionTabProps> = ({ user }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedPayment, setSelectedPayment] = useState<'crypto' | 'ru' | 'ua' | null>(null);

  const hasActiveSubscription = user.subscriptionExpiry && user.subscriptionExpiry > Date.now();
  const daysLeft = user.subscriptionExpiry 
    ? Math.ceil((user.subscriptionExpiry - Date.now()) / (1000 * 60 * 60 * 24))
    : 0;

  const handlePurchase = async (planId: string, paymentMethod: 'crypto' | 'ru' | 'ua') => {
    if (paymentMethod === 'ru' || paymentMethod === 'ua') {
      alert('Приносим извинения, технические неполадки. Пожалуйста, свяжитесь с менеджером @aYomsg_support');
      return;
    }

    setError('');
    setLoading(true);
    setSelectedPayment(paymentMethod);

    try {
      const token = localStorage.getItem('ayo_token');
      const response = await fetch(`${baseUrl}/api/payment/create-invoice`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ planId })
      });

      const data = await response.json();

      if (response.ok) {
        // Открываем ссылку на оплату
        window.open(data.payUrl, '_blank');
      } else {
        setError(data.error || 'Failed to create invoice');
      }
    } catch (err) {
      setError('Connection error');
    }

    setLoading(false);
    setSelectedPayment(null);
  };

  const renderPlanCard = (plan: PricingPlan, isPremium: boolean) => (
    <Card
      key={plan.id}
      className={`bg-black/40 backdrop-blur-xl border-purple-500/30 p-6 relative overflow-hidden transition-all duration-300 hover:scale-105 hover:border-purple-400/50 ${
        plan.popular ? 'ring-2 ring-purple-500' : ''
      }`}
    >
      {plan.popular && (
        <div className="absolute top-0 right-0 bg-gradient-to-r from-purple-600 to-blue-600 text-white text-xs font-bold px-3 py-1 rounded-bl-lg">
          🔥 ПОПУЛЯРНЫЙ
        </div>
      )}

      <div className="text-center mb-6">
        <h3 className="text-2xl font-bold text-white mb-2">{plan.name}</h3>
        <div className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent mb-2">
          {plan.price}₽
        </div>
        <p className="text-sm text-gray-400">
          {(plan.price / plan.days).toFixed(1)}₽ / день
        </p>
      </div>

      <div className="space-y-3 mb-6 text-sm">
        {isPremium ? (
          <>
            <div className="flex items-center text-green-400">
              <span className="mr-2">✓</span>
              <span>Неограниченное кол-во чатов</span>
            </div>
            <div className="flex items-center text-green-400">
              <span className="mr-2">✓</span>
              <span>Неограниченное кол-во аккаунтов</span>
            </div>
            <div className="flex items-center text-green-400">
              <span className="mr-2">✓</span>
              <span>Отправка каждые 10 секунд</span>
            </div>
            <div className="flex items-center text-green-400">
              <span className="mr-2">✓</span>
              <span>Неограниченное кол-во сообщений</span>
            </div>
            <div className="flex items-center text-green-400">
              <span className="mr-2">✓</span>
              <span>Без рекламной подписи</span>
            </div>
          </>
        ) : (
          <>
            <div className="flex items-center text-gray-300">
              <span className="mr-2">✓</span>
              <span>До 200 чатов</span>
            </div>
            <div className="flex items-center text-gray-300">
              <span className="mr-2">✓</span>
              <span>До 3 аккаунтов</span>
            </div>
            <div className="flex items-center text-gray-300">
              <span className="mr-2">✓</span>
              <span>Отправка каждые 15 минут</span>
            </div>
            <div className="flex items-center text-gray-300">
              <span className="mr-2">✓</span>
              <span>До 100 сообщений в день</span>
            </div>
            <div className="flex items-center text-yellow-400">
              <span className="mr-2">⚠️</span>
              <span>С рекламной подписью</span>
            </div>
          </>
        )}
      </div>

      <div className="space-y-2">
        <Button
          onClick={() => handlePurchase(plan.id, 'crypto')}
          disabled={loading}
          className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700"
        >
          {loading && selectedPayment === 'crypto' ? 'Загрузка...' : '💳 CryptoBot'}
        </Button>
        
        <div className="grid grid-cols-2 gap-2">
          <Button
            onClick={() => handlePurchase(plan.id, 'ru')}
            disabled={loading}
            variant="outline"
            className="border-purple-500/30 text-purple-400 hover:bg-purple-500/10 text-xs"
          >
            🇷🇺 RU CARD
          </Button>
          <Button
            onClick={() => handlePurchase(plan.id, 'ua')}
            disabled={loading}
            variant="outline"
            className="border-purple-500/30 text-purple-400 hover:bg-purple-500/10 text-xs"
          >
            🇺🇦 UA CARD
          </Button>
        </div>
      </div>
    </Card>
  );

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-white mb-2">Выберите подписку</h2>
        <p className="text-gray-400">Начните отправлять рассылки прямо сейчас</p>
      </div>

      {hasActiveSubscription && (
        <Card className="bg-gradient-to-r from-green-500/20 to-emerald-500/20 border-green-500/30 p-6 text-center">
          <div className="text-4xl mb-2">✅</div>
          <h3 className="text-xl font-bold text-white mb-1">
            Подписка активна
          </h3>
          <p className="text-gray-300 mb-3">
            Осталось {daysLeft} {daysLeft === 1 ? 'день' : daysLeft < 5 ? 'дня' : 'дней'}
          </p>
          <p className="text-sm text-gray-400">
            Тип: <span className="font-bold text-white uppercase">{user.subscriptionType}</span>
          </p>
          <p className="text-xs text-gray-500 mt-2">
            Истекает: {new Date(user.subscriptionExpiry).toLocaleDateString('ru-RU')}
          </p>
        </Card>
      )}

      {error && (
        <Card className="bg-red-500/20 border-red-500/30 p-4">
          <p className="text-red-200 text-sm">{error}</p>
        </Card>
      )}

      <Tabs defaultValue="basic" className="space-y-6">
        <TabsList className="bg-black/40 backdrop-blur-xl border border-purple-500/30 w-full">
          <TabsTrigger value="basic" className="flex-1 data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-600 data-[state=active]:to-blue-600">
            ⭐ Базовая подписка
          </TabsTrigger>
          <TabsTrigger value="premium" className="flex-1 data-[state=active]:bg-gradient-to-r data-[state=active]:from-yellow-600 data-[state=active]:to-orange-600">
            💎 Premium подписка
          </TabsTrigger>
        </TabsList>

        <TabsContent value="basic">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
            {BASIC_PLANS.map(plan => renderPlanCard(plan, false))}
          </div>
        </TabsContent>

        <TabsContent value="premium">
          <div className="mb-6 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border border-yellow-500/30 rounded-lg p-6 text-center">
            <div className="text-4xl mb-2">💎</div>
            <h3 className="text-xl font-bold text-white mb-2">Premium подписка</h3>
            <p className="text-gray-300 text-sm">
              Получите неограниченные возможности и работайте без ограничений!
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
            {PREMIUM_PLANS.map(plan => renderPlanCard(plan, true))}
          </div>
        </TabsContent>
      </Tabs>

      <Card className="bg-black/40 backdrop-blur-xl border-purple-500/30 p-6">
        <h3 className="text-xl font-bold text-white mb-4">❓ Часто задаваемые вопросы</h3>
        <div className="space-y-4 text-sm">
          <div>
            <p className="font-medium text-white mb-1">Как активируется подписка?</p>
            <p className="text-gray-400">После оплаты подписка активируется автоматически в течение нескольких минут.</p>
          </div>
          <div>
            <p className="font-medium text-white mb-1">Можно ли продлить подписку?</p>
            <p className="text-gray-400">Да, вы можете купить новую подписку в любой момент. Дни суммируются.</p>
          </div>
          <div>
            <p className="font-medium text-white mb-1">Безопасно ли использовать сервис?</p>
            <p className="text-gray-400">Да, все данные хранятся в зашифрованном виде. Мы не передаем ваши данные третьим лицам.</p>
          </div>
          <div>
            <p className="font-medium text-white mb-1">Есть вопросы?</p>
            <p className="text-gray-400">
              Свяжитесь с нашей поддержкой: <a href="https://t.me/aYomsg_support" target="_blank" className="text-purple-400 hover:underline">@aYomsg_support</a>
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
};
