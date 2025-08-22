import React, { useState } from 'react';
import { Users, Plus, Edit3, Trash2, Save, X, Shield, Eye, EyeOff, AlertTriangle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { User } from '../../types/auth';

const UserManagement: React.FC = () => {
  const { 
    getUsers, 
    addUser, 
    updateUserById, 
    deleteUser, 
    canManageUsers,
    user: currentUser 
  } = useAuth();
  
  const [users, setUsers] = useState<User[]>(getUsers());
  const [isAddingUser, setIsAddingUser] = useState(false);
  const [editingUser, setEditingUser] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [showPasswords, setShowPasswords] = useState<Record<string, boolean>>({});
  
  const [newUser, setNewUser] = useState({
    username: '',
    password: '',
    role: 'staff' as User['role'],
    isActive: true,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Refresh users list
  React.useEffect(() => {
    setUsers(getUsers());
  }, [getUsers]);

  if (!canManageUsers()) {
    return (
      <div className="text-center py-12">
        <Shield className="mx-auto h-12 w-12 text-gray-400 mb-4" />
        <h3 className="text-lg font-semibold text-gray-700 mb-2">Erişim Reddedildi</h3>
        <p className="text-gray-500">Bu sayfaya erişim yetkiniz bulunmamaktadır.</p>
      </div>
    );
  }

  const roles = [
    { value: 'super_admin', label: 'Süper Admin', color: 'bg-red-100 text-red-800' },
    { value: 'admin', label: 'Admin', color: 'bg-blue-100 text-blue-800' },
    { value: 'manager', label: 'Yönetici', color: 'bg-green-100 text-green-800' },
    { value: 'staff', label: 'Personel', color: 'bg-gray-100 text-gray-800' },
  ];

  const validateUser = (userData: any, isEdit = false) => {
    const newErrors: Record<string, string> = {};

    if (!userData.username?.trim()) {
      newErrors.username = 'Kullanıcı adı zorunludur';
    } else if (userData.username.length < 3) {
      newErrors.username = 'Kullanıcı adı en az 3 karakter olmalıdır';
    } else {
      // Check for duplicate username
      const existingUser = users.find(u => 
        u.username.toLowerCase() === userData.username.toLowerCase() && 
        (!isEdit || u.id !== editingUser)
      );
      if (existingUser) {
        newErrors.username = 'Bu kullanıcı adı zaten kullanılıyor';
      }
    }

    if (!isEdit && !userData.password?.trim()) {
      newErrors.password = 'Şifre zorunludur';
    } else if (userData.password && userData.password.length < 4) {
      newErrors.password = 'Şifre en az 4 karakter olmalıdır';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleAddUser = () => {
    if (!validateUser(newUser)) return;

    try {
      addUser(newUser);
      setUsers(getUsers());
      setNewUser({ username: '', password: '', role: 'staff', isActive: true });
      setIsAddingUser(false);
      setErrors({});
    } catch (error) {
      setErrors({ general: 'Kullanıcı eklenirken hata oluştu' });
    }
  };

  const handleUpdateUser = (id: string, userData: Partial<User>) => {
    if (!validateUser(userData, true)) return;

    try {
      updateUserById(id, userData);
      setUsers(getUsers());
      setEditingUser(null);
      setErrors({});
    } catch (error) {
      setErrors({ general: 'Kullanıcı güncellenirken hata oluştu' });
    }
  };

  const handleDeleteUser = (id: string) => {
    try {
      deleteUser(id);
      setUsers(getUsers());
      setDeleteConfirm(null);
    } catch (error: any) {
      setErrors({ general: error.message || 'Kullanıcı silinirken hata oluştu' });
    }
  };

  const togglePasswordVisibility = (userId: string) => {
    setShowPasswords(prev => ({
      ...prev,
      [userId]: !prev[userId]
    }));
  };

  const getRoleInfo = (role: User['role']) => {
    return roles.find(r => r.value === role) || roles[3];
  };

  const UserRow: React.FC<{ user: User }> = ({ user }) => {
    const [editData, setEditData] = useState({
      username: user.username,
      password: '',
      role: user.role,
      isActive: user.isActive,
    });

    const isEditing = editingUser === user.id;
    const roleInfo = getRoleInfo(user.role);
    const isSelf = currentUser?.id === user.id;

    if (isEditing) {
      return (
        <tr className="bg-blue-50">
          <td className="px-6 py-4">
            <input
              type="text"
              value={editData.username}
              onChange={(e) => setEditData(prev => ({ ...prev, username: e.target.value }))}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.username ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {errors.username && <p className="text-red-500 text-xs mt-1">{errors.username}</p>}
          </td>
          <td className="px-6 py-4">
            <div className="relative">
              <input
                type={showPasswords[user.id] ? 'text' : 'password'}
                value={editData.password}
                onChange={(e) => setEditData(prev => ({ ...prev, password: e.target.value }))}
                className={`w-full px-3 py-2 pr-10 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.password ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Değiştirmek için yeni şifre girin"
              />
              <button
                type="button"
                onClick={() => togglePasswordVisibility(user.id)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showPasswords[user.id] ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
          </td>
          <td className="px-6 py-4">
            <select
              value={editData.role}
              onChange={(e) => setEditData(prev => ({ ...prev, role: e.target.value as User['role'] }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              disabled={isSelf} // Prevent changing own role
            >
              {roles.map((role) => (
                <option key={role.value} value={role.value}>
                  {role.label}
                </option>
              ))}
            </select>
          </td>
          <td className="px-6 py-4">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={editData.isActive}
                onChange={(e) => setEditData(prev => ({ ...prev, isActive: e.target.checked }))}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                disabled={isSelf} // Prevent deactivating own account
              />
              <span className="ml-2 text-sm text-gray-700">Aktif</span>
            </label>
          </td>
          <td className="px-6 py-4">
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleUpdateUser(user.id, editData)}
                className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
              >
                <Save size={16} />
              </button>
              <button
                onClick={() => setEditingUser(null)}
                className="p-2 text-gray-600 hover:bg-gray-50 rounded-lg transition-colors"
              >
                <X size={16} />
              </button>
            </div>
          </td>
        </tr>
      );
    }

    return (
      <tr className={user.isActive ? '' : 'bg-gray-50 opacity-60'}>
        <td className="px-6 py-4 font-medium text-gray-900">
          {user.username}
          {isSelf && <span className="ml-2 text-xs text-blue-600">(Siz)</span>}
        </td>
        <td className="px-6 py-4">
          <div className="flex items-center gap-2">
            <span className="text-gray-400">••••••••</span>
            <button
              onClick={() => togglePasswordVisibility(user.id)}
              className="text-gray-400 hover:text-gray-600"
            >
              {showPasswords[user.id] ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
            {showPasswords[user.id] && (
              <span className="text-sm text-gray-600 ml-2">{user.password}</span>
            )}
          </div>
        </td>
        <td className="px-6 py-4">
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${roleInfo.color}`}>
            {roleInfo.label}
          </span>
        </td>
        <td className="px-6 py-4">
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
            user.isActive 
              ? 'bg-green-100 text-green-800' 
              : 'bg-red-100 text-red-800'
          }`}>
            {user.isActive ? 'Aktif' : 'Pasif'}
          </span>
        </td>
        <td className="px-6 py-4">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setEditingUser(user.id)}
              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
            >
              <Edit3 size={16} />
            </button>
            {!isSelf && (
              <button
                onClick={() => setDeleteConfirm(user.id)}
                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              >
                <Trash2 size={16} />
              </button>
            )}
          </div>
        </td>
      </tr>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <Users size={28} />
          Kullanıcı Yönetimi
        </h2>
        <button
          onClick={() => setIsAddingUser(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
        >
          <Plus size={16} />
          Kullanıcı Ekle
        </button>
      </div>

      {/* Error Messages */}
      {errors.general && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3">
          <p className="text-red-600 text-sm">{errors.general}</p>
        </div>
      )}

      {/* Add User Form */}
      {isAddingUser && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Yeni Kullanıcı Ekle</h3>
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Kullanıcı Adı *</label>
              <input
                type="text"
                value={newUser.username}
                onChange={(e) => setNewUser(prev => ({ ...prev, username: e.target.value }))}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent ${
                  errors.username ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Kullanıcı adı"
              />
              {errors.username && <p className="text-red-500 text-xs mt-1">{errors.username}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Şifre *</label>
              <input
                type="password"
                value={newUser.password}
                onChange={(e) => setNewUser(prev => ({ ...prev, password: e.target.value }))}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent ${
                  errors.password ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Şifre"
              />
              {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Rol</label>
              <select
                value={newUser.role}
                onChange={(e) => setNewUser(prev => ({ ...prev, role: e.target.value as User['role'] }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              >
                {roles.map((role) => (
                  <option key={role.value} value={role.value}>
                    {role.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-center">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={newUser.isActive}
                  onChange={(e) => setNewUser(prev => ({ ...prev, isActive: e.target.checked }))}
                  className="rounded border-gray-300 text-green-600 focus:ring-green-500"
                />
                <span className="ml-2 text-sm text-gray-700">Aktif kullanıcı</span>
              </label>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleAddUser}
              className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
            >
              <Save size={16} />
              Kullanıcı Ekle
            </button>
            <button
              onClick={() => {
                setIsAddingUser(false);
                setNewUser({ username: '', password: '', role: 'staff', isActive: true });
                setErrors({});
              }}
              className="flex items-center gap-2 px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
            >
              <X size={16} />
              İptal
            </button>
          </div>
        </div>
      )}

      {/* Users Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Kullanıcı Adı
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Şifre
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Rol
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Durum
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                İşlemler
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {users.map((user) => (
              <UserRow key={user.id} user={user} />
            ))}
          </tbody>
        </table>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"></div>
            <div className="relative inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                <div className="sm:flex sm:items-start">
                  <div className="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-red-100 sm:mx-0 sm:h-10 sm:w-10">
                    <AlertTriangle className="h-6 w-6 text-red-600" />
                  </div>
                  <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
                    <h3 className="text-lg leading-6 font-medium text-gray-900">
                      Kullanıcıyı Sil
                    </h3>
                    <div className="mt-2">
                      <p className="text-sm text-gray-500">
                        Bu kullanıcıyı silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                <button
                  onClick={() => handleDeleteUser(deleteConfirm)}
                  className="w-full inline-flex justify-center rounded-lg border border-transparent shadow-sm px-4 py-2 bg-red-600 text-base font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 sm:ml-3 sm:w-auto sm:text-sm"
                >
                  Sil
                </button>
                <button
                  onClick={() => setDeleteConfirm(null)}
                  className="mt-3 w-full inline-flex justify-center rounded-lg border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                >
                  İptal
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* User Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Users className="h-8 w-8 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Toplam Kullanıcı</p>
              <p className="text-2xl font-semibold text-gray-900">{users.length}</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Shield className="h-8 w-8 text-red-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Süper Admin</p>
              <p className="text-2xl font-semibold text-gray-900">
                {users.filter(u => u.role === 'super_admin').length}
              </p>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="h-8 w-8 bg-green-100 rounded-full flex items-center justify-center">
                <div className="h-3 w-3 bg-green-600 rounded-full"></div>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Aktif Kullanıcı</p>
              <p className="text-2xl font-semibold text-gray-900">
                {users.filter(u => u.isActive).length}
              </p>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="h-8 w-8 bg-red-100 rounded-full flex items-center justify-center">
                <div className="h-3 w-3 bg-red-600 rounded-full"></div>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Pasif Kullanıcı</p>
              <p className="text-2xl font-semibold text-gray-900">
                {users.filter(u => !u.isActive).length}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserManagement;