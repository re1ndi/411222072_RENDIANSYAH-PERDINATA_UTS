import express from 'express';
import mysql from 'mysql2/promise';
import cors from 'cors';

const app = express();
const port = 3000;

// Koneksi ke database MySQL (XAMPP)
const dbConfig = {
  host: 'localhost',
  user: 'root', // default user XAMPP
  password: '', // biasanya kosong di XAMPP
  database: 'nusantara_flix',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

// Gunakan pool agar koneksi lebih efisien
const pool = mysql.createPool(dbConfig);

app.use(cors());
app.use(express.json());

// 🔹 Uji koneksi database (menggunakan pool)
app.get('/test-connection', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT 1 + 1 AS result');
    res.json({ message: 'Koneksi database berhasil!', result: rows[0].result });
  } catch (error) {
    res.status(500).json({ message: 'Koneksi database gagal!', error: error.message });
  }
});

// 🔹 Ambil semua media
app.get('/media', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM media ORDER BY id_media DESC');
    res.status(200).json(rows);
  } catch (error) {
    console.error('Kesalahan Server:', error);
    res.status(500).json({ message: 'Kesalahan Server', error: error.message });
  }
});

// 🔹 Tambah media baru
app.post('/media', async (req, res) => {
  const { judul, tahun_rilis, genre } = req.body;

  // Validasi input sederhana
  if (!judul || !tahun_rilis || !genre) {
    return res.status(400).json({ message: 'Data tidak lengkap. Judul, tahun rilis, dan genre harus diisi.' });
  }

  const tahun = parseInt(tahun_rilis, 10);
  if (Number.isNaN(tahun) || tahun < 1800 || tahun > 9999) {
    return res.status(400).json({ message: 'Tahun rilis tidak valid.' });
  }

  try {
    const [result] = await pool.query(
      'INSERT INTO media (judul, tahun_rilis, genre) VALUES (?, ?, ?)',
      [judul, tahun, genre]
    );

    res.status(201).json({
      message: 'Media berhasil ditambahkan',
      data: {
        id_media: result.insertId,
        judul,
        tahun_rilis: tahun,
        genre
      }
    });
  } catch (error) {
    console.error('Kesalahan Server:', error);
    res.status(500).json({ message: 'Kesalahan Server', error: error.message });
  }
});

// 🔹 Ambil satu media berdasarkan ID
app.get('/media/:id_media', async (req, res) => {
  try {
    const id = parseInt(req.params.id_media, 10);
    if (Number.isNaN(id)) return res.status(400).json({ message: 'ID tidak valid' });

    const [rows] = await pool.query('SELECT * FROM media WHERE id_media = ?', [id]);
    if (rows.length > 0) {
      res.status(200).json(rows[0]);
    } else {
      res.status(404).json({ message: 'Media tidak ditemukan' });
    }
  } catch (error) {
    console.error('Kesalahan Server:', error);
    res.status(500).json({ message: 'Kesalahan Server', error: error.message });
  }
});

// 🔹 Update data media
app.put('/media/:id_media', async (req, res) => {
  const id = parseInt(req.params.id_media, 10);
  const { judul, tahun_rilis, genre } = req.body;

  if (Number.isNaN(id)) return res.status(400).json({ message: 'ID tidak valid' });

  if (!judul || !tahun_rilis || !genre) {
    return res.status(400).json({ message: 'Data tidak lengkap. Judul, tahun rilis, dan genre harus diisi.' });
  }

  const tahun = parseInt(tahun_rilis, 10);
  if (Number.isNaN(tahun) || tahun < 1800 || tahun > 9999) {
    return res.status(400).json({ message: 'Tahun rilis tidak valid.' });
  }

  try {
    const [result] = await pool.query(
      'UPDATE media SET judul = ?, tahun_rilis = ?, genre = ? WHERE id_media = ?',
      [judul, tahun, genre, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Media tidak ditemukan' });
    }

    res.status(200).json({
      message: 'Data media berhasil diperbarui',
      data: { id_media: id, judul, tahun_rilis: tahun, genre }
    });
  } catch (error) {
    console.error('Kesalahan Server:', error);
    res.status(500).json({ message: 'Kesalahan Server', error: error.message });
  }
});

// 🔹 Hapus media
app.delete('/media/:id_media', async (req, res) => {
  const id = parseInt(req.params.id_media, 10);
  if (Number.isNaN(id)) return res.status(400).json({ message: 'ID tidak valid' });

  try {
    const [result] = await pool.query('DELETE FROM media WHERE id_media = ?', [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Media tidak ditemukan' });
    }

    res.status(204).send(); // Success, no content to return
  } catch (error) {
    console.error('Kesalahan Server:', error);
    res.status(500).json({ message: 'Kesalahan Server', error: error.message });
  }
});

// Jalankan server
app.listen(port, () => {
  console.log(`✅ Server berjalan di http://localhost:${port}`);
});
