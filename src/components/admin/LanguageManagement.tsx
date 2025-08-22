import React, { useState } from 'react';
import { Globe, Plus, Edit3, Trash2, Save, X, Languages } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { Language } from '../../types/language';

const LanguageManagement: React.FC = () => {
  const {
    supportedLanguages,
    addLanguage,
    removeLanguage,
    updateLanguage,
    getTranslations,
    updateTranslation,
    addTranslationKey,
    removeTranslationKey,
  } = useLanguage();

  const [activeTab, setActiveTab] = useState<'languages' | 'translations'>('languages');
  const [isAddingLanguage, setIsAddingLanguage] = useState(false);
  const [isAddingTranslation, setIsAddingTranslation] = useState(false);
  const [editingLanguage, setEditingLanguage] = useState<string | null>(null);
  const [editingTranslation, setEditingTranslation] = useState<string | null>(null);

  const [newLanguage, setNewLanguage] = useState<Language>({
    code: '',
    name: '',
    flag: '',
  });

  const [newTranslationKey, setNewTranslationKey] = useState('');
  const [newTranslationValue, setNewTranslationValue] = useState('');

  const translations = getTranslations();

  const handleAddLanguage = () => {
    if (newLanguage.code && newLanguage.name && newLanguage.flag) {
      addLanguage(newLanguage);
      setNewLanguage({ code: '', name: '', flag: '' });
      setIsAddingLanguage(false);
    }
  };

  const handleUpdateLanguage = (oldCode: string, updatedLanguage: Language) => {
    updateLanguage(oldCode, updatedLanguage);
    setEditingLanguage(null);
  };

  const handleAddTranslationKey = () => {
    if (newTranslationKey && newTranslationValue) {
      addTranslationKey(newTranslationKey, newTranslationValue);
      setNewTranslationKey('');
      setNewTranslationValue('');
      setIsAddingTranslation(false);
    }
  };

  const LanguageEditor: React.FC<{ language: Language; isEditing: boolean }> = ({ language, isEditing }) => {
    const [editData, setEditData] = useState(language);

    if (!isEditing) {
      return (
        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center gap-3">
            <span className="text-2xl">{language.flag}</span>
            <div>
              <h4 className="font-semibold text-gray-900">{language.name}</h4>
              <p className="text-sm text-gray-500">Kod: {language.code}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setEditingLanguage(language.code)}
              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
            >
              <Edit3 size={16} />
            </button>
            {supportedLanguages.length > 1 && (
              <button
                onClick={() => removeLanguage(language.code)}
                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              >
                <Trash2 size={16} />
              </button>
            )}
          </div>
        </div>
      );
    }

    return (
      <div className="p-4 bg-blue-50 rounded-lg border-2 border-blue-200">
        <div className="grid grid-cols-3 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Dil Kodu</label>
            <input
              type="text"
              value={editData.code}
              onChange={(e) => setEditData(prev => ({ ...prev, code: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="tr, en, de..."
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Dil Adı</label>
            <input
              type="text"
              value={editData.name}
              onChange={(e) => setEditData(prev => ({ ...prev, name: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Türkçe, English..."
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Bayrak</label>
            <input
              type="text"
              value={editData.flag}
              onChange={(e) => setEditData(prev => ({ ...prev, flag: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="🇹🇷, 🇺🇸..."
            />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleUpdateLanguage(language.code, editData)}
            className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
          >
            <Save size={16} />
            Kaydet
          </button>
          <button
            onClick={() => setEditingLanguage(null)}
            className="flex items-center gap-2 px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
          >
            <X size={16} />
            İptal
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <Globe size={28} />
          Dil Yönetimi
        </h2>
      </div>

      {/* Tabs */}
      <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
        <button
          onClick={() => setActiveTab('languages')}
          className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-md font-medium transition-colors ${
            activeTab === 'languages'
              ? 'bg-white text-blue-600 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <Globe size={16} />
          Diller
        </button>
        <button
          onClick={() => setActiveTab('translations')}
          className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-md font-medium transition-colors ${
            activeTab === 'translations'
              ? 'bg-white text-blue-600 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <Languages size={16} />
          Çeviriler
        </button>
      </div>

      {activeTab === 'languages' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">Desteklenen Diller</h3>
            <button
              onClick={() => setIsAddingLanguage(true)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              <Plus size={16} />
              Dil Ekle
            </button>
          </div>

          {/* Add Language Form */}
          {isAddingLanguage && (
            <div className="p-4 bg-green-50 rounded-lg border-2 border-green-200">
              <h4 className="font-semibold text-gray-900 mb-4">Yeni Dil Ekle</h4>
              <div className="grid grid-cols-3 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Dil Kodu</label>
                  <input
                    type="text"
                    value={newLanguage.code}
                    onChange={(e) => setNewLanguage(prev => ({ ...prev, code: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="tr, en, de..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Dil Adı</label>
                  <input
                    type="text"
                    value={newLanguage.name}
                    onChange={(e) => setNewLanguage(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="Türkçe, English..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Bayrak</label>
                  <input
                    type="text"
                    value={newLanguage.flag}
                    onChange={(e) => setNewLanguage(prev => ({ ...prev, flag: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="🇹🇷, 🇺🇸..."
                  />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleAddLanguage}
                  className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
                >
                  <Save size={16} />
                  Ekle
                </button>
                <button
                  onClick={() => setIsAddingLanguage(false)}
                  className="flex items-center gap-2 px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
                >
                  <X size={16} />
                  İptal
                </button>
              </div>
            </div>
          )}

          {/* Languages List */}
          <div className="space-y-3">
            {supportedLanguages.map((language) => (
              <LanguageEditor
                key={language.code}
                language={language}
                isEditing={editingLanguage === language.code}
              />
            ))}
          </div>
        </div>
      )}

      {activeTab === 'translations' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">Çeviri Anahtarları</h3>
            <button
              onClick={() => setIsAddingTranslation(true)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              <Plus size={16} />
              Çeviri Ekle
            </button>
          </div>

          {/* Add Translation Form */}
          {isAddingTranslation && (
            <div className="p-4 bg-green-50 rounded-lg border-2 border-green-200">
              <h4 className="font-semibold text-gray-900 mb-4">Yeni Çeviri Anahtarı Ekle</h4>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Anahtar</label>
                  <input
                    type="text"
                    value={newTranslationKey}
                    onChange={(e) => setNewTranslationKey(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="menu.newItem"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Varsayılan Değer (Türkçe)</label>
                  <input
                    type="text"
                    value={newTranslationValue}
                    onChange={(e) => setNewTranslationValue(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="Yeni Öğe"
                  />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleAddTranslationKey}
                  className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
                >
                  <Save size={16} />
                  Ekle
                </button>
                <button
                  onClick={() => setIsAddingTranslation(false)}
                  className="flex items-center gap-2 px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
                >
                  <X size={16} />
                  İptal
                </button>
              </div>
            </div>
          )}

          {/* Translations List */}
          <div className="space-y-4">
            {translations.map((translation) => (
              <div key={translation.key} className="bg-white border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-semibold text-gray-900">{translation.key}</h4>
                  <button
                    onClick={() => removeTranslationKey(translation.key)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
                <div className="grid gap-3">
                  {supportedLanguages.map((language) => (
                    <div key={language.code} className="flex items-center gap-3">
                      <div className="flex items-center gap-2 w-24">
                        <span className="text-lg">{language.flag}</span>
                        <span className="text-sm font-medium text-gray-600">{language.code}</span>
                      </div>
                      <input
                        type="text"
                        value={translation.translations[language.code] || ''}
                        onChange={(e) => updateTranslation(translation.key, language.code, e.target.value)}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder={`${language.name} çevirisi...`}
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default LanguageManagement;