import React, { useState } from 'react';
import { Clock, CheckCircle, XCircle, DollarSign, Bell, Volume2, VolumeX, Users, CreditCard } from 'lucide-react';
import { useOrder } from '../../context/OrderContext';
import { Order } from '../../types/order';

const OrderManagement: React.FC = () => {
  const { 
    getOrdersWithDetails,
    orderSessions,
    updateOrderStatus, 
    completeSession,
    notifications,
    clearNotifications,
    playNotificationSound,
    setPlayNotificationSound
  } = useOrder();
  
  const [selectedStatus, setSelectedStatus] = useState<string>('active');

  const filteredSessions = selectedStatus === 'all' 
    ? orderSessions 
    : orderSessions.filter(session => session.status === selectedStatus);

  const getStatusColor = (status: Order['status']) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'preparing': return 'bg-blue-100 text-blue-800';
      case 'ready': return 'bg-green-100 text-green-800';
      case 'delivered': return 'bg-gray-100 text-gray-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: Order['status']) => {
    switch (status) {
      case 'pending': return 'Bekliyor';
      case 'preparing': return 'Hazırlanıyor';
      case 'ready': return 'Hazır';
      case 'delivered': return 'Teslim Edildi';
      case 'cancelled': return 'İptal';
      default: return status;
    }
  };

  const getPaymentStatusColor = (status: Order['paymentStatus']) => {
    return status === 'paid' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800';
  };

  const getPaymentStatusText = (status: Order['paymentStatus']) => {
    return status === 'paid' ? 'Ödendi' : 'Ödenmedi';
  };

  const statusOptions = [
    { value: 'active', label: 'Aktif Masalar' },
    { value: 'completed', label: 'Tamamlanan' },
    { value: 'all', label: 'Tümü' },
  ];

  const orderStatusOptions = [
    { value: 'pending', label: 'Bekliyor' },
    { value: 'preparing', label: 'Hazırlanıyor' },
    { value: 'ready', label: 'Hazır' },
    { value: 'delivered', label: 'Teslim Edildi' },
    { value: 'cancelled', label: 'İptal' },
  ];

  return (
    <div className="space-y-6">
      {/* Header with Notifications */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Sipariş Yönetimi</h2>
        
        <div className="flex items-center gap-4">
          {/* Sound Toggle */}
          <button
            onClick={() => setPlayNotificationSound(!playNotificationSound)}
            className={`p-2 rounded-lg transition-colors ${
              playNotificationSound 
                ? 'bg-green-100 text-green-600 hover:bg-green-200' 
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
            title={playNotificationSound ? 'Sesi Kapat' : 'Sesi Aç'}
          >
            {playNotificationSound ? <Volume2 size={20} /> : <VolumeX size={20} />}
          </button>

          {/* Notifications */}
          {notifications.length > 0 && (
            <div className="relative">
              <button
                onClick={clearNotifications}
                className="flex items-center gap-2 px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors"
              >
                <Bell size={20} />
                <span>{notifications.length} Yeni Sipariş</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Status Filter */}
      <div className="flex flex-wrap gap-2">
        {statusOptions.map((option) => (
          <button
            key={option.value}
            onClick={() => setSelectedStatus(option.value)}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              selectedStatus === option.value
                ? 'bg-blue-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      {/* Orders List */}
      {filteredSessions.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-400 text-6xl mb-4">📋</div>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">
            {selectedStatus === 'active' ? 'Aktif masa yok' : 'Bu durumda masa yok'}
          </h3>
          <p className="text-gray-500">
            Siparişler geldiğinde masalar burada görünecek
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredSessions.map((session) => (
            <div
              key={session.sessionId}
              className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow"
            >
              {/* Session Header */}
              <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Users size={24} />
                    <div>
                      <h3 className="text-xl font-bold">Masa {session.tableNumber}</h3>
                      <p className="text-blue-100 text-sm">
                        Session: {session.sessionId.slice(-8)}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold">{session.totalAmount} ₺</div>
                    <div className="text-blue-100 text-sm">
                      {session.orders.length} sipariş
                    </div>
                  </div>
                </div>
              </div>

              {/* Orders in Session */}
              <div className="p-4 space-y-4">
                {session.orders.map((order) => (
                  <div key={order.id} className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg">
                    <img
                      src={order.menuItem.image}
                      alt={order.menuItem.name}
                      className="w-16 h-16 object-cover rounded-lg"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = 'https://images.pexels.com/photos/262978/pexels-photo-262978.jpeg?auto=compress&cs=tinysrgb&w=500';
                      }}
                    />
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h4 className="font-semibold text-gray-900">{order.menuItem.name}</h4>
                          <p className="text-sm text-gray-600">{order.quantity} adet • {order.menuItem.price * order.quantity} ₺</p>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
                          {getStatusText(order.status)}
                        </span>
                      </div>
                      
                      {order.customerNote && (
                        <div className="mb-3 p-2 bg-blue-50 rounded text-sm text-blue-800">
                          <strong>Not:</strong> {order.customerNote}
                        </div>
                      )}
                      
                      <div className="flex items-center gap-2">
                        <Clock size={16} className="text-gray-500" />
                        <select
                          value={order.status}
                          onChange={(e) => updateOrderStatus(order.id, e.target.value as Order['status'])}
                          className="px-3 py-1 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                          {orderStatusOptions.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Session Actions */}
              <div className="bg-gray-50 p-4 border-t">
                <div className="flex items-center justify-between">
                  <div className="text-sm text-gray-600">
                    Son sipariş: {new Date(session.lastOrderAt).toLocaleString('tr-TR')}
                  </div>
                  
                  {/* Complete Session Button */}
                  {session.status === 'active' && session.orders.every(o => o.status === 'delivered') && (
                    <button
                      onClick={() => completeSession(session.sessionId)}
                      className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
                    >
                      <CreditCard size={16} />
                      Ödeme Tamamlandı
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default OrderManagement;