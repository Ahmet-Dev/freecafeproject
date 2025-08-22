import React, { useState } from 'react';
import { X, ShoppingCart, Users } from 'lucide-react';
import { MenuItem } from '../../types/menu';
import { useOrder } from '../../context/OrderContext';
import { useMenu } from '../../context/MenuContext';
import { useLanguage } from '../../context/LanguageContext';
import { getImageFromStorage } from '../../utils/fileUtils';

interface OrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: MenuItem | null;
}

const OrderModal: React.FC<OrderModalProps> = ({ isOpen, onClose, item }) => {
  const { addOrder, getTableByNumber } = useOrder();
  const { getLocalizedText } = useMenu();
  const { t } = useLanguage();
  
  const [formData, setFormData] = useState({
    tableNumber: '',
    quantity: 1,
    customerNote: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.tableNumber.trim()) {
      newErrors.tableNumber = 'Masa numarası zorunludur';
    } else {
      const tableNum = parseInt(formData.tableNumber);
      if (isNaN(tableNum) || tableNum < 1) {
        newErrors.tableNumber = 'Geçerli bir masa numarası giriniz';
      } else {
        const table = getTableByNumber(tableNum);
        if (!table) {
          newErrors.tableNumber = 'Bu masa numarası mevcut değil';
        }
      }
    }

    if (formData.quantity < 1) {
      newErrors.quantity = 'Adet sayısı en az 1 olmalıdır';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm() || !item) {
      return;
    }

    setIsSubmitting(true);

    try {
      const table = getTableByNumber(parseInt(formData.tableNumber));
      if (!table) {
        setErrors({ tableNumber: 'Masa bulunamadı' });
        return;
      }

      addOrder({
        tableId: table.id,
        menuItemId: item.id,
        quantity: formData.quantity,
        status: 'pending',
        paymentStatus: 'unpaid',
        customerNote: formData.customerNote.trim() || undefined,
      });

      // Reset form
      setFormData({
        tableNumber: '',
        quantity: 1,
        customerNote: '',
      });
      
      onClose();
    } catch (error) {
      console.error('Sipariş oluşturulurken hata:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setFormData({
      tableNumber: '',
      quantity: 1,
      customerNote: '',
    });
    setErrors({});
    onClose();
  };

  if (!isOpen || !item) return null;

  const totalPrice = item.price * formData.quantity;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={handleClose}></div>

        <div className="relative inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
          <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-gray-900 flex items-center gap-2">
                <ShoppingCart size={20} />
                {t('order.title')}
              </h3>
              <button
                onClick={handleClose}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Item Preview */}
            <div className="mb-6 p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-4">
                <img
                  src={getImageFromStorage(item.image)}
                  alt={item.name}
                  className="w-16 h-16 object-cover rounded-lg"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = 'https://images.pexels.com/photos/262978/pexels-photo-262978.jpeg?auto=compress&cs=tinysrgb&w=500';
                  }}
                />
                <div className="flex-1">
                  <h4 className="font-semibold text-gray-900">{getLocalizedText(item.name)}</h4>
                  <p className="text-sm text-gray-600">{getLocalizedText(item.description)}</p>
                  <p className="text-lg font-bold text-green-600">{item.price} {t('currency')}</p>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Users size={16} className="inline mr-1" />
                    {t('order.tableNumber')} *
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={formData.tableNumber}
                    onChange={(e) => setFormData(prev => ({ ...prev, tableNumber: e.target.value }))}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      errors.tableNumber ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="Örn: 5"
                  />
                  {errors.tableNumber && <p className="text-red-500 text-xs mt-1">{errors.tableNumber}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {t('order.quantity')} *
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={formData.quantity}
                    onChange={(e) => setFormData(prev => ({ ...prev, quantity: parseInt(e.target.value) || 1 }))}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      errors.quantity ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  {errors.quantity && <p className="text-red-500 text-xs mt-1">{errors.quantity}</p>}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('order.note')}
                </label>
                <textarea
                  value={formData.customerNote}
                  onChange={(e) => setFormData(prev => ({ ...prev, customerNote: e.target.value }))}
                  rows={3}
                  max="1000"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                  placeholder="1-1000 arası masa no"
                />
              </div>

              <div className="bg-blue-50 p-4 rounded-lg">
                <div className="flex justify-between items-center text-lg font-semibold">
                  <span>{t('order.total')}</span>
                  <span className="text-blue-600">{totalPrice} {t('currency')}</span>
                </div>
              </div>
            </form>
          </div>

          <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
            <button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="w-full inline-flex justify-center rounded-lg border border-transparent shadow-sm px-4 py-2 bg-green-600 text-base font-medium text-white hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 sm:ml-3 sm:w-auto sm:text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? t('order.complete') + '...' : t('order.complete')}
            </button>
            <button
              onClick={handleClose}
              className="mt-3 w-full inline-flex justify-center rounded-lg border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm transition-colors"
            >
              {t('order.cancel')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderModal;