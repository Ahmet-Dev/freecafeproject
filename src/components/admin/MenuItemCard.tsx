import React from 'react';
import { Edit3, Trash2, Clock, DollarSign } from 'lucide-react';
import { MenuItem } from '../../types/menu';
import { useMenu } from '../../context/MenuContext';

interface MenuItemCardProps {
  item: MenuItem;
  onEdit: (item: MenuItem) => void;
  onDelete: (item: MenuItem) => void;
}

const MenuItemCard: React.FC<MenuItemCardProps> = ({ item, onEdit, onDelete }) => {
  const { getCategoryById, getLocalizedText } = useMenu();
  const category = getCategoryById(item.categoryId);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow duration-200">
      <div className="relative">
        <img
          src={item.image}
          alt={item.name}
          className="w-full h-48 object-cover"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.src = 'https://images.pexels.com/photos/262978/pexels-photo-262978.jpeg?auto=compress&cs=tinysrgb&w=500';
          }}
        />
        {category && (
          <div className="absolute top-3 left-3">
            <span className={`px-3 py-1 rounded-full text-white text-sm font-medium ${category.color}`}>
              {getLocalizedText(category.name)}
            </span>
          </div>
        )}
        <div className="absolute top-3 right-3 flex gap-2">
          <button
            onClick={() => onEdit(item)}
            className="p-2 bg-white bg-opacity-90 rounded-lg hover:bg-opacity-100 transition-all"
          >
            <Edit3 size={16} className="text-blue-600" />
          </button>
          <button
            onClick={() => onDelete(item)}
            className="p-2 bg-white bg-opacity-90 rounded-lg hover:bg-opacity-100 transition-all"
          >
            <Trash2 size={16} className="text-red-600" />
          </button>
        </div>
      </div>

      <div className="p-4">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-lg font-semibold text-gray-800">{getLocalizedText(item.name)}</h3>
          <div className="flex items-center gap-1 text-green-600 font-semibold">
            <DollarSign size={16} />
            <span>{item.price} ₺</span>
          </div>
        </div>

        <p className="text-gray-600 text-sm mb-3 line-clamp-2">{getLocalizedText(item.description)}</p>

        <div className="mb-3">
          <h4 className="text-sm font-medium text-gray-700 mb-2">İçindekiler:</h4>
          <div className="flex flex-wrap gap-1">
            {getLocalizedText(item.ingredients, []).slice(0, 3).map((ingredient: string, index: number) => (
              <span
                key={index}
                className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full"
              >
                {ingredient}
              </span>
            ))}
            {getLocalizedText(item.ingredients, []).length > 3 && (
              <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                +{getLocalizedText(item.ingredients, []).length - 3}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1 text-xs text-gray-500">
          <Clock size={12} />
          <span>
            Güncelleme: {new Date(item.updatedAt).toLocaleDateString('tr-TR')}
          </span>
        </div>
      </div>
    </div>
  );
};

export default MenuItemCard;