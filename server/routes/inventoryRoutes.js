import { Router } from 'express';
import pool from '../config/db.js';
import { requireRole } from '../middleware/auth.js';
import { hashPassword, verifyPassword } from '../../src/utils/authUtils.js';

const router = Router();

const toISODate = (val) => {
  if (!val) return '';
  if (val instanceof Date) return val.toISOString().slice(0, 10);
  return String(val).slice(0, 10);
};

const mapUserRow = (u) => ({
  id: u.id,
  namaLengkap: u.nama_lengkap,
  username: u.username,
  email: u.email,
  role: u.role,
  status: u.status,
  createdAt: toISODate(u.created_at),
});

// === HEALTH CHECK ===
router.get('/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected' });
  } catch (err) {
    res.status(503).json({ status: 'degraded', error: err.message });
  }
});

// === AUTHENTICATION ===
router.post('/auth/login', async (req, res, next) => {
  try {
    const { identifier, password } = req.body;
    const cleanId = String(identifier || '').trim().toLowerCase();
    if (!cleanId || !password) {
      return res.status(400).json({ ok: false, message: 'Username/Email dan password wajib diisi.' });
    }

    const [rows] = await pool.query(
      'SELECT * FROM users WHERE LOWER(username) = ? OR LOWER(email) = ? LIMIT 1',
      [cleanId, cleanId]
    );
    const user = rows[0];
    if (!user || !verifyPassword(password, user.password_hash)) {
      return res.status(401).json({
        ok: false,
        message: 'Username/Email atau password salah. Silakan periksa kembali.',
      });
    }
    if (user.status !== 'Aktif') {
      return res.status(403).json({
        ok: false,
        message: 'Akun Anda sedang dinonaktifkan. Hubungi Admin Toko WABIR.',
      });
    }

    res.json({ ok: true, user: mapUserRow(user) });
  } catch (err) {
    next(err);
  }
});

router.post('/auth/verify-reset', async (req, res, next) => {
  try {
    const { identifier, namaLengkap } = req.body;
    const cleanId = String(identifier || '').trim().toLowerCase();
    const cleanName = String(namaLengkap || '').trim().toLowerCase();
    if (!cleanId || !cleanName) {
      return res.status(400).json({ ok: false, message: 'Username/Email dan Nama Lengkap wajib diisi.' });
    }

    const [rows] = await pool.query(
      'SELECT * FROM users WHERE (LOWER(username) = ? OR LOWER(email) = ?) AND LOWER(nama_lengkap) = ? LIMIT 1',
      [cleanId, cleanId, cleanName]
    );
    const user = rows[0];
    if (!user) {
      return res.status(404).json({
        ok: false,
        message: 'Data akun tidak ditemukan. Pastikan Username/Email dan Nama Lengkap sesuai.',
      });
    }
    if (user.status !== 'Aktif') {
      return res.status(403).json({
        ok: false,
        message: 'Akun berstatus Nonaktif dan tidak dapat mereset password. Hubungi Admin.',
      });
    }

    res.json({
      ok: true,
      user: {
        username: user.username,
        email: user.email,
        namaLengkap: user.nama_lengkap,
        role: user.role,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.post('/auth/reset-password', async (req, res, next) => {
  try {
    const { identifier, namaLengkap, newPassword } = req.body;
    const cleanId = String(identifier || '').trim().toLowerCase();
    const cleanName = String(namaLengkap || '').trim().toLowerCase();
    if (!newPassword || newPassword.length < 5) {
      return res.status(400).json({ ok: false, message: 'Password baru minimal terdiri dari 5 karakter.' });
    }

    const [rows] = await pool.query(
      'SELECT * FROM users WHERE (LOWER(username) = ? OR LOWER(email) = ?) AND LOWER(nama_lengkap) = ? LIMIT 1',
      [cleanId, cleanId, cleanName]
    );
    const user = rows[0];
    if (!user) {
      return res.status(404).json({ ok: false, message: 'Data akun tidak ditemukan.' });
    }
    if (user.status !== 'Aktif') {
      return res.status(403).json({ ok: false, message: 'Akun berstatus Nonaktif.' });
    }

    await pool.query('UPDATE users SET password_hash = ? WHERE id = ?', [
      hashPassword(newPassword),
      user.id,
    ]);
    res.json({
      ok: true,
      message: `Password untuk akun @${user.username} berhasil diperbarui. Silakan login dengan password baru.`,
    });
  } catch (err) {
    next(err);
  }
});

// === MANAJEMEN PENGGUNA (KHUSUS ADMIN) ===
router.get('/users', requireRole('Admin'), async (_req, res, next) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, nama_lengkap, username, email, role, status, created_at FROM users ORDER BY id DESC'
    );
    res.json({ ok: true, data: rows.map(mapUserRow) });
  } catch (err) {
    next(err);
  }
});

router.post('/users', requireRole('Admin'), async (req, res, next) => {
  try {
    const { namaLengkap, username, email, password, role, status } = req.body;
    const cleanUser = String(username || '').trim();
    const cleanEmail = String(email || '').trim().toLowerCase();
    const [dup] = await pool.query(
      'SELECT id FROM users WHERE LOWER(username) = ? OR LOWER(email) = ? LIMIT 1',
      [cleanUser.toLowerCase(), cleanEmail]
    );
    if (dup.length > 0) {
      return res.status(400).json({ ok: false, message: 'Username atau Email sudah digunakan.' });
    }

    const [result] = await pool.query(
      'INSERT INTO users (nama_lengkap, username, email, password_hash, role, status) VALUES (?, ?, ?, ?, ?, ?)',
      [String(namaLengkap).trim(), cleanUser, cleanEmail, hashPassword(password), role, status || 'Aktif']
    );
    const [[created]] = await pool.query(
      'SELECT id, nama_lengkap, username, email, role, status, created_at FROM users WHERE id = ?',
      [result.insertId]
    );
    res.status(201).json({ ok: true, data: mapUserRow(created) });
  } catch (err) {
    next(err);
  }
});

router.put('/users/:id', requireRole('Admin'), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const { namaLengkap, username, email, password, role, status } = req.body;
    const cleanUser = String(username || '').trim();
    const cleanEmail = String(email || '').trim().toLowerCase();

    const [dup] = await pool.query(
      'SELECT id FROM users WHERE id <> ? AND (LOWER(username) = ? OR LOWER(email) = ?) LIMIT 1',
      [id, cleanUser.toLowerCase(), cleanEmail]
    );
    if (dup.length > 0) {
      return res.status(400).json({ ok: false, message: 'Username atau Email sudah digunakan.' });
    }

    const [[target]] = await pool.query('SELECT * FROM users WHERE id = ?', [id]);
    if (!target) return res.status(404).json({ ok: false, message: 'Pengguna tidak ditemukan.' });

    if (target.role === 'Admin' && (role !== 'Admin' || status !== 'Aktif')) {
      const [[{ cnt }]] = await pool.query(
        "SELECT COUNT(*) AS cnt FROM users WHERE id <> ? AND role = 'Admin' AND status = 'Aktif'",
        [id]
      );
      if (cnt === 0) {
        return res.status(400).json({ ok: false, message: 'Minimal harus terdapat satu akun Admin yang aktif.' });
      }
    }

    const nextHash = password ? hashPassword(password) : target.password_hash;
    await pool.query(
      'UPDATE users SET nama_lengkap = ?, username = ?, email = ?, password_hash = ?, role = ?, status = ? WHERE id = ?',
      [String(namaLengkap).trim(), cleanUser, cleanEmail, nextHash, role, status, id]
    );
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.patch('/users/:id/toggle-status', requireRole('Admin'), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const actorId = Number(req.headers['x-user-id']);
    if (actorId === id) {
      return res.status(400).json({ ok: false, message: 'Anda tidak dapat menonaktifkan akun yang sedang login.' });
    }
    const [[target]] = await pool.query('SELECT * FROM users WHERE id = ?', [id]);
    if (!target) return res.status(404).json({ ok: false, message: 'Pengguna tidak ditemukan.' });

    const nextStatus = target.status === 'Aktif' ? 'Nonaktif' : 'Aktif';
    if (target.role === 'Admin' && nextStatus === 'Nonaktif') {
      const [[{ cnt }]] = await pool.query(
        "SELECT COUNT(*) AS cnt FROM users WHERE id <> ? AND role = 'Admin' AND status = 'Aktif'",
        [id]
      );
      if (cnt === 0) {
        return res.status(400).json({ ok: false, message: 'Minimal harus terdapat satu akun Admin yang aktif.' });
      }
    }

    await pool.query('UPDATE users SET status = ? WHERE id = ?', [nextStatus, id]);
    res.json({ ok: true, status: nextStatus });
  } catch (err) {
    next(err);
  }
});

router.delete('/users/:id', requireRole('Admin'), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const actorId = Number(req.headers['x-user-id']);
    if (actorId === id) {
      return res.status(400).json({ ok: false, message: 'Anda tidak dapat menghapus akun yang sedang digunakan login.' });
    }
    const [[target]] = await pool.query('SELECT * FROM users WHERE id = ?', [id]);
    if (!target) return res.status(404).json({ ok: false, message: 'Pengguna tidak ditemukan.' });

    if (target.role === 'Admin') {
      const [[{ cnt }]] = await pool.query("SELECT COUNT(*) AS cnt FROM users WHERE id <> ? AND role = 'Admin'", [id]);
      if (cnt === 0) {
        return res.status(400).json({ ok: false, message: 'Minimal harus tersisa satu pengguna Admin di sistem.' });
      }
    }

    await pool.query('DELETE FROM users WHERE id = ?', [id]);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// === BOOTSTRAP INVENTORY DATA ===
router.get('/bootstrap', requireRole('Admin', 'Petugas', 'Pimpinan'), async (_req, res, next) => {
  try {
    const [kategoriRows] = await pool.query('SELECT * FROM kategori ORDER BY id DESC');
    const [supplierRows] = await pool.query('SELECT * FROM supplier ORDER BY id DESC');
    const [barangRows] = await pool.query('SELECT * FROM barang ORDER BY id DESC');
    const [masukRows] = await pool.query(
      `SELECT bm.*, u.nama_lengkap AS created_by
       FROM barang_masuk bm
       JOIN users u ON u.id = bm.user_id
       ORDER BY bm.tanggal DESC, bm.id DESC`
    );
    const [keluarRows] = await pool.query(
      `SELECT bk.*, u.nama_lengkap AS created_by
       FROM barang_keluar bk
       JOIN users u ON u.id = bk.user_id
       ORDER BY bk.tanggal DESC, bk.id DESC`
    );
    const [kartuRows] = await pool.query(
      `SELECT ks.*, u.nama_lengkap AS created_by
       FROM kartu_stok ks
       JOIN users u ON u.id = ks.user_id
       ORDER BY ks.tanggal ASC, ks.id ASC`
    );

    res.json({
      ok: true,
      data: {
        kategori: kategoriRows.map((k) => ({
          id: k.id,
          kodeKategori: k.kode_kategori,
          namaKategori: k.nama_kategori,
          deskripsi: k.deskripsi || '',
        })),
        supplier: supplierRows.map((s) => ({
          id: s.id,
          kodeSupplier: s.kode_supplier,
          namaSupplier: s.nama_supplier,
          telepon: s.telepon,
          alamat: s.alamat,
        })),
        barang: barangRows.map((b) => ({
          id: b.id,
          kodeBarang: b.kode_barang,
          namaBarang: b.nama_barang,
          kategoriId: b.kategori_id,
          satuan: b.satuan,
          hargaBeli: Number(b.harga_beli),
          hargaJual: Number(b.harga_jual),
          stok: Number(b.stok),
          stokMinimum: Number(b.stok_minimum),
          lokasiRak: b.lokasi_rak || '-',
          deskripsi: b.deskripsi || '',
        })),
        barangMasuk: masukRows.map((m) => ({
          id: m.id,
          noTransaksi: m.no_transaksi,
          tanggal: toISODate(m.tanggal),
          barangId: m.barang_id,
          supplierId: m.supplier_id,
          jumlah: Number(m.jumlah),
          keterangan: m.keterangan || '',
          createdBy: m.created_by,
        })),
        barangKeluar: keluarRows.map((k) => ({
          id: k.id,
          noTransaksi: k.no_transaksi,
          tanggal: toISODate(k.tanggal),
          barangId: k.barang_id,
          jumlah: Number(k.jumlah),
          tujuan: k.tujuan,
          keterangan: k.keterangan || '',
          createdBy: k.created_by,
        })),
        kartuStok: kartuRows.map((ks) => ({
          id: ks.id,
          tanggal: toISODate(ks.tanggal),
          noTransaksi: ks.no_transaksi,
          barangId: ks.barang_id,
          jenisTransaksi: ks.jenis_transaksi,
          jumlahMasuk: Number(ks.jumlah_masuk),
          jumlahKeluar: Number(ks.jumlah_keluar),
          sisaStok: Number(ks.sisa_stok),
          keterangan: ks.keterangan || '',
          createdBy: ks.created_by,
        })),
      },
    });
  } catch (err) {
    next(err);
  }
});

// === MASTER BARANG ===
router.post('/barang', requireRole('Admin'), async (req, res, next) => {
  try {
    const { kodeBarang, namaBarang, kategoriId, satuan, hargaBeli, hargaJual, stokMinimum, lokasiRak, deskripsi } = req.body;
    const cleanCode = String(kodeBarang || '').trim().toUpperCase();
    const [dup] = await pool.query('SELECT id FROM barang WHERE UPPER(kode_barang) = ? LIMIT 1', [cleanCode]);
    if (dup.length > 0) {
      return res.status(400).json({ ok: false, message: `Kode barang "${cleanCode}" sudah terdaftar.` });
    }
    await pool.query(
      `INSERT INTO barang (kode_barang, nama_barang, kategori_id, satuan, harga_beli, harga_jual, stok, stok_minimum, lokasi_rak, deskripsi)
       VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?, ?)`,
      [cleanCode, String(namaBarang).trim(), Number(kategoriId), String(satuan).trim(), Number(hargaBeli || 0), Number(hargaJual || 0), Number(stokMinimum ?? 5), lokasiRak?.trim() || '-', deskripsi?.trim() || '']
    );
    res.status(201).json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.put('/barang/:id', requireRole('Admin'), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const { kodeBarang, namaBarang, kategoriId, satuan, hargaBeli, hargaJual, stokMinimum, lokasiRak, deskripsi } = req.body;
    const cleanCode = String(kodeBarang || '').trim().toUpperCase();
    const [dup] = await pool.query('SELECT id FROM barang WHERE id <> ? AND UPPER(kode_barang) = ? LIMIT 1', [id, cleanCode]);
    if (dup.length > 0) {
      return res.status(400).json({ ok: false, message: `Kode barang "${cleanCode}" sudah digunakan barang lain.` });
    }
    await pool.query(
      `UPDATE barang SET kode_barang = ?, nama_barang = ?, kategori_id = ?, satuan = ?, harga_beli = ?, harga_jual = ?, stok_minimum = ?, lokasi_rak = ?, deskripsi = ? WHERE id = ?`,
      [cleanCode, String(namaBarang).trim(), Number(kategoriId), String(satuan).trim(), Number(hargaBeli || 0), Number(hargaJual || 0), Number(stokMinimum ?? 5), lokasiRak?.trim() || '-', deskripsi?.trim() || '', id]
    );
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.patch('/barang/:id/min-stock', requireRole('Admin', 'Petugas'), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const minVal = Number(req.body.stokMinimum);
    if (Number.isNaN(minVal) || minVal < 0) {
      return res.status(400).json({ ok: false, message: 'Batas minimum stok harus berupa angka >= 0.' });
    }
    await pool.query('UPDATE barang SET stok_minimum = ? WHERE id = ?', [minVal, id]);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.delete('/barang/:id', requireRole('Admin'), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const [[{ cnt }]] = await pool.query('SELECT COUNT(*) AS cnt FROM kartu_stok WHERE barang_id = ?', [id]);
    if (cnt > 0) {
      return res.status(400).json({
        ok: false,
        message: 'Barang tidak dapat dihapus karena sudah memiliki riwayat transaksi pada sistem & kartu stok.',
      });
    }
    await pool.query('DELETE FROM barang WHERE id = ?', [id]);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// === MASTER KATEGORI ===
router.post('/kategori', requireRole('Admin'), async (req, res, next) => {
  try {
    const cleanKode = String(req.body.kodeKategori || '').trim().toUpperCase();
    const cleanNama = String(req.body.namaKategori || '').trim();
    const [dup] = await pool.query(
      'SELECT id FROM kategori WHERE UPPER(kode_kategori) = ? OR LOWER(nama_kategori) = ? LIMIT 1',
      [cleanKode, cleanNama.toLowerCase()]
    );
    if (dup.length > 0) {
      return res.status(400).json({ ok: false, message: 'Kode atau nama kategori sudah terdaftar.' });
    }
    await pool.query('INSERT INTO kategori (kode_kategori, nama_kategori, deskripsi) VALUES (?, ?, ?)', [
      cleanKode,
      cleanNama,
      req.body.deskripsi?.trim() || '',
    ]);
    res.status(201).json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.put('/kategori/:id', requireRole('Admin'), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const cleanKode = String(req.body.kodeKategori || '').trim().toUpperCase();
    const cleanNama = String(req.body.namaKategori || '').trim();
    const [dup] = await pool.query(
      'SELECT id FROM kategori WHERE id <> ? AND (UPPER(kode_kategori) = ? OR LOWER(nama_kategori) = ?) LIMIT 1',
      [id, cleanKode, cleanNama.toLowerCase()]
    );
    if (dup.length > 0) {
      return res.status(400).json({ ok: false, message: 'Kode atau nama kategori sudah digunakan.' });
    }
    await pool.query('UPDATE kategori SET kode_kategori = ?, nama_kategori = ?, deskripsi = ? WHERE id = ?', [
      cleanKode,
      cleanNama,
      req.body.deskripsi?.trim() || '',
      id,
    ]);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.delete('/kategori/:id', requireRole('Admin'), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const [[{ cnt }]] = await pool.query('SELECT COUNT(*) AS cnt FROM barang WHERE kategori_id = ?', [id]);
    if (cnt > 0) {
      return res.status(400).json({
        ok: false,
        message: 'Kategori tidak dapat dihapus karena masih digunakan oleh data barang.',
      });
    }
    await pool.query('DELETE FROM kategori WHERE id = ?', [id]);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// === MASTER SUPPLIER ===
router.post('/supplier', requireRole('Admin'), async (req, res, next) => {
  try {
    const cleanKode = String(req.body.kodeSupplier || '').trim().toUpperCase();
    const [dup] = await pool.query('SELECT id FROM supplier WHERE UPPER(kode_supplier) = ? LIMIT 1', [cleanKode]);
    if (dup.length > 0) {
      return res.status(400).json({ ok: false, message: `Kode supplier "${cleanKode}" sudah terdaftar.` });
    }
    await pool.query('INSERT INTO supplier (kode_supplier, nama_supplier, telepon, alamat) VALUES (?, ?, ?, ?)', [
      cleanKode,
      String(req.body.namaSupplier).trim(),
      String(req.body.telepon).trim(),
      String(req.body.alamat).trim(),
    ]);
    res.status(201).json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.put('/supplier/:id', requireRole('Admin'), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const cleanKode = String(req.body.kodeSupplier || '').trim().toUpperCase();
    const [dup] = await pool.query('SELECT id FROM supplier WHERE id <> ? AND UPPER(kode_supplier) = ? LIMIT 1', [id, cleanKode]);
    if (dup.length > 0) {
      return res.status(400).json({ ok: false, message: `Kode supplier "${cleanKode}" sudah digunakan.` });
    }
    await pool.query('UPDATE supplier SET kode_supplier = ?, nama_supplier = ?, telepon = ?, alamat = ? WHERE id = ?', [
      cleanKode,
      String(req.body.namaSupplier).trim(),
      String(req.body.telepon).trim(),
      String(req.body.alamat).trim(),
      id,
    ]);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.delete('/supplier/:id', requireRole('Admin'), async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const [[{ cnt }]] = await pool.query('SELECT COUNT(*) AS cnt FROM barang_masuk WHERE supplier_id = ?', [id]);
    if (cnt > 0) {
      return res.status(400).json({
        ok: false,
        message: 'Supplier tidak dapat dihapus karena tercatat pada riwayat transaksi barang masuk.',
      });
    }
    await pool.query('DELETE FROM supplier WHERE id = ?', [id]);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// === TRANSAKSI BARANG MASUK ===
router.post('/barang-masuk', requireRole('Admin', 'Petugas'), async (req, res, next) => {
  const conn = await pool.getConnection();
  try {
    const { noTransaksi, tanggal, barangId, supplierId, jumlah, keterangan } = req.body;
    const userId = Number(req.headers['x-user-id'] || req.body.userId || 1);
    const qty = Number(jumlah);
    if (!barangId || !supplierId || Number.isNaN(qty) || qty <= 0) {
      return res.status(400).json({ ok: false, message: 'Data barang masuk tidak valid.' });
    }

    await conn.beginTransaction();
    const [[item]] = await conn.query('SELECT stok FROM barang WHERE id = ? FOR UPDATE', [Number(barangId)]);
    const [[sup]] = await conn.query('SELECT nama_supplier FROM supplier WHERE id = ?', [Number(supplierId)]);
    if (!item || !sup) {
      await conn.rollback();
      return res.status(404).json({ ok: false, message: 'Barang atau supplier tidak ditemukan.' });
    }

    const newStok = Number(item.stok) + qty;
    await conn.query('UPDATE barang SET stok = ? WHERE id = ?', [newStok, Number(barangId)]);
    await conn.query(
      `INSERT INTO barang_masuk (no_transaksi, tanggal, barang_id, supplier_id, jumlah, keterangan, user_id)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [noTransaksi, tanggal, Number(barangId), Number(supplierId), qty, keterangan || '', userId]
    );
    await conn.query(
      `INSERT INTO kartu_stok (tanggal, no_transaksi, barang_id, jenis_transaksi, jumlah_masuk, jumlah_keluar, sisa_stok, keterangan, user_id)
       VALUES (?, ?, ?, 'Masuk', ?, 0, ?, ?, ?)`,
      [tanggal, noTransaksi, Number(barangId), qty, newStok, `${keterangan || 'Barang masuk'} (${sup.nama_supplier})`, userId]
    );

    await conn.commit();
    res.status(201).json({ ok: true, sisaStok: newStok });
  } catch (err) {
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
});

router.put('/barang-masuk/:id', requireRole('Admin'), async (req, res, next) => {
  const conn = await pool.getConnection();
  try {
    const id = Number(req.params.id);
    const { tanggal, supplierId, jumlah, keterangan } = req.body;
    const qty = Number(jumlah);
    if (Number.isNaN(qty) || qty <= 0) {
      return res.status(400).json({ ok: false, message: 'Jumlah barang masuk harus lebih dari 0.' });
    }

    await conn.beginTransaction();
    const [[existing]] = await conn.query('SELECT * FROM barang_masuk WHERE id = ? FOR UPDATE', [id]);
    if (!existing) {
      await conn.rollback();
      return res.status(404).json({ ok: false, message: 'Transaksi tidak ditemukan.' });
    }

    const [[item]] = await conn.query('SELECT stok FROM barang WHERE id = ? FOR UPDATE', [existing.barang_id]);
    const diff = qty - Number(existing.jumlah);
    const nextStok = Number(item.stok) + diff;
    if (nextStok < 0) {
      await conn.rollback();
      return res.status(400).json({
        ok: false,
        message: 'Edit ditolak: pengurangan jumlah masuk akan menyebabkan stok barang menjadi negatif.',
      });
    }

    const [[sup]] = await conn.query('SELECT nama_supplier FROM supplier WHERE id = ?', [Number(supplierId)]);
    await conn.query('UPDATE barang SET stok = ? WHERE id = ?', [nextStok, existing.barang_id]);
    await conn.query(
      'UPDATE barang_masuk SET tanggal = ?, supplier_id = ?, jumlah = ?, keterangan = ? WHERE id = ?',
      [tanggal, Number(supplierId), qty, keterangan || '', id]
    );
    await conn.query(
      'UPDATE kartu_stok SET tanggal = ?, jumlah_masuk = ?, sisa_stok = ?, keterangan = ? WHERE no_transaksi = ?',
      [tanggal, qty, nextStok, `${keterangan || 'Barang masuk'} (${sup?.nama_supplier || '-'})`, existing.no_transaksi]
    );

    await conn.commit();
    res.json({ ok: true });
  } catch (err) {
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
});

router.delete('/barang-masuk/:id', requireRole('Admin'), async (req, res, next) => {
  const conn = await pool.getConnection();
  try {
    const id = Number(req.params.id);
    await conn.beginTransaction();
    const [[existing]] = await conn.query('SELECT * FROM barang_masuk WHERE id = ? FOR UPDATE', [id]);
    if (!existing) {
      await conn.rollback();
      return res.status(404).json({ ok: false, message: 'Transaksi tidak ditemukan.' });
    }

    const [[item]] = await conn.query('SELECT stok FROM barang WHERE id = ? FOR UPDATE', [existing.barang_id]);
    const nextStok = Number(item.stok) - Number(existing.jumlah);
    if (nextStok < 0) {
      await conn.rollback();
      return res.status(400).json({
        ok: false,
        message: 'Hapus ditolak: penghapusan transaksi masuk ini akan menyebabkan stok barang menjadi negatif.',
      });
    }

    await conn.query('UPDATE barang SET stok = ? WHERE id = ?', [nextStok, existing.barang_id]);
    await conn.query('DELETE FROM kartu_stok WHERE no_transaksi = ?', [existing.no_transaksi]);
    await conn.query('DELETE FROM barang_masuk WHERE id = ?', [id]);

    await conn.commit();
    res.json({ ok: true });
  } catch (err) {
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
});

// === TRANSAKSI BARANG KELUAR ===
router.post('/barang-keluar', requireRole('Admin', 'Petugas'), async (req, res, next) => {
  const conn = await pool.getConnection();
  try {
    const { noTransaksi, tanggal, barangId, jumlah, tujuan, keterangan } = req.body;
    const userId = Number(req.headers['x-user-id'] || req.body.userId || 1);
    const qty = Number(jumlah);
    if (!barangId || Number.isNaN(qty) || qty <= 0 || !tujuan?.trim()) {
      return res.status(400).json({ ok: false, message: 'Data barang keluar tidak valid.' });
    }

    await conn.beginTransaction();
    const [[item]] = await conn.query('SELECT nama_barang, satuan, stok FROM barang WHERE id = ? FOR UPDATE', [Number(barangId)]);
    if (!item) {
      await conn.rollback();
      return res.status(404).json({ ok: false, message: 'Barang tidak ditemukan.' });
    }
    if (Number(item.stok) < qty) {
      await conn.rollback();
      return res.status(400).json({
        ok: false,
        message: `Transaksi ditolak: stok "${item.nama_barang}" tidak mencukupi (tersedia: ${item.stok} ${item.satuan}, diminta: ${qty}).`,
      });
    }

    const newStok = Number(item.stok) - qty;
    await conn.query('UPDATE barang SET stok = ? WHERE id = ?', [newStok, Number(barangId)]);
    await conn.query(
      `INSERT INTO barang_keluar (no_transaksi, tanggal, barang_id, jumlah, tujuan, keterangan, user_id)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [noTransaksi, tanggal, Number(barangId), qty, tujuan.trim(), keterangan || '', userId]
    );
    await conn.query(
      `INSERT INTO kartu_stok (tanggal, no_transaksi, barang_id, jenis_transaksi, jumlah_masuk, jumlah_keluar, sisa_stok, keterangan, user_id)
       VALUES (?, ?, ?, 'Keluar', 0, ?, ?, ?, ?)`,
      [tanggal, noTransaksi, Number(barangId), qty, newStok, keterangan ? `${tujuan.trim()} — ${keterangan}` : tujuan.trim(), userId]
    );

    await conn.commit();
    res.status(201).json({ ok: true, sisaStok: newStok });
  } catch (err) {
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
});

export default router;
