import React, { useState, useEffect } from 'react';
import { useMenu } from '../../context/MenuContext';
import { useOrder } from '../../context/OrderContext';
import Sidebar from './Sidebar';
import MenuItemCard from './MenuItemCard';
import MenuItemModal from './MenuItemModal';
import CategoryModal from './CategoryModal';
import ConfirmDeleteModal from './ConfirmDeleteModal';
import OrderManagement from './OrderManagement';
import LogoManager from './LogoManager';
import LanguageManagement from './LanguageManagement';
import UserSettings from './UserSettings';
import UserManagement from './UserManagement';
import { exportToExcel } from '../../utils/excelExport';
import { MenuItem } from '../../types/menu';
import { useAuth } from '../../context/AuthContext';

const AdminView: React.FC = () => {
  const { getFilteredMenuItems, loading, deleteMenuItem } = useMenu();
  const { getOrdersWithDetails } = useOrder();
  const { user, hasPermission } = useAuth();
  
  const [currentView, setCurrentView] = useState<'menu' | 'orders' | 'languages' | 'userSettings' | 'userManagement'>('menu');
  const [isMenuItemModalOpen, setIsMenuItemModalOpen] = useState(false);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [modalMode, setModalMode] = useState<'add' | 'edit'>('add');
  const [logo, setLogo] = useState<string>('');

  useEffect(() => {
    const savedLogo = localStorage.getItem('restaurantLogo');
    if (savedLogo) {
      setLogo(savedLogo);
    }
  }, []);

  const handleLogoChange = (logoUrl: string) => {
    setLogo(logoUrl);
    if (logoUrl) {
      localStorage.setItem('restaurantLogo', logoUrl);
    } else {
      localStorage.removeItem('restaurantLogo');
    }
  };

  const handleExportExcel = () => {
    const paidOrders = getOrdersWithDetails().filter(order => order.paymentStatus === 'paid');
    exportToExcel(paidOrders, 'odenen_siparisler');
  };
  const filteredItems = getFilteredMenuItems();

  const handleAddMenuItem = () => {
    setSelectedItem(null);
    setModalMode('add');
    setIsMenuItemModalOpen(true);
  };

  const handleEditMenuItem = (item: MenuItem) => {
    setSelectedItem(item);
    setModalMode('edit');
    setIsMenuItemModalOpen(true);
  };

  const handleDeleteMenuItem = (item: MenuItem) => {
    setSelectedItem(item);
    setIsDeleteModalOpen(true);
  };

  const handleAddCategory = () => {
    setIsCategoryModalOpen(true);
  };

  const handleOrdersView = () => {
    setCurrentView('orders');
  };

  const handleLanguageView = () => {
    setCurrentView('languages');
  };

  const handleMenuView = () => {
    setCurrentView('menu');
  };

  const handleUserSettingsView = () => {
    setCurrentView('userSettings');
  };

  const handleUserManagementView = () => {
    setCurrentView('userManagement');
  };

  const confirmDelete = () => {
    if (selectedItem) {
      deleteMenuItem(selectedItem.id);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Menü yükleniyor...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Admin Header */}
      <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-gray-900">
                🛠️ Admin Paneli
              </h1>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600">Hoş geldin, <strong>{user?.username}</strong></span>
              <a
                href="/"
                className="flex items-center gap-2 px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors"
              >
                <span className="hidden sm:inline">Müşteri Görünümü</span>
              </a>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        <Sidebar 
          onAddCategory={handleAddCategory}
          onAddMenuItem={handleAddMenuItem}
          onOrdersView={handleOrdersView}
          onLanguageView={handleLanguageView}
          onMenuView={handleMenuView}
          onUserSettingsView={handleUserSettingsView}
          onUserManagementView={handleUserManagementView}
          currentView={currentView}
        />
        
        <main className="flex-1 lg:ml-0 p-4 lg:p-8">
          <div className="max-w-7xl mx-auto">
            {currentView === 'menu' && (
              <>
                {!hasPermission('manage_menu') && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
                    <p className="text-yellow-800">Bu sayfayı görüntüleme yetkiniz var ancak düzenleme yetkiniz bulunmamaktadır.</p>
                  </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8 pt-16 lg:pt-0">
                  <LogoManager
                    currentLogo={logo}
                    onLogoChange={handleLogoChange}
                  />
                  
                  <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                      Excel Rapor İşlemleri
                    </h3>
                    <div className="space-y-3">
                      <button
                        onClick={handleExportExcel}
                        className="w-full bg-green-500 text-white px-4 py-3 rounded-lg hover:bg-green-600 transition-colors font-medium"
                      >
                        Tüm Ödenen Siparişler
                      </button>
                      <button
                        onClick={() => {
                          const oneMonthAgo = new Date();
                          oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
                          const recentOrders = getOrdersWithDetails().filter(order => 
                            order.paymentStatus === 'paid' && 
                            new Date(order.createdAt) >= oneMonthAgo
                          );
                          exportToExcel(recentOrders, 'son_1_ay_siparisler');
                        }}
                        className="w-full bg-blue-500 text-white px-4 py-3 rounded-lg hover:bg-blue-600 transition-colors font-medium"
                      >
                        Son 1 Aylık Siparişler
                      </button>
                    </div>
                    <p className="text-sm text-gray-500 mt-3">
                      Siparişler tarih ve saat bilgisi ile birlikte CSV formatında indirilecek
                    </p>
                  </div>
                </div>

                <div className="mb-8 pt-16 lg:pt-0">
              <h2 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-2">
                Menu Öğeleri
              </h2>
              <p className="text-gray-600">
                {filteredItems.length} öğe bulundu
              </p>
            </div>

                {filteredItems.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-gray-400 text-6xl mb-4">🍽️</div>
                <h3 className="text-xl font-semibold text-gray-700 mb-2">
                  Henüz yemek eklenmemiş
                </h3>
                <p className="text-gray-500 mb-6">
                  İlk yemeğinizi ekleyerek başlayın
                </p>
                <button
                  onClick={handleAddMenuItem}
                  className="px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
                >
                  Yemek Ekle
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredItems.map((item) => (
                  <MenuItemCard
                    key={item.id}
                    item={item}
                    onEdit={handleEditMenuItem}
                    onDelete={handleDeleteMenuItem}
                  />
                ))}
              </div>
            )}
              </>
            )}
            
            {currentView === 'orders' && (
              <div className="pt-16 lg:pt-0">
                <OrderManagement />
              </div>
            )}
            
            {currentView === 'languages' && (
              <div className="pt-16 lg:pt-0">
                <LanguageManagement />
              </div>
            )}
            
            {currentView === 'userSettings' && (
              <div className="pt-16 lg:pt-0">
                <UserSettings />
              </div>
            )}
            
            {currentView === 'userManagement' && (
              <div className="pt-16 lg:pt-0">
                <UserManagement />
              </div>
            )}
          </div>
        </main>
      </div>

      <MenuItemModal
        isOpen={isMenuItemModalOpen}
        onClose={() => setIsMenuItemModalOpen(false)}
        item={selectedItem}
        mode={modalMode}
      />

      <CategoryModal
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
        mode="add"
      />

      <ConfirmDeleteModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={confirmDelete}
        item={selectedItem}
      />
    </div>
  );
};

export default AdminView;