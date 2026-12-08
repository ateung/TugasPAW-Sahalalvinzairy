# Bagian 1 — Mengenal FastAPI dan Server Pertama

## Menjalankan server

Dari folder `starter/`, instal dependensi dan jalankan FastAPI:

```bash
python -m pip install -r requirements.txt
fastapi dev main.py
```

Buka `http://127.0.0.1:8000/` untuk melihat respons beranda dan `http://127.0.0.1:8000/docs` untuk membuka Swagger UI.

## Uji endpoint beranda

Di `/docs`, buka `GET /`, tekan **Try it out**, lalu **Execute**. Respons yang diharapkan adalah `200 OK` dengan JSON:

```json
{
  "pesan": "API KRS berjalan"
}
```

FastAPI membuat dokumentasi interaktif `/docs` otomatis dari endpoint aplikasi.

## Bagian 2 — Routing: Path dan Query Parameter

Untuk NIM `124140167`, nilai A adalah 7 sehingga batas bawaan `GET /matkul` adalah `5 + A = 12`. Query `sks` menyaring mata kuliah berdasarkan SKS. `GET /matkul/{kode}` mengembalikan 404 dengan pesan `Mata kuliah tidak ditemukan` untuk kode yang tidak terdaftar.

Memasukkan `tiga` ke query integer menghasilkan status `422 Unprocessable Entity`, karena FastAPI tidak dapat mengubah teks itu menjadi bilangan bulat. Uji endpoint sapaan dengan `GET /halo/Sahal`; responsnya:

```json
{
  "pesan": "Halo, Sahal!"
}
```

## Bagian 3 — Request dan Response Model

`MatkulIn` memvalidasi kode dengan pola `IF` + dua digit + `-` + lima digit, nama minimal tiga karakter, dan SKS 1–6. `MatkulOut` memakai aturan field yang sama untuk response.

`POST /matkul` mengembalikan `201 Created`; kode duplikat mengembalikan `409 Conflict`. Empat body yang melanggar validasi menghasilkan `422`, dengan lokasi dan pesan:

| Field | `loc` | `msg` |
|---|---|---|
| Kode (`salah`) | `body.kode` | `String should match pattern '^IF\\d{2}-\\d{5}$'` |
| Nama (`AB`) | `body.nama` | `String should have at least 3 characters` |
| SKS (`0`) | `body.sks` | `Input should be greater than or equal to 1` |
| SKS (`7`) | `body.sks` | `Input should be less than or equal to 6` |

`PUT /matkul/{kode}` memperbarui mata kuliah yang ditemukan dan mengembalikan `404 Not Found` bila kode tidak ada.

## Bagian 4 — CRUD dan integrasi Next.js

Lima endpoint `/matkul` menggunakan list Python sebagai penyimpanan sementara: GET daftar (200), GET detail (200/404), POST (201/409), PUT (200/404), dan DELETE (204/404). CORS mengizinkan origin `http://localhost:3000`.

Jalankan API dan starter P7 di dua terminal. Halaman P7 memuat daftar dari `GET /matkul` dan mengirim formulir ke `POST /matkul`. Jika FastAPI mengembalikan 422, `detail[].msg` ditampilkan di dekat field yang sesuai; jika berhasil, halaman menampilkan konfirmasi dan memperbarui daftar.
