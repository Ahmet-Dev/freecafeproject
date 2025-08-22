import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { MenuItem, Category, MenuData } from '../types/menu';
import { useLanguage } from './LanguageContext';
import menuData from '../data/menu.json';

interface MenuContextType {
  categories: Category[];
  menuItems: MenuItem[];
  loading: boolean;
  selectedCategory: string | null;
  searchTerm: string;
  setSelectedCategory: (categoryId: string | null) => void;
  setSearchTerm: (term: string) => void;
  addCategory: (category: Omit<Category, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateCategory: (id: string, category: Omit<Category, 'id' | 'createdAt' | 'updatedAt'>) => void;
  deleteCategory: (id: string) => void;
  addMenuItem: (item: Omit<MenuItem, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateMenuItem: (id: string, item: Omit<MenuItem, 'id' | 'createdAt' | 'updatedAt'>) => void;
  deleteMenuItem: (id: string) => void;
  getFilteredMenuItems: () => MenuItem[];
  getCategoryById: (id: string) => Category | undefined;
  getLocalizedText: (textObj: { [key: string]: string }, fallback?: string) => string;
}

const MenuContext = createContext<MenuContextType | undefined>(undefined);

export const useMenu = () => {
  const context = useContext(MenuContext);
  if (context === undefined) {
    throw new Error('useMenu must be used within a MenuProvider');
  }
  return context;
};

interface MenuProviderProps {
  children: ReactNode;
}

export const MenuProvider: React.FC<MenuProviderProps> = ({ children }) => {
  const { currentLanguage } = useLanguage();
  const [categories, setCategories] = useState<Category[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const data = menuData as MenuData;
    setCategories(data.categories);
    setMenuItems(data.menuItems);
    setLoading(false);
  }, []);

  const generateId = () => {
    return Date.now().toString() + Math.random().toString(36).substr(2, 9);
  };

  const addCategory = (categoryData: Omit<Category, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newCategory: Category = {
      ...categoryData,
      id: generateId(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setCategories(prev => [...prev, newCategory]);
  };

  const updateCategory = (id: string, categoryData: Omit<Category, 'id' | 'createdAt' | 'updatedAt'>) => {
    setCategories(prev => prev.map(category =>
      category.id === id
        ? { ...category, ...categoryData, updatedAt: new Date().toISOString() }
        : category
    ));
  };

  const deleteCategory = (id: string) => {
    setCategories(prev => prev.filter(category => category.id !== id));
    setMenuItems(prev => prev.filter(item => item.categoryId !== id));
  };

  const addMenuItem = (itemData: Omit<MenuItem, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newMenuItem: MenuItem = {
      ...itemData,
      id: generateId(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setMenuItems(prev => [...prev, newMenuItem]);
  };

  const updateMenuItem = (id: string, itemData: Omit<MenuItem, 'id' | 'createdAt' | 'updatedAt'>) => {
    setMenuItems(prev => prev.map(item =>
      item.id === id
        ? { ...item, ...itemData, updatedAt: new Date().toISOString() }
        : item
    ));
  };

  const deleteMenuItem = (id: string) => {
    setMenuItems(prev => prev.filter(item => item.id !== id));
  };

  const getFilteredMenuItems = () => {
    let filtered = menuItems;
    
    if (selectedCategory) {
      filtered = filtered.filter(item => item.categoryId === selectedCategory);
    }
    
    if (searchTerm) {
      filtered = filtered.filter(item =>
        getLocalizedText(item.name).toLowerCase().includes(searchTerm.toLowerCase()) ||
        getLocalizedText(item.description).toLowerCase().includes(searchTerm.toLowerCase()) ||
        getLocalizedText(item.ingredients, []).some((ingredient: string) => 
          ingredient.toLowerCase().includes(searchTerm.toLowerCase())
        )
      );
    }
    
    return filtered;
  };

  const getCategoryById = (id: string) => {
    return categories.find(category => category.id === id);
  };

  const getLocalizedText = (textObj: { [key: string]: string } | { [key: string]: string[] }, fallback: any = '') => {
    if (!textObj) return fallback;
    
    if (Array.isArray(textObj[currentLanguage.code])) {
      return textObj[currentLanguage.code] || textObj['tr'] || fallback;
    }
    
    return textObj[currentLanguage.code] || textObj['tr'] || fallback;
  };

  const value: MenuContextType = {
    categories,
    menuItems,
    loading,
    selectedCategory,
    searchTerm,
    setSelectedCategory,
    setSearchTerm,
    addCategory,
    updateCategory,
    deleteCategory,
    addMenuItem,
    updateMenuItem,
    deleteMenuItem,
    getFilteredMenuItems,
    getCategoryById,
    getLocalizedText,
  };

  return (
    <MenuContext.Provider value={value}>
      {children}
    </MenuContext.Provider>
  );
};