# Backend Direktori Kuliner

Backend FastAPI untuk aplikasi Direktori Kuliner Sekitar Kampus. Data PostgreSQL diakses melalui SQLAlchemy dan perubahan skema dikelola Alembic.

## Menyiapkan lokal

1. Buat database PostgreSQL kosong bernama `uts_paw_124140167`.
2. Salin `api/.env.example` menjadi `api/.env`, lalu isi `DATABASE_URL` dengan kredensial lokal. Jangan commit `api/.env`.
3. Pasang dependensi dengan `python -m pip install -r api/requirements.txt`.
4. Dari root repo, jalankan migrasi dan data awal:

   ```bash
   python -m alembic -c api/alembic.ini upgrade head
   python -m api.seed
   ```

5. Atur layanan AI pada `api/.env`. Kunci API hanya berada di berkas lokal ini dan jangan di-commit. Contoh konfigurasi penyedia OpenAI-compatible:

   ```dotenv
   LLM_MODE=sungguhan
   LLM_BASE_URL=https://api.example.com/v1
   LLM_MODEL=nama-model-dari-penyedia
   LLM_API_KEY=isi-kunci-lokal
   ```

   Ollama lokal dapat memakai `LLM_BASE_URL=http://localhost:11434/v1`, model `llama3.2`, dan tanpa kunci. Untuk uji UI tanpa layanan eksternal, gunakan `LLM_MODE=tiruan`; `LLM_MOCK_DELAY_SECONDS=1.5` menambahkan jeda tiruan untuk menguji tombol batal.

6. Jalankan API:

   ```bash
   python -m uvicorn api.main:app --reload
   ```

   Swagger UI tersedia di `http://localhost:8000/docs`.

Atur `CORS_ORIGINS` di `api/.env` bila frontend berjalan dari origin lain. Untuk Vite, salin `app/.env.example` menjadi `app/.env.local` dan ubah `VITE_API_URL` bila alamat API berbeda.

## Skema

```mermaid
erDiagram
    KATEGORI ||--o{ ITEM : mengelompokkan
    KATEGORI {
        int id PK
        string nama UK
        string slug UK
    }
    ITEM {
        int id PK
        string judul
        int kategori_id FK
        string alamat
        int harga_rata_rata
        string jam_buka
        datetime dibuat_pada
    }
```

Constraint tambahan membatasi kategori dan judul/alamat agar tidak kosong, serta panjang nama dan nilai harga. Harga disimpan sebagai integer Rupiah.

## Endpoint

- `GET /categories`
- `GET /items` dan `GET /items/{item_id}`
- `POST /items`
- `PUT /items/{item_id}`
- `DELETE /items/{item_id}` (204)

Item yang tidak ditemukan pada GET/PUT/DELETE menghasilkan 404.
