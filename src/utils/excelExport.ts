import { OrderWithDetails } from '../types/order';

export const exportToExcel = (orders: OrderWithDetails[], fileName: string = 'siparisler') => {
  // Create CSV content
  const headers = [
    'Sipariş ID',
    'Masa No',
    'Yemek Adı',
    'Adet',
    'Birim Fiyat',
    'Toplam Fiyat',
    'Durum',
    'Ödeme Durumu',
    'Müşteri Notu',
    'Sipariş Tarihi',
    'Güncelleme Tarihi'
  ];

  const csvContent = [
    headers.join(','),
    ...orders.map(order => [
      order.id,
      order.table.number,
      `"${typeof order.menuItem.name === 'string' ? order.menuItem.name : order.menuItem.name}"`,
      order.quantity,
      order.menuItem.price,
      order.menuItem.price * order.quantity,
      getStatusText(order.status),
      getPaymentStatusText(order.paymentStatus),
      `"${order.customerNote || ''}"`,
      new Date(order.createdAt).toLocaleString('tr-TR'),
      new Date(order.updatedAt).toLocaleString('tr-TR')
    ].join(','))
  ].join('\n');

  // Add BOM for proper UTF-8 encoding in Excel
  const BOM = '\uFEFF';
  const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
  
  // Create download link
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', `${fileName}_${new Date().toISOString().split('T')[0]}.csv`);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

const getStatusText = (status: string): string => {
  switch (status) {
    case 'pending': return 'Bekliyor';
    case 'preparing': return 'Hazırlanıyor';
    case 'ready': return 'Hazır';
    case 'delivered': return 'Teslim Edildi';
    case 'cancelled': return 'İptal';
    default: return status;
  }
};

const getPaymentStatusText = (status: string): string => {
  return status === 'paid' ? 'Ödendi' : 'Ödenmedi';
};