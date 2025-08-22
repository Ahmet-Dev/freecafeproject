export interface Language {
  code: string;
  name: string;
  flag: string;
}

export interface Translations {
  [key: string]: {
    [languageCode: string]: string;
  };
}

export interface TranslationEntry {
  key: string;
  translations: { [languageCode: string]: string };
}

export const SUPPORTED_LANGUAGES: Language[] = [
  { code: 'tr', name: 'Türkçe', flag: '🇹🇷' },
  { code: 'en', name: 'English', flag: '🇺🇸' },
  { code: 'de', name: 'Deutsch', flag: '🇩🇪' },
  { code: 'fr', name: 'Français', flag: '🇫🇷' },
  { code: 'ar', name: 'العربية', flag: '🇸🇦' },
  { code: 'ru', name: 'Русский', flag: '🇷🇺' },
];

export const TRANSLATIONS: Translations = {
  // Header
  'header.title': {
    tr: 'Lezzet Menüsü',
    en: 'Delicious Menu',
    de: 'Leckeres Menü',
    fr: 'Menu Délicieux',
    ar: 'قائمة لذيذة',
    ru: 'Вкусное Меню'
  },
  'header.search': {
    tr: 'Yemek ara...',
    en: 'Search food...',
    de: 'Essen suchen...',
    fr: 'Rechercher nourriture...',
    ar: 'البحث عن الطعام...',
    ru: 'Поиск еды...'
  },
  'header.admin': {
    tr: 'Admin Paneli',
    en: 'Admin Panel',
    de: 'Admin Panel',
    fr: 'Panneau Admin',
    ar: 'لوحة الإدارة',
    ru: 'Админ Панель'
  },
  'header.customer': {
    tr: 'Müşteri Görünümü',
    en: 'Customer View',
    de: 'Kundenansicht',
    fr: 'Vue Client',
    ar: 'عرض العميل',
    ru: 'Вид Клиента'
  },

  // Categories
  'category.all': {
    tr: 'Tümü',
    en: 'All',
    de: 'Alle',
    fr: 'Tous',
    ar: 'الكل',
    ru: 'Все'
  },

  // Menu Items
  'menu.order': {
    tr: 'Sipariş Ver',
    en: 'Order Now',
    de: 'Jetzt Bestellen',
    fr: 'Commander',
    ar: 'اطلب الآن',
    ru: 'Заказать'
  },
  'menu.ingredients': {
    tr: 'İçindekiler:',
    en: 'Ingredients:',
    de: 'Zutaten:',
    fr: 'Ingrédients:',
    ar: 'المكونات:',
    ru: 'Ингредиенты:'
  },
  'menu.prepTime': {
    tr: '15-20 dk',
    en: '15-20 min',
    de: '15-20 Min',
    fr: '15-20 min',
    ar: '15-20 دقيقة',
    ru: '15-20 мин'
  },

  // Order Modal
  'order.title': {
    tr: 'Sipariş Ver',
    en: 'Place Order',
    de: 'Bestellung Aufgeben',
    fr: 'Passer Commande',
    ar: 'تقديم الطلب',
    ru: 'Сделать Заказ'
  },
  'order.tableNumber': {
    tr: 'Masa Numarası',
    en: 'Table Number',
    de: 'Tischnummer',
    fr: 'Numéro de Table',
    ar: 'رقم الطاولة',
    ru: 'Номер Стола'
  },
  'order.quantity': {
    tr: 'Adet',
    en: 'Quantity',
    de: 'Anzahl',
    fr: 'Quantité',
    ar: 'الكمية',
    ru: 'Количество'
  },
  'order.note': {
    tr: 'Özel Not (İsteğe bağlı)',
    en: 'Special Note (Optional)',
    de: 'Besondere Notiz (Optional)',
    fr: 'Note Spéciale (Optionnel)',
    ar: 'ملاحظة خاصة (اختيارية)',
    ru: 'Особая Заметка (Необязательно)'
  },
  'order.total': {
    tr: 'Toplam Tutar:',
    en: 'Total Amount:',
    de: 'Gesamtbetrag:',
    fr: 'Montant Total:',
    ar: 'المبلغ الإجمالي:',
    ru: 'Общая Сумма:'
  },
  'order.complete': {
    tr: 'Siparişi Tamamla',
    en: 'Complete Order',
    de: 'Bestellung Abschließen',
    fr: 'Finaliser Commande',
    ar: 'إكمال الطلب',
    ru: 'Завершить Заказ'
  },
  'order.cancel': {
    tr: 'İptal Et',
    en: 'Cancel',
    de: 'Abbrechen',
    fr: 'Annuler',
    ar: 'إلغاء',
    ru: 'Отмена'
  },

  // Footer
  'footer.description': {
    tr: 'En taze malzemelerle hazırlanan lezzetli yemekler',
    en: 'Delicious meals prepared with the freshest ingredients',
    de: 'Köstliche Gerichte mit frischesten Zutaten zubereitet',
    fr: 'Délicieux repas préparés avec les ingrédients les plus frais',
    ar: 'وجبات لذيذة محضرة بأطازج المكونات',
    ru: 'Вкусные блюда, приготовленные из свежайших ингредиентов'
  },

  // Loading
  'loading.menu': {
    tr: 'Menü yükleniyor...',
    en: 'Loading menu...',
    de: 'Menü wird geladen...',
    fr: 'Chargement du menu...',
    ar: 'تحميل القائمة...',
    ru: 'Загрузка меню...'
  },

  // Empty states
  'empty.noFood': {
    tr: 'Aradığınız yemek bulunamadı',
    en: 'No food found',
    de: 'Kein Essen gefunden',
    fr: 'Aucune nourriture trouvée',
    ar: 'لم يتم العثور على طعام',
    ru: 'Еда не найдена'
  },
  'empty.noCategory': {
    tr: 'Bu kategoride yemek bulunmuyor',
    en: 'No food in this category',
    de: 'Kein Essen in dieser Kategorie',
    fr: 'Aucune nourriture dans cette catégorie',
    ar: 'لا يوجد طعام في هذه الفئة',
    ru: 'В этой категории нет еды'
  },
  'empty.tryDifferent': {
    tr: 'Farklı bir arama terimi deneyin',
    en: 'Try a different search term',
    de: 'Versuchen Sie einen anderen Suchbegriff',
    fr: 'Essayez un terme de recherche différent',
    ar: 'جرب مصطلح بحث مختلف',
    ru: 'Попробуйте другой поисковый запрос'
  },
  'empty.checkOther': {
    tr: 'Diğer kategorilere göz atabilirsiniz',
    en: 'You can check other categories',
    de: 'Sie können andere Kategorien überprüfen',
    fr: 'Vous pouvez vérifier d\'autres catégories',
    ar: 'يمكنك التحقق من الفئات الأخرى',
    ru: 'Вы можете проверить другие категории'
  },

  // Numbers and currency
  'currency': {
    tr: '₺',
    en: '₺',
    de: '₺',
    fr: '₺',
    ar: '₺',
    ru: '₺'
  }
};