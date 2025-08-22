import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { Category } from '../../types/menu';
import { useMenu } from '../../context/MenuContext';
import { useLanguage } from '../../context/LanguageContext';

interface CategoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  category?: Category | null;
  mode: 'add' | 'edit';
}

const CategoryModal: React.FC<CategoryModalProps> = ({ isOpen, onClose, category, mode }) => {
  const { addCategory, updateCategory, getLocalizedText } = useMenu();
  const { supportedLanguages, currentLanguage } = useLanguage();
  
  const [formData, setFormData] = useState({
    name: {} as { [key: string]: string },
    description: {} as { [key: string]: string },
    color: 'bg-blue-500',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const colors = [
    'bg-blue-500',
    'bg-green-500',
    'bg-purple-500',
    'bg-red-500',
    'bg-yellow-500',
    'bg-indigo-500',
    'bg-pink-500',
    'bg-gray-500',
  ];

  useEffect(() => {
    if (mode === 'edit' && category) {
      setFormData({
        name: category.name,
        description: category.description,
        color: category.color,
      });
    } else {
      setFormData({
        name: supportedLanguages.reduce((acc, lang) => ({ ...acc, [lang.code]: '' }), {}),
        description: supportedLanguages.reduce((acc, lang) => ({ ...acc, [lang.code]: '' }), {}),
        color: 'bg-blue-500',
      });
    }
    setErrors({});
  }, [category, mode, isOpen]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name[currentLanguage.code]?.trim()) {
      newErrors.name = 'Kategori adı zorunludur';
    }

    if (!formData.description[currentLanguage.code]?.trim()) {
      newErrors.description = 'Açıklama zorunludur';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    if (mode === 'edit' && category) {
      updateCategory(category.id, formData);
    } else {
      addCategory(formData);
    }

    onClose();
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
                {mode === 'edit' ? 'Kategori Düzenle' : 'Yeni Kategori Ekle'}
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
                          Kategori Adı {language.code === currentLanguage.code ? '*' : ''}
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
                          placeholder={`${language.name} kategori adı...`}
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
                    </div>
                  </div>
                ))}
                {errors.name && <p className="text-red-500 text-xs">{errors.name}</p>}
                {errors.description && <p className="text-red-500 text-xs">{errors.description}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Renk Seçimi
                </label>
                <div className="grid grid-cols-4 gap-3">
                  {colors.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, color }))}
                      className={`w-12 h-12 rounded-lg ${color} transition-transform hover:scale-110 ${
                        formData.color === color ? 'ring-4 ring-offset-2 ring-gray-300' : ''
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                <div className={`w-4 h-4 rounded-full ${formData.color}`}></div>
                <span className="text-sm text-gray-600">
                  Önizleme: <strong>{formData.name[currentLanguage.code] || 'Kategori Adı'}</strong>
                </span>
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

export default CategoryModal;