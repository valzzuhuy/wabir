import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { apiFetch } from '../utils/api';
import { generateTransactionNumber } from '../utils/formatters';
import { useAuth } from './AuthContext';

const InventoryContext = createContext(null);

const EMPTY_STATE = {
  barang: [],
  kategori: [],
  supplier: [],
  barangMasuk: [],
  barangKeluar: [],
  kartuStok: [],
};

export function InventoryProvider({ children }) {
  const { currentUser } = useAuth();
  const [state, setState] = useState(EMPTY_STATE);
  const [loading, setLoading] = useState(false);
  const [toasts, setToasts] = useState([]);

  const notify = useCallback((message, type = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const refreshInventory = useCallback(async () => {
    if (!currentUser) {
      setState(EMPTY_STATE);
      return;
    }
    setLoading(true);
    const res = await apiFetch('/bootstrap');
    if (res.ok && res.data) {
      setState(res.data);
    } else if (!res.ok) {
      notify(res.message || 'Gagal memuat data dari database.', 'error');
    }
    setLoading(false);
  }, [currentUser, notify]);

  useEffect(() => {
    refreshInventory();
  }, [refreshInventory]);

  // === MODUL 2A: DATA BARANG ===
  const addBarang = async (payload) => {
    const res = await apiFetch('/barang', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      await refreshInventory();
      notify(`Barang "${payload.namaBarang.trim()}" berhasil ditambahkan.`);
    }
    return res;
  };

  const updateBarang = async (id, payload) => {
    const res = await apiFetch(`/barang/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      await refreshInventory();
      notify('Data barang berhasil diperbarui.');
    }
    return res;
  };

  const deleteBarang = async (id) => {
    const res = await apiFetch(`/barang/${id}`, { method: 'DELETE' });
    if (res.ok) {
      await refreshInventory();
      notify('Barang berhasil dihapus.');
    }
    return res;
  };

  const updateMinStock = async (barangId, stokMinimum) => {
    const res = await apiFetch(`/barang/${barangId}/min-stock`, {
      method: 'PATCH',
      body: JSON.stringify({ stokMinimum: Number(stokMinimum) }),
    });
    if (res.ok) {
      await refreshInventory();
      notify('Batas minimum stok berhasil diperbarui.');
    }
    return res;
  };

  // === MODUL 2B: DATA KATEGORI ===
  const addKategori = async (payload) => {
    const res = await apiFetch('/kategori', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      await refreshInventory();
      notify(`Kategori "${payload.namaKategori.trim()}" berhasil ditambahkan.`);
    }
    return res;
  };

  const updateKategori = async (id, payload) => {
    const res = await apiFetch(`/kategori/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      await refreshInventory();
      notify('Data kategori berhasil diperbarui.');
    }
    return res;
  };

  const deleteKategori = async (id) => {
    const res = await apiFetch(`/kategori/${id}`, { method: 'DELETE' });
    if (res.ok) {
      await refreshInventory();
      notify('Kategori berhasil dihapus.');
    }
    return res;
  };

  // === MODUL 2C: DATA SUPPLIER ===
  const addSupplier = async (payload) => {
    const res = await apiFetch('/supplier', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      await refreshInventory();
      notify(`Supplier "${payload.namaSupplier.trim()}" berhasil ditambahkan.`);
    }
    return res;
  };

  const updateSupplier = async (id, payload) => {
    const res = await apiFetch(`/supplier/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      await refreshInventory();
      notify('Data supplier berhasil diperbarui.');
    }
    return res;
  };

  const deleteSupplier = async (id) => {
    const res = await apiFetch(`/supplier/${id}`, { method: 'DELETE' });
    if (res.ok) {
      await refreshInventory();
      notify('Supplier berhasil dihapus.');
    }
    return res;
  };

  // === MODUL 3: BARANG MASUK ===
  const addBarangMasuk = async ({ tanggal, barangId, supplierId, jumlah, keterangan }) => {
    const noTransaksi = generateTransactionNumber('BM', state.barangMasuk, tanggal);
    const res = await apiFetch('/barang-masuk', {
      method: 'POST',
      body: JSON.stringify({
        noTransaksi,
        tanggal,
        barangId: Number(barangId),
        supplierId: Number(supplierId),
        jumlah: Number(jumlah),
        keterangan: keterangan?.trim() || '',
      }),
    });
    if (res.ok) {
      await refreshInventory();
      notify(`Transaksi masuk ${noTransaksi} disimpan (+${jumlah}).`);
    }
    return res;
  };

  const updateBarangMasuk = async (id, { tanggal, supplierId, jumlah, keterangan }) => {
    const res = await apiFetch(`/barang-masuk/${id}`, {
      method: 'PUT',
      body: JSON.stringify({
        tanggal,
        supplierId: Number(supplierId),
        jumlah: Number(jumlah),
        keterangan: keterangan?.trim() || '',
      }),
    });
    if (res.ok) {
      await refreshInventory();
      notify('Transaksi barang masuk berhasil diperbarui.');
    }
    return res;
  };

  const deleteBarangMasuk = async (id) => {
    const res = await apiFetch(`/barang-masuk/${id}`, { method: 'DELETE' });
    if (res.ok) {
      await refreshInventory();
      notify('Transaksi barang masuk berhasil dihapus.');
    }
    return res;
  };

  // === MODUL 4: BARANG KELUAR ===
  const addBarangKeluar = async ({ tanggal, barangId, jumlah, tujuan, keterangan }) => {
    const noTransaksi = generateTransactionNumber('BK', state.barangKeluar, tanggal);
    const res = await apiFetch('/barang-keluar', {
      method: 'POST',
      body: JSON.stringify({
        noTransaksi,
        tanggal,
        barangId: Number(barangId),
        jumlah: Number(jumlah),
        tujuan: tujuan.trim(),
        keterangan: keterangan?.trim() || '',
      }),
    });
    if (res.ok) {
      await refreshInventory();
      notify(`Transaksi keluar ${noTransaksi} disimpan (-${jumlah}).`);
    }
    return res;
  };

  return (
    <InventoryContext.Provider
      value={{
        ...state,
        loading,
        toasts,
        notify,
        dismissToast,
        refreshInventory,
        addBarang,
        updateBarang,
        deleteBarang,
        updateMinStock,
        addKategori,
        updateKategori,
        deleteKategori,
        addSupplier,
        updateSupplier,
        deleteSupplier,
        addBarangMasuk,
        updateBarangMasuk,
        deleteBarangMasuk,
        addBarangKeluar,
      }}
    >
      {children}
    </InventoryContext.Provider>
  );
}

export function useInventory() {
  const ctx = useContext(InventoryContext);
  if (!ctx) throw new Error('useInventory harus digunakan di dalam InventoryProvider');
  return ctx;
}
