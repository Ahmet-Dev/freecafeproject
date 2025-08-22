export interface User {
  id: string;
  username: string;
  password: string;
  role: 'super_admin' | 'admin' | 'manager' | 'staff';
  createdAt: string;
  updatedAt: string;
  isActive: boolean;
  lastLogin?: string;
}

export interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
}