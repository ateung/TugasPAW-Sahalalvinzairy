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
