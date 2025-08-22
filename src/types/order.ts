export interface Order {
  id: string;
  tableId: string;
  sessionId: string;
  menuItemId: string;
  quantity: number;
  status: 'pending' | 'preparing' | 'ready' | 'delivered' | 'cancelled';
  paymentStatus: 'unpaid' | 'paid';
  customerNote?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Table {
  id: string;
  number: number;
  sessionId: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface OrderData {
  orders: Order[];
  tables: Table[];
}

export interface OrderWithDetails extends Order {
  menuItem: {
    name: string;
    price: number;
    image: string;
  };
  table: {
    number: number;
    sessionId: string;
  };
}

export interface OrderSession {
  sessionId: string;
  tableNumber: number;
  orders: OrderWithDetails[];
  totalAmount: number;
  status: 'active' | 'completed';
  createdAt: string;
  lastOrderAt: string;
}