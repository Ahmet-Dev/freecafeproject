export interface MenuItem {
  id: string;
  name: { [languageCode: string]: string };
  description: { [languageCode: string]: string };
  ingredients: { [languageCode: string]: string[] };
  price: number;
  image: string;
  categoryId: string;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: { [languageCode: string]: string };
  description: { [languageCode: string]: string };
  color: string;
  createdAt: string;
  updatedAt: string;
}

export interface MenuData {
  categories: Category[];
  menuItems: MenuItem[];
}