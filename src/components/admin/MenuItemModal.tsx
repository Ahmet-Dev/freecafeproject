import React, { useState, useEffect } from 'react';
import { X, Upload, Plus, Trash2 } from 'lucide-react';
import { MenuItem } from '../../types/menu';
import { useMenu } from '../../context/MenuContext';
import { useLanguage } from '../../context/LanguageContext';
import ImageUpload from './ImageUpload';

interface MenuItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  item?: MenuItem | null;
  mode: 'add' | 'edit';
}

const MenuItemModal: React.FC<MenuItemModalProps> = ({ isOpen, onClose, item, mode }) => {
  const { categories, addMenuItem, updateMenuItem, getLocalizedText } = useMenu();
  const { supportedLanguages, currentLanguage } = useLanguage();
  
  const [formData, setFormData] = useState({
    name: {} as { [key: string]: string },
    description: {} as { [key: string]: string },
    ingredients: {} as { [key: string]: string[] },
    price: 0,
    image: '',
    categoryId: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (mode === 'edit' && item) {
      setFormData({
        name: item.name,
        description: item.description,
        ingredients: item.ingredients,
        price: item.price,
        image: item.image,
        categoryId: item.categoryId,
      });
    } else {
      setFormData({
        name: supportedLanguages.reduce((acc, lang) => ({ ...acc, [lang.code]: '' }), {}),
        description: supportedLanguages.reduce((acc, lang) => ({ ...acc, [lang.code]: '' }), {}),
        ingredients: supportedLanguages.reduce((acc, lang) => ({ ...acc, [lang.code]: [''] }), {}),
        price: 0,
        image: '',
        categoryId: categories[0]?.id || '',
      });
    }
    setErrors({});
  }, [item, mode, categories, isOpen]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name[currentLanguage.code]?.trim()) {
      newErrors.name = 'Yemek adı zorunludur';
    }

    if (!formData.description[currentLanguage.code]?.trim()) {
      newErrors.description = 'Açıklama zorunludur';
    }

    if (formData.price <= 0) {
      newErrors.price = 'Fiyat 0\'dan büyük olmalıdır';
    }

    if (!formData.image.trim()) {
      newErrors.image = 'Resim URL\'si zorunludur';
    }

    if (!formData.categoryId) {
      newErrors.categoryId = 'Kategori seçimi zorunludur';
    }

    const validIngredients = formData.ingredients[currentLanguage.code]?.filter(ing => ing.trim()) || [];
    if (validIngredients.length === 0) {
      newErrors.ingredients = 'En az bir içerik eklenmelidir';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    // Clean up ingredients for all languages
    const cleanedIngredients = Object.keys(formData.ingredients).reduce((acc, lang) => {
      acc[lang] = formData.ingredients[lang].filter(ing => ing.trim());
      return acc;
    }, {} as { [key: string]: string[] });

    const submitData = {
      ...formData,
      ingredients: cleanedIngredients,
    };

    if (mode === 'edit' && item) {
      updateMenuItem(item.id, submitData);
    } else {
      addMenuItem(submitData);
    }

    onClose();
  };

  const addIngredient = (languageCode: string) => {
    setFormData(prev => ({
      ...prev,
      ingredients: {
        ...prev.ingredients,
        [languageCode]: [...(prev.ingredients[languageCode] || []), '']
      }
    }));
  };

  const removeIngredient = (languageCode: string, index: number) => {
    setFormData(prev => ({
      ...prev,
      ingredients: {
        ...prev.ingredients,
        [languageCode]: prev.ingredients[languageCode].filter((_, i) => i !== index)
      }
    }));
  };

  const updateIngredient = (languageCode: string, index: number, value: string) => {
    setFormData(prev => ({
      ...prev,
      ingredients: {
        ...prev.ingredients,
        [languageCode]: prev.ingredients[languageCode].map((ing, i) => i === index ? value : ing)
      }
    }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={onClose}></div>

        <div className="relative inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
          <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-gray-900">
                {mode === 'edit' ? 'Yemek Düzenle' : 'Yeni Yemek Ekle'}
              </h3>
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Multilingual Name and Description */}
              <div className="space-y-4">
                <h4 className="font-semibold text-gray-900">Çok Dilli İçerik</h4>
                {supportedLanguages.map((language) => (
                  <div key={language.code} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-lg">{language.flag}</span>
                      <span className="font-medium text-gray-700">{language.name}</span>
                    </div>
                    
                    <div className="space-y-3">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Yemek Adı {language.code === currentLanguage.code ? '*' : ''}
                        </label>
                        <input
                          type="text"
                          value={formData.name[language.code] || ''}
                          onChange={(e) => setFormData(prev => ({ 
                            ...prev, 
                            name: { ...prev.name, [language.code]: e.target.value }
                          }))}
                          className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                            errors.name && language.code === currentLanguage.code ? 'border-red-500' : 'border-gray-300'
                          }`}
                          placeholder={`${language.name} yemek adı...`}
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Açıklama {language.code === currentLanguage.code ? '*' : ''}
                        </label>
                        <textarea
                          value={formData.description[language.code] || ''}
                          onChange={(e) => setFormData(prev => ({ 
                            ...prev, 
                            description: { ...prev.description, [language.code]: e.target.value }
                          }))}
                          rows={2}
                          className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none ${
                            errors.description && language.code === currentLanguage.code ? 'border-red-500' : 'border-gray-300'
                          }`}
                          placeholder={`${language.name} açıklama...`}
                        />
                      </div>
                      
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <label className="block text-sm font-medium text-gray-700">
                            İçindekiler {language.code === currentLanguage.code ? '*' : ''}
                          </label>
                          <button
                            type="button"
                            onClick={() => addIngredient(language.code)}
                            className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700"
                          >
                            <Plus size={14} />
                            Ekle
                          </button>
                        </div>
                        <div className="space-y-2 max-h-24 overflow-y-auto">
                          {(formData.ingredients[language.code] || ['']).map((ingredient, index) => (
                            <div key={index} className="flex items-center gap-2">
                              <input
                                type="text"
                                value={ingredient}
                                onChange={(e) => updateIngredient(language.code, index, e.target.value)}
                                className="flex-1 px-2 py-1 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-blue-500 focus:border-transparent"
                                placeholder={`${language.name} içerik ${index + 1}`}
                              />
                              {(formData.ingredients[language.code] || []).length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => removeIngredient(language.code, index)}
                                  className="p-1 text-red-600 hover:bg-red-50 rounded"
                                >
                                  <Trash2 size={14} />
                                </button>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                {errors.name && <p className="text-red-500 text-xs">{errors.name}</p>}
                {errors.description && <p className="text-red-500 text-xs">{errors.description}</p>}
                {errors.ingredients && <p className="text-red-500 text-xs">{errors.ingredients}</p>}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Fiyat (₺) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => setFormData(prev => ({ ...prev, price: parseFloat(e.target.value) || 0 }))}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      errors.price ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  {errors.price && <p className="text-red-500 text-xs mt-1">{errors.price}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Kategori *
                  </label>
                  <select
                    value={formData.categoryId}
                    onChange={(e) => setFormData(prev => ({ ...prev, categoryId: e.target.value }))}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      errors.categoryId ? 'border-red-500' : 'border-gray-300'
                    }`}
                  >
                    <option value="">Kategori seçin</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {getLocalizedText(category.name)}
                      </option>
                    ))}
                  </select>
                  {errors.categoryId && <p className="text-red-500 text-xs mt-1">{errors.categoryId}</p>}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Yemek Resmi *
                </label>
                <ImageUpload
                  currentImage={formData.image}
                  onImageChange={(imageUrl) => setFormData(prev => ({ ...prev, image: imageUrl }))}
                  maxWidth={500}
                  maxHeight={500}
                />
                {errors.image && <p className="text-red-500 text-xs mt-1">{errors.image}</p>}
              </div>

            </form>
          </div>

          <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
            <button
              onClick={handleSubmit}
              className="w-full inline-flex justify-center rounded-lg border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:ml-3 sm:w-auto sm:text-sm transition-colors"
            >
              {mode === 'edit' ? 'Güncelle' : 'Ekle'}
            </button>
            <button
              onClick={onClose}
              className="mt-3 w-full inline-flex justify-center rounded-lg border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm transition-colors"
            >
              İptal
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MenuItemModal;