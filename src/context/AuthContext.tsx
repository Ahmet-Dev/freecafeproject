import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, AuthState } from '../types/auth';
import usersData from '../data/users.json';

interface AuthContextType extends AuthState {
  login: (username: string, password: string) => boolean;
  logout: () => void;
  updateUser: (userData: Partial<User>) => void;
  getUsers: () => User[];
  addUser: (userData: Omit<User, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateUserById: (id: string, userData: Partial<User>) => void;
  deleteUser: (id: string) => void;
  hasPermission: (permission: string) => boolean;
  canManageUsers: () => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [users, setUsers] = useState<User[]>([]);
  const [authState, setAuthState] = useState<AuthState>({
    isAuthenticated: false,
    user: null,
  });

  useEffect(() => {
    // Load users from JSON
    setUsers(usersData.users as User[]);

    // Check if user is already logged in
    const savedAuth = localStorage.getItem('adminAuth');
    if (savedAuth) {
      try {
        const parsedAuth = JSON.parse(savedAuth);
        // Verify user still exists and is active
        const user = usersData.users.find(u => 
          u.id === parsedAuth.user?.id && u.isActive
        );
        if (user) {
          setAuthState({
            isAuthenticated: true,
            user: user as User
          });
        } else {
          // User no longer exists or is inactive, clear session
          localStorage.removeItem('adminAuth');
          setAuthState({
            isAuthenticated: false,
            user: null
          });
        }
      } catch (error) {
        console.error('Error parsing saved auth:', error);
        localStorage.removeItem('adminAuth');
        setAuthState({
          isAuthenticated: false,
          user: null
        });
      }
    }
  }, []);

  const login = (username: string, password: string): boolean => {
    const user = users.find(u => 
      u.username === username && 
      u.password === password && 
      u.isActive
    );
    
    if (user) {
      // Update last login
      const updatedUser = {
        ...user,
        lastLogin: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      
      const updatedUsers = users.map(u => 
        u.id === user.id ? updatedUser : u
      );
      setUsers(updatedUsers);
      localStorage.setItem('users', JSON.stringify({ users: updatedUsers }));
      
      const newAuthState = {
        isAuthenticated: true,
        user: updatedUser,
      };
      setAuthState(newAuthState);
      localStorage.setItem('adminAuth', JSON.stringify(newAuthState));
      return true;
    }
    
    return false;
  };

  const logout = () => {
    setAuthState({
      isAuthenticated: false,
      user: null,
    });
    localStorage.removeItem('adminAuth');
  };

  const updateUser = (userData: Partial<User>) => {
    if (!authState.user) return;

    const updatedUser = {
      ...authState.user,
      ...userData,
      updatedAt: new Date().toISOString(),
    };

    // Update users array
    const updatedUsers = users.map(u => 
      u.id === authState.user!.id ? updatedUser : u
    );
    setUsers(updatedUsers);

    // Update auth state
    const newAuthState = {
      ...authState,
      user: updatedUser,
    };
    setAuthState(newAuthState);
    localStorage.setItem('adminAuth', JSON.stringify(newAuthState));

    // Save to localStorage (in real app, this would be API call)
    localStorage.setItem('users', JSON.stringify({ users: updatedUsers }));
  };

  const getUsers = (): User[] => {
    return users;
  };

  const generateId = () => {
    return Date.now().toString() + Math.random().toString(36).substr(2, 9);
  };

  const addUser = (userData: Omit<User, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newUser: User = {
      ...userData,
      id: generateId(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const updatedUsers = [...users, newUser];
    setUsers(updatedUsers);
    localStorage.setItem('users', JSON.stringify({ users: updatedUsers }));
  };

  const updateUserById = (id: string, userData: Partial<User>) => {
    const updatedUsers = users.map(u => 
      u.id === id 
        ? { ...u, ...userData, updatedAt: new Date().toISOString() }
        : u
    );
    setUsers(updatedUsers);
    localStorage.setItem('users', JSON.stringify({ users: updatedUsers }));

    // Update auth state if current user is updated
    if (authState.user?.id === id) {
      const updatedCurrentUser = updatedUsers.find(u => u.id === id);
      if (updatedCurrentUser) {
        const newAuthState = {
          ...authState,
          user: updatedCurrentUser,
        };
        setAuthState(newAuthState);
        localStorage.setItem('adminAuth', JSON.stringify(newAuthState));
      }
    }
  };

  const deleteUser = (id: string) => {
    // Prevent deleting the last super_admin
    const superAdmins = users.filter(u => u.role === 'super_admin' && u.id !== id);
    if (superAdmins.length === 0 && users.find(u => u.id === id)?.role === 'super_admin') {
      throw new Error('Son süper admin silinemez');
    }

    // Prevent self-deletion
    if (authState.user?.id === id) {
      throw new Error('Kendi hesabınızı silemezsiniz');
    }

    const updatedUsers = users.filter(u => u.id !== id);
    setUsers(updatedUsers);
    localStorage.setItem('users', JSON.stringify({ users: updatedUsers }));
  };

  const hasPermission = (permission: string): boolean => {
    if (!authState.user || !authState.user.isActive) return false;

    const rolePermissions = {
      super_admin: ['*'], // All permissions
      admin: ['manage_menu', 'manage_orders', 'manage_languages', 'view_reports'],
      manager: ['manage_orders', 'view_reports'],
      staff: ['manage_orders'],
    };

    const userPermissions = rolePermissions[authState.user.role] || [];
    return userPermissions.includes('*') || userPermissions.includes(permission);
  };

  const canManageUsers = (): boolean => {
    return authState.user?.role === 'super_admin';
  };
  const value: AuthContextType = {
    ...authState,
    login,
    logout,
    updateUser,
    getUsers,
    addUser,
    updateUserById,
    deleteUser,
    hasPermission,
    canManageUsers,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};