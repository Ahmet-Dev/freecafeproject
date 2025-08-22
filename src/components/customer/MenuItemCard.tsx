import React from 'react';
import { Clock, Star } from 'lucide-react';
import { MenuItem } from '../../types/menu';
import { useMenu } from '../../context/MenuContext';
import { useLanguage } from '../../context/LanguageContext';
import { getImageFromStorage } from '../../utils/fileUtils';

interface MenuItemCardProps {
  item: MenuItem;
  onOrder: (item: MenuItem) => void;
}

const MenuItemCard: React.FC<MenuItemCardProps> = ({ item, onOrder }) => {
  const { getCategoryById, getLocalizedText } = useMenu();
  const { t } = useLanguage();
  const category = getCategoryById(item.categoryId);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg transition-all duration-300 group">
      <div className="relative overflow-hidden">
        <img
          src={getImageFromStorage(item.image)}
          alt={item.name}
          className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.src = 'https://images.pexels.com/photos/262978/pexels-photo-262978.jpeg?auto=compress&cs=tinysrgb&w=500';
          }}
        />
        {category && (
          <div className="absolute top-3 left-3">
            <span className={`px-3 py-1 rounded-full text-white text-sm font-medium ${category.color} shadow-lg`}>
              {getLocalizedText(category.name)}
            </span>
          </div>
        )}
        <div className="absolute top-3 right-3">
          <div className="flex items-center gap-1 bg-white bg-opacity-90 px-2 py-1 rounded-full">
            <Star className="w-4 h-4 text-yellow-400 fill-current" />
            <span className="text-sm font-medium text-gray-700">4.8</span>
          </div>
        </div>
      </div>

      <div className="p-6">
        <div className="flex justify-between items-start mb-3">
          <h3 className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
            {getLocalizedText(item.name)}
          </h3>
          <div className="text-right">
            <div className="text-2xl font-bold text-green-600">
              {item.price} {t('currency')}
            </div>
          </div>
        </div>

        <p className="text-gray-600 text-sm mb-4 leading-relaxed">
          {getLocalizedText(item.description)}
        </p>

        <div className="mb-4">
          <h4 className="text-sm font-semibold text-gray-700 mb-2">{t('menu.ingredients')}</h4>
          <div className="flex flex-wrap gap-2">
            {getLocalizedText(item.ingredients, []).map((ingredient: string, index: number) => (
              <span
                key={index}
                className="px-3 py-1 bg-gray-50 text-gray-600 text-xs rounded-full border"
              >
                {ingredient}
              </span>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Clock size={16} />
            <span>{t('menu.prepTime')}</span>
          </div>
          
          <button 
            onClick={() => onOrder(item)}
            className="px-6 py-2 bg-blue-500 text-white rounded-full hover:bg-blue-600 transition-colors font-medium"
          >
            {t('menu.order')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default MenuItemCard;