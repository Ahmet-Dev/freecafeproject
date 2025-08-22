import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Order, Table, OrderData, OrderWithDetails, OrderSession } from '../types/order';
import { MenuItem } from '../types/menu';
import orderData from '../data/orders.json';

interface OrderContextType {
  orders: Order[];
  tables: Table[];
  notifications: OrderWithDetails[];
  orderSessions: OrderSession[];
  loading: boolean;
  addOrder: (order: Omit<Order, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateOrderStatus: (id: string, status: Order['status']) => void;
  updatePaymentStatus: (id: string, paymentStatus: Order['paymentStatus']) => void;
  completeSession: (sessionId: string) => void;
  getOrdersWithDetails: () => OrderWithDetails[];
  getActiveOrderSessions: () => OrderSession[];
  getTableByNumber: (number: number) => Table | undefined;
  generateNewSessionId: (tableId: string) => void;
  clearNotifications: () => void;
  playNotificationSound: boolean;
  setPlayNotificationSound: (play: boolean) => void;
}

const OrderContext = createContext<OrderContextType | undefined>(undefined);

export const useOrder = () => {
  const context = useContext(OrderContext);
  if (context === undefined) {
    throw new Error('useOrder must be used within an OrderProvider');
  }
  return context;
};

interface OrderProviderProps {
  children: ReactNode;
  menuItems: MenuItem[];
}

export const OrderProvider: React.FC<OrderProviderProps> = ({ children, menuItems }) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [tables, setTables] = useState<Table[]>([]);
  const [notifications, setNotifications] = useState<OrderWithDetails[]>([]);
  const [orderSessions, setOrderSessions] = useState<OrderSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [playNotificationSound, setPlayNotificationSound] = useState(true);

  // Load data from localStorage or JSON
  useEffect(() => {
    const savedOrders = localStorage.getItem('orders');
    const savedTables = localStorage.getItem('tables');
    
    if (savedOrders && savedTables) {
      try {
        setOrders(JSON.parse(savedOrders));
        setTables(JSON.parse(savedTables));
      } catch (error) {
        console.error('Error parsing saved data:', error);
        loadDefaultData();
      }
    } else {
      loadDefaultData();
    }
    
    setLoading(false);
  }, []);

  const loadDefaultData = () => {
    const data = orderData as OrderData;
    
    // Generate tables up to 1000
    const generatedTables: Table[] = [];
    for (let i = 1; i <= 1000; i++) {
      const existingTable = data.tables.find(t => t.number === i);
      if (existingTable) {
        generatedTables.push(existingTable);
      } else {
        generatedTables.push({
          id: i.toString(),
          number: i,
          sessionId: generateSessionId(),
          isActive: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });
      }
    }
    
    setOrders(data.orders);
    setTables(generatedTables);
    
    // Save to localStorage
    localStorage.setItem('orders', JSON.stringify(data.orders));
    localStorage.setItem('tables', JSON.stringify(generatedTables));
  };

  // Save to localStorage whenever data changes
  useEffect(() => {
    if (!loading) {
      localStorage.setItem('orders', JSON.stringify(orders));
    }
  }, [orders, loading]);

  useEffect(() => {
    if (!loading) {
      localStorage.setItem('tables', JSON.stringify(tables));
    }
  }, [tables, loading]);

  const generateId = () => {
    return Date.now().toString() + Math.random().toString(36).substr(2, 9);
  };

  const generateSessionId = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 20; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  };

  const playSound = () => {
    if (playNotificationSound) {
      // Create a simple beep sound using Web Audio API
      try {
        const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = 800;
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.5);
      } catch (error) {
        console.log('Audio not supported');
      }
    }
  };

  const addOrder = (orderData: Omit<Order, 'id' | 'createdAt' | 'updatedAt'>) => {
    const table = tables.find(t => t.id === orderData.tableId);
    if (!table) return;

    const newOrder: Order = {
      ...orderData,
      sessionId: table.sessionId,
      id: generateId(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    setOrders(prev => [...prev, newOrder]);
    
    // Add to notifications
    const menuItem = menuItems.find(item => item.id === newOrder.menuItemId);
    
    if (menuItem && table) {
      const orderWithDetails: OrderWithDetails = {
        ...newOrder,
        menuItem: {
          name: typeof menuItem.name === 'object' ? menuItem.name.tr || 'Bilinmeyen Ürün' : menuItem.name,
          price: menuItem.price,
          image: menuItem.image,
        },
        table: {
          number: table.number,
          sessionId: table.sessionId,
        },
      };
      
      setNotifications(prev => [orderWithDetails, ...prev]);
      playSound();
    }

    updateOrderSessions();
  };

  const updateOrderStatus = (id: string, status: Order['status']) => {
    setOrders(prev => prev.map(order =>
      order.id === id
        ? { ...order, status, updatedAt: new Date().toISOString() }
        : order
    ));
  };

  const updatePaymentStatus = (id: string, paymentStatus: Order['paymentStatus']) => {
    setOrders(prev => prev.map(order =>
      order.id === id
        ? { ...order, paymentStatus, updatedAt: new Date().toISOString() }
        : order
    ));
    updateOrderSessions();
  };

  const completeSession = (sessionId: string) => {
    // Mark all orders in session as paid
    setOrders(prev => prev.map(order =>
      order.sessionId === sessionId
        ? { ...order, paymentStatus: 'paid' as Order['paymentStatus'], updatedAt: new Date().toISOString() }
        : order
    ));

    // Generate new session ID for the table
    const sessionOrders = orders.filter(o => o.sessionId === sessionId);
    if (sessionOrders.length > 0) {
      generateNewSessionId(sessionOrders[0].tableId);
    }

    updateOrderSessions();
  };

  const getOrdersWithDetails = (): OrderWithDetails[] => {
    return orders.map(order => {
      const menuItem = menuItems.find(item => item.id === order.menuItemId);
      const table = tables.find(t => t.id === order.tableId);
      
      return {
        ...order,
        menuItem: menuItem ? {
          name: typeof menuItem.name === 'object' ? menuItem.name.tr || 'Bilinmeyen Ürün' : menuItem.name,
          price: menuItem.price,
          image: menuItem.image,
        } : {
          name: 'Bilinmeyen Ürün',
          price: 0,
          image: '',
        },
        table: table ? {
          number: table.number,
          sessionId: table.sessionId,
        } : {
          number: 0,
          sessionId: '',
        },
      };
    });
  };

  const getActiveOrderSessions = (): OrderSession[] => {
    const sessionsMap = new Map<string, OrderSession>();
    
    const ordersWithDetails = getOrdersWithDetails();
    
    ordersWithDetails.forEach(order => {
      const sessionId = order.sessionId;
      
      if (!sessionsMap.has(sessionId)) {
        sessionsMap.set(sessionId, {
          sessionId,
          tableNumber: order.table.number,
          orders: [],
          totalAmount: 0,
          status: order.paymentStatus === 'paid' ? 'completed' : 'active',
          createdAt: order.createdAt,
          lastOrderAt: order.createdAt,
        });
      }
      
      const session = sessionsMap.get(sessionId)!;
      session.orders.push(order);
      session.totalAmount += order.menuItem.price * order.quantity;
      
      if (new Date(order.createdAt) > new Date(session.lastOrderAt)) {
        session.lastOrderAt = order.createdAt;
      }
      
      // Update session status based on all orders
      const allPaid = session.orders.every(o => o.paymentStatus === 'paid');
      session.status = allPaid ? 'completed' : 'active';
    });
    
    return Array.from(sessionsMap.values())
      .filter(session => session.status === 'active')
      .sort((a, b) => new Date(b.lastOrderAt).getTime() - new Date(a.lastOrderAt).getTime());
  };

  const updateOrderSessions = () => {
    setOrderSessions(getActiveOrderSessions());
  };

  useEffect(() => {
    updateOrderSessions();
  }, [orders, tables, menuItems]);

  const getTableByNumber = (number: number) => {
    return tables.find(table => table.number === number);
  };

  const generateNewSessionId = (tableId: string) => {
    setTables(prev => prev.map(table =>
      table.id === tableId
        ? { 
            ...table, 
            sessionId: generateSessionId(), 
            updatedAt: new Date().toISOString() 
          }
        : table
    ));
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  const value: OrderContextType = {
    orders,
    tables,
    notifications,
    orderSessions,
    loading,
    addOrder,
    updateOrderStatus,
    updatePaymentStatus,
    completeSession,
    getOrdersWithDetails,
    getActiveOrderSessions,
    getTableByNumber,
    generateNewSessionId,
    clearNotifications,
    playNotificationSound,
    setPlayNotificationSound,
  };

  return (
    <OrderContext.Provider value={value}>
      {children}
    </OrderContext.Provider>
  );
};