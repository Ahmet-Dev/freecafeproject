import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { MenuProvider } from './context/MenuContext';
import { OrderProvider } from './context/OrderContext';
import { LanguageProvider } from './context/LanguageContext';
import { AuthProvider } from './context/AuthContext';
import AdminView from './components/admin/AdminView';
import CustomerView from './components/customer/CustomerView';
import LoginPage from './components/auth/LoginPage';
import ProtectedRoute from './components/admin/ProtectedRoute';
import { useMenu } from './context/MenuContext';

const AppContent: React.FC = () => {
  const { menuItems } = useMenu();


  return (
    <OrderProvider menuItems={menuItems}>
      <Router>
        <Routes>
          <Route path="/" element={<CustomerView />} />
          <Route path="/admin/login" element={<LoginPage />} />
          <Route 
            path="/admin" 
            element={
              <ProtectedRoute>
                <AdminView />
              </ProtectedRoute>
            } 
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </OrderProvider>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <LanguageProvider>
        <MenuProvider>
          <AppContent />
        </MenuProvider>
      </LanguageProvider>
    </AuthProvider>
  );
};

export default App;