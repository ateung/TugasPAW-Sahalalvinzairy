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
