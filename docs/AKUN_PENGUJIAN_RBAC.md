# Dokumentasi Akun Pengujian & Matriks RBAC (3 Aktor)

Password pada `seedData.js` dan `localStorage` disimpan dalam bentuk hash (`hashPassword()` di `src/utils/authUtils.js`), **bukan plaintext**.

## 1. Kredensial Pengujian
Pengguna dapat login menggunakan **Username** maupun **Email**:

| Role | Nama Lengkap | Username | Email | Password |
| :--- | :--- | :--- | :--- | :--- |
| **Admin** | Noval Rabbani | `admin` | `admin@wabir.com` | `admin123` |
| **Petugas** | Rina Marlina | `petugas` | `petugas@wabir.com` | `petugas123` |
| **Pimpinan** | Hendra Wijaya | `pimpinan` | `pimpinan@wabir.com` | `pimpinan123` |

## 2. Matriks Hak Akses (RBAC)

| Modul / Rute | Admin | Petugas | Pimpinan |
| :--- | :---: | :---: | :---: |
| `/dashboard` | Penuh | Operasional | Eksekutif |
| `/master/barang`, `/master/kategori`, `/master/supplier` | CRUD Penuh | Lihat Saja | 403 Ditolak |
| `/barang-masuk`, `/barang-keluar` | Penuh (Tambah & Edit) | Tambah & Lihat | 403 Ditolak |
| `/monitoring-stok` | Penuh + Atur Batas Min | Penuh + Atur Batas Min | Lihat Saja |
| `/kartu-stok` | Lihat | Lihat | Lihat |
| `/laporan` (Preview, Print, PDF, Excel) | Penuh | Lihat & Export | Penuh |
| `/pengguna` | CRUD + Aktif/Nonaktif | 403 Ditolak | 403 Ditolak |
