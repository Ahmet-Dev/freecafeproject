import React from 'react';
import { useMenu } from '../../context/MenuContext';
import { useLanguage } from '../../context/LanguageContext';

interface CategoryFilterProps {
  selectedCategory: string | null;
  onCategorySelect: (categoryId: string | null) => void;
}

const CategoryFilter: React.FC<CategoryFilterProps> = ({ 
  selectedCategory, 
  onCategorySelect 
}) => {
  const { categories, getLocalizedText } = useMenu();
  const { t } = useLanguage();

  return (
    <div className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2 py-4 overflow-x-auto">
          <button
            onClick={() => onCategorySelect(null)}
            className={`flex-shrink-0 px-6 py-2 rounded-full font-medium transition-colors ${
              selectedCategory === null
                ? 'bg-blue-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {t('category.all')}
          </button>
          
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => onCategorySelect(category.id)}
              className={`flex-shrink-0 flex items-center gap-2 px-6 py-2 rounded-full font-medium transition-colors ${
                selectedCategory === category.id
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <div className={`w-3 h-3 rounded-full ${category.color}`}></div>
              {getLocalizedText(category.name)}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CategoryFilter;