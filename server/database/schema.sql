-- Skema Database MySQL: Sistem Informasi Pencatatan Barang Masuk & Barang Keluar Toko WABIR
CREATE DATABASE IF NOT EXISTS db_toko_wabir CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE db_toko_wabir;

-- 1. Tabel Pengguna (Modul 8 - 3 Aktor: Admin, Petugas, Pimpinan)
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama_lengkap VARCHAR(100) NOT NULL,
  username VARCHAR(50) NOT NULL UNIQUE,
  email VARCHAR(120) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('Admin', 'Petugas', 'Pimpinan') NOT NULL DEFAULT 'Petugas',
  status ENUM('Aktif', 'Nonaktif') NOT NULL DEFAULT 'Aktif',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 2. Tabel Kategori Barang (Modul 2B)
CREATE TABLE IF NOT EXISTS kategori (
  id INT AUTO_INCREMENT PRIMARY KEY,
  kode_kategori VARCHAR(20) NOT NULL UNIQUE,
  nama_kategori VARCHAR(100) NOT NULL UNIQUE,
  deskripsi TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Tabel Supplier (Modul 2C)
CREATE TABLE IF NOT EXISTS supplier (
  id INT AUTO_INCREMENT PRIMARY KEY,
  kode_supplier VARCHAR(20) NOT NULL UNIQUE,
  nama_supplier VARCHAR(120) NOT NULL,
  telepon VARCHAR(30) NOT NULL,
  alamat TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. Tabel Barang (Modul 2A & Modul 5)
CREATE TABLE IF NOT EXISTS barang (
  id INT AUTO_INCREMENT PRIMARY KEY,
  kode_barang VARCHAR(30) NOT NULL UNIQUE,
  nama_barang VARCHAR(150) NOT NULL,
  kategori_id INT NOT NULL,
  satuan VARCHAR(30) NOT NULL,
  harga_beli DECIMAL(15,2) NOT NULL DEFAULT 0,
  harga_jual DECIMAL(15,2) NOT NULL DEFAULT 0,
  stok INT NOT NULL DEFAULT 0,
  stok_minimum INT NOT NULL DEFAULT 5,
  lokasi_rak VARCHAR(50) DEFAULT '-',
  deskripsi TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT chk_stok_non_negatif CHECK (stok >= 0),
  CONSTRAINT fk_barang_kategori FOREIGN KEY (kategori_id) REFERENCES kategori(id) ON DELETE RESTRICT
);

-- 5. Tabel Barang Masuk (Modul 3)
CREATE TABLE IF NOT EXISTS barang_masuk (
  id INT AUTO_INCREMENT PRIMARY KEY,
  no_transaksi VARCHAR(40) NOT NULL UNIQUE,
  tanggal DATE NOT NULL,
  barang_id INT NOT NULL,
  supplier_id INT NOT NULL,
  jumlah INT NOT NULL,
  keterangan TEXT,
  user_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT chk_masuk_jumlah CHECK (jumlah > 0),
  CONSTRAINT fk_masuk_barang FOREIGN KEY (barang_id) REFERENCES barang(id) ON DELETE RESTRICT,
  CONSTRAINT fk_masuk_supplier FOREIGN KEY (supplier_id) REFERENCES supplier(id) ON DELETE RESTRICT,
  CONSTRAINT fk_masuk_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT
);

-- 6. Tabel Barang Keluar (Modul 4)
CREATE TABLE IF NOT EXISTS barang_keluar (
  id INT AUTO_INCREMENT PRIMARY KEY,
  no_transaksi VARCHAR(40) NOT NULL UNIQUE,
  tanggal DATE NOT NULL,
  barang_id INT NOT NULL,
  jumlah INT NOT NULL,
  tujuan VARCHAR(150) NOT NULL,
  keterangan TEXT,
  user_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT chk_keluar_jumlah CHECK (jumlah > 0),
  CONSTRAINT fk_keluar_barang FOREIGN KEY (barang_id) REFERENCES barang(id) ON DELETE RESTRICT,
  CONSTRAINT fk_keluar_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT
);

-- 7. Tabel Kartu Stok (Modul 6)
CREATE TABLE IF NOT EXISTS kartu_stok (
  id INT AUTO_INCREMENT PRIMARY KEY,
  tanggal DATE NOT NULL,
  no_transaksi VARCHAR(40) NOT NULL,
  barang_id INT NOT NULL,
  jenis_transaksi ENUM('Masuk', 'Keluar') NOT NULL,
  jumlah_masuk INT NOT NULL DEFAULT 0,
  jumlah_keluar INT NOT NULL DEFAULT 0,
  sisa_stok INT NOT NULL,
  keterangan TEXT,
  user_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_kartu_barang FOREIGN KEY (barang_id) REFERENCES barang(id) ON DELETE RESTRICT,
  CONSTRAINT fk_kartu_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT
);
