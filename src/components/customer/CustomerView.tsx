import React, { useState, useEffect } from 'react';
import { useMenu } from '../../context/MenuContext';
import Header from './Header';
import CategoryFilter from './CategoryFilter';
import MenuItemCard from './MenuItemCard';
import OrderModal from './OrderModal';
import { MenuItem } from '../../types/menu';
import { useLanguage } from '../../context/LanguageContext';

const CustomerView: React.FC = () => {
  const { getFilteredMenuItems, loading, setSearchTerm, setSelectedCategory, selectedCategory, searchTerm } = useMenu();
  const { t } = useLanguage();
  const [localSearchTerm, setLocalSearchTerm] = useState(searchTerm);
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);

  // Get logo from localStorage
  const [logo, setLogo] = useState<string>('');
  
  useEffect(() => {
    const savedLogo = localStorage.getItem('restaurantLogo');
    if (savedLogo) {
      setLogo(savedLogo);
    }
  }, []);

  const filteredItems = getFilteredMenuItems();

  const handleSearchChange = (term: string) => {
    setLocalSearchTerm(term);
    setSearchTerm(term);
  };

  const handleCategorySelect = (categoryId: string | null) => {
    setSelectedCategory(categoryId);
  };

  const handleOrder = (item: MenuItem) => {
    setSelectedItem(item);
    setIsOrderModalOpen(true);
  };
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600 text-lg">{t('loading.menu')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header
        searchTerm={localSearchTerm}
        onSearchChange={handleSearchChange}
        logo={logo}
      />
      
      <CategoryFilter
        selectedCategory={selectedCategory}
        onCategorySelect={handleCategorySelect}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {filteredItems.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-gray-400 text-8xl mb-6">🍽️</div>
            <h3 className="text-2xl font-bold text-gray-700 mb-4">
              {localSearchTerm ? t('empty.noFood') : t('empty.noCategory')}
            </h3>
            <p className="text-gray-500 text-lg">
              {localSearchTerm 
                ? t('empty.tryDifferent') 
                : t('empty.checkOther')
              }
            </p>
          </div>
        ) : (
          <>
            <div className="mb-8">
              <h2 className="text-3xl font-bold text-gray-900 mb-2">
                Lezzetli Yemeklerimiz
              </h2>
              <p className="text-gray-600 text-lg">
                {filteredItems.length} lezzetli seçenek sizi bekliyor
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {filteredItems.map((item) => (
                <MenuItemCard key={item.id} item={item} onOrder={handleOrder} />
              ))}
            </div>
          </>
        )}
      </main>

      <footer className="bg-white border-t border-gray-200 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              🍽️ {t('header.title')}
            </h3>
            <p className="text-gray-600">
              {t('footer.description')}
            </p>
          </div>
        </div>
      </footer>

      <OrderModal
        isOpen={isOrderModalOpen}
        onClose={() => setIsOrderModalOpen(false)}
        item={selectedItem}
      />
    </div>
  );
};

export default CustomerView;