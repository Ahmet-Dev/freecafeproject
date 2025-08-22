import React, { useState } from 'react';
import { Menu, X, Plus, Search, Filter, ShoppingBag, Bell, Globe, Home, User, LogOut, Users } from 'lucide-react';
import { useMenu } from '../../context/MenuContext';
import { useOrder } from '../../context/OrderContext';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

interface SidebarProps {
  onAddCategory: () => void;
  onAddMenuItem: () => void;
  onOrdersView: () => void;
  onLanguageView: () => void;
  onMenuView: () => void;
  onUserSettingsView: () => void;
  onUserManagementView: () => void;
  currentView: 'menu' | 'orders' | 'languages' | 'userSettings' | 'userManagement';
}

const Sidebar: React.FC<SidebarProps> = ({ onAddCategory, onAddMenuItem, onOrdersView, onLanguageView, onMenuView, onUserSettingsView, onUserManagementView, currentView }) => {
  const [isOpen, setIsOpen] = useState(false);
  const { logout, user, canManageUsers } = useAuth();
  const navigate = useNavigate();
  const {
    categories,
    getLocalizedText,
    selectedCategory,
    setSelectedCategory,
    searchTerm,
    setSearchTerm,
  } = useMenu();
  const { notifications } = useOrder();

  const toggleSidebar = () => setIsOpen(!isOpen);

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };
  return (
    <>
      <button
        onClick={toggleSidebar}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-white rounded-lg shadow-lg"
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      <div className={`
        fixed lg:relative inset-y-0 left-0 z-40 w-80 bg-white shadow-lg transform transition-transform duration-300
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="p-6">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-800 mb-2">Menu Yönetimi</h1>
            <p className="text-sm text-gray-600">Hoş geldin, {user?.username}</p>
          </div>
          
          <div className="space-y-4 mb-6">
            <button
              onClick={onMenuView}
              className={`w-full flex items-center gap-2 px-4 py-3 rounded-lg transition-colors ${
                currentView === 'menu'
                  ? 'bg-blue-500 text-white'
                  : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
              }`}
            >
              <Home size={20} />
              Ana Sayfa
            </button>
            
            <button
              onClick={onOrdersView}
              className={`w-full flex items-center gap-2 px-4 py-3 rounded-lg transition-colors relative ${
                currentView === 'orders'
                  ? 'bg-orange-500 text-white'
                  : 'bg-orange-100 text-orange-700 hover:bg-orange-200'
              }`}
            >
              <ShoppingBag size={20} />
              Siparişler
              {notifications.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-6 h-6 flex items-center justify-center">
                  {notifications.length}
                </span>
              )}
            </button>
            
            <button
              onClick={onLanguageView}
              className={`w-full flex items-center gap-2 px-4 py-3 rounded-lg transition-colors ${
                currentView === 'languages'
                  ? 'bg-purple-500 text-white'
                  : 'bg-purple-100 text-purple-700 hover:bg-purple-200'
              }`}
            >
              <Globe size={20} />
              Dil Yönetimi
            </button>
            
            <button
              onClick={onUserSettingsView}
              className={`w-full flex items-center gap-2 px-4 py-3 rounded-lg transition-colors ${
                currentView === 'userSettings'
                  ? 'bg-indigo-500 text-white'
                  : 'bg-indigo-100 text-indigo-700 hover:bg-indigo-200'
              }`}
            >
              <User size={20} />
              Kullanıcı Ayarları
            </button>
            
            {canManageUsers() && (
              <button
                onClick={onUserManagementView}
                className={`w-full flex items-center gap-2 px-4 py-3 rounded-lg transition-colors ${
                  currentView === 'userManagement'
                    ? 'bg-purple-500 text-white'
                    : 'bg-purple-100 text-purple-700 hover:bg-purple-200'
                }`}
              >
                <Users size={20} />
                Kullanıcı Yönetimi
              </button>
            )}
            
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-2 px-4 py-3 rounded-lg transition-colors bg-red-100 text-red-700 hover:bg-red-200"
            >
              <LogOut size={20} />
              Çıkış Yap
            </button>
            
            <button
              onClick={onAddCategory}
              className={`w-full flex items-center gap-2 px-4 py-3 rounded-lg transition-colors ${
                currentView === 'menu' && !isOpen
                  ? 'bg-blue-500 text-white hover:bg-blue-600'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Plus size={20} />
              Kategori Ekle
            </button>
            
            <button
              onClick={onAddMenuItem}
              className={`w-full flex items-center gap-2 px-4 py-3 rounded-lg transition-colors ${
                currentView === 'menu' && !isOpen
                  ? 'bg-green-500 text-white hover:bg-green-600'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Plus size={20} />
              Yemek Ekle
            </button>
          </div>

          {currentView === 'menu' && (
            <div className="mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Yemek ara..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
          )}

          {currentView === 'menu' && (
            <div>
            <div className="flex items-center gap-2 mb-4">
              <Filter size={20} className="text-gray-600" />
              <h3 className="font-semibold text-gray-700">Kategoriler</h3>
            </div>
            
            <div className="space-y-2">
              <button
                onClick={() => setSelectedCategory(null)}
                className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${
                  selectedCategory === null
                    ? 'bg-gray-100 text-gray-900 border-l-4 border-gray-500'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                Tüm Kategoriler
              </button>
              
              {categories.map((category) => (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${
                    selectedCategory === category.id
                      ? 'bg-gray-100 text-gray-900 border-l-4 border-blue-500'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full ${category.color}`}></div>
                    <span className="font-medium">{getLocalizedText(category.name)}</span>
                  </div>
                  <p className="text-sm text-gray-500 mt-1 pl-6">{getLocalizedText(category.description)}</p>
                </button>
              ))}
            </div>
          </div>
          )}
        </div>
      </div>

      {isOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-30"
          onClick={toggleSidebar}
        ></div>
      )}
    </>
  );
};

export default Sidebar;