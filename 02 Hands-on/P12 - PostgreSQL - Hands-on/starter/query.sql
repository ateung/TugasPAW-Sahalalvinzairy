-- P12 Bagian 1 — NIM 124140167
-- Jalankan perintah berikut dari folder starter/ di terminal:
-- psql -d postgres -c "CREATE DATABASE krs_124140167;"
-- psql -d krs_124140167 -f schema.sql
-- psql -d krs_124140167 -f seed.sql
-- psql -d krs_124140167 -f query.sql

-- 2. Tambahkan mahasiswa. ON CONFLICT membuat query aman dijalankan ulang.
INSERT INTO mahasiswa (nim, nama)
VALUES ('124140167', 'Sahal Alvin Zairy')
ON CONFLICT (nim) DO NOTHING;

-- Kecerdasan Buatan belum ada di seed.sql, jadi tambahkan jika belum tersedia.
INSERT INTO matkul (kode, nama, sks)
VALUES ('IF25-21030', 'Kecerdasan Buatan', 3)
ON CONFLICT (kode) DO NOTHING;

-- Ambil tiga mata kuliah semester 3:
-- IF25-21030 Kecerdasan Buatan
-- IF25-21020 Jaringan Komputer
-- IF25-22014 Pengembangan Aplikasi Web
INSERT INTO krs (mahasiswa_id, matkul_id, semester)
SELECT mahasiswa.id, matkul.id, 3
FROM mahasiswa
JOIN matkul
  ON matkul.kode IN ('IF25-21030', 'IF25-21020', 'IF25-22014')
WHERE mahasiswa.nim = '124140167'
ON CONFLICT (mahasiswa_id, matkul_id, semester) DO NOTHING;

-- 3. KRS lengkap semester 3, dengan JOIN ketiga tabel.
SELECT
  mahasiswa.nim,
  mahasiswa.nama AS nama_mahasiswa,
  krs.semester,
  matkul.kode AS kode_matkul,
  matkul.nama AS nama_matkul,
  matkul.sks
FROM krs
JOIN mahasiswa ON mahasiswa.id = krs.mahasiswa_id
JOIN matkul ON matkul.id = krs.matkul_id
WHERE krs.semester = 3
ORDER BY mahasiswa.nim, matkul.kode;

-- 4. Total SKS yang diambil tiap mahasiswa, hanya yang totalnya di atas 6.
SELECT
  mahasiswa.nim,
  mahasiswa.nama,
  SUM(matkul.sks) AS total_sks
FROM mahasiswa
JOIN krs ON krs.mahasiswa_id = mahasiswa.id
JOIN matkul ON matkul.id = krs.matkul_id
GROUP BY mahasiswa.id, mahasiswa.nim, mahasiswa.nama
HAVING SUM(matkul.sks) > 6
ORDER BY total_sks DESC, mahasiswa.nim;
