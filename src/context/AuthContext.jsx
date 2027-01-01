import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { apiFetch, getStoredSession, SESSION_STORAGE_KEY } from '../utils/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [users, setUsers] = useState([]);
  const [currentUser, setCurrentUser] = useState(() => getStoredSession());

  useEffect(() => {
    try {
      if (currentUser) {
        sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(currentUser));
      } else {
        sessionStorage.removeItem(SESSION_STORAGE_KEY);
      }
    } catch {
      // Abaikan kegagalan storage
    }
  }, [currentUser]);

  const fetchUsers = useCallback(async () => {
    if (currentUser?.role !== 'Admin') {
      setUsers([]);
      return;
    }
    const res = await apiFetch('/users');
    if (res.ok && Array.isArray(res.data)) {
      setUsers(res.data);
    }
  }, [currentUser?.role]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const login = async (identifier, password) => {
    const res = await apiFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier, password }),
    });
    if (!res.ok) return res;

    // Simpan sesi sebelum memicu fetch berikutnya
    sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(res.user));
    setCurrentUser(res.user);
    return { ok: true, user: res.user };
  };

  const logout = () => {
    sessionStorage.removeItem(SESSION_STORAGE_KEY);
    setCurrentUser(null);
    setUsers([]);
  };

  const verifyResetAccount = async (identifier, namaLengkap) => {
    return apiFetch('/auth/verify-reset', {
      method: 'POST',
      body: JSON.stringify({ identifier, namaLengkap }),
    });
  };

  const resetPassword = async (identifier, namaLengkap, newPassword) => {
    return apiFetch('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ identifier, namaLengkap, newPassword }),
    });
  };

  const addUser = async (payload) => {
    const res = await apiFetch('/users', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (res.ok) await fetchUsers();
    return res;
  };

  const updateUser = async (id, payload) => {
    const res = await apiFetch(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      await fetchUsers();
      if (currentUser?.id === id) {
        setCurrentUser((prev) => ({
          ...prev,
          namaLengkap: payload.namaLengkap.trim(),
          username: payload.username.trim(),
          email: payload.email.trim().toLowerCase(),
          role: payload.role,
          status: payload.status,
        }));
      }
    }
    return res;
  };

  const toggleUserStatus = async (id) => {
    const res = await apiFetch(`/users/${id}/toggle-status`, {
      method: 'PATCH',
    });
    if (res.ok) await fetchUsers();
    return res;
  };

  const deleteUser = async (id) => {
    const res = await apiFetch(`/users/${id}`, {
      method: 'DELETE',
    });
    if (res.ok) await fetchUsers();
    return res;
  };

  const isAdmin = currentUser?.role === 'Admin';
  const isPetugas = currentUser?.role === 'Petugas';
  const isPimpinan = currentUser?.role === 'Pimpinan';

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        users,
        isAdmin,
        isPetugas,
        isPimpinan,
        login,
        logout,
        verifyResetAccount,
        resetPassword,
        addUser,
        updateUser,
        toggleUserStatus,
        deleteUser,
        refreshUsers: fetchUsers,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth harus digunakan di dalam AuthProvider');
  return ctx;
}
