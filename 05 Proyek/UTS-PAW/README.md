# Direktori Kuliner Sekitar Kampus

- **Nama:** Sahal Alvin Zairy
- **NIM:** 124140167
- **Kelas:** RA
- **Tema:** Direktori Kuliner Sekitar Kampus
- **Repo:** https://github.com/ateung/uts-paw
- **Frontend:** https://ateung.github.io/uts-paw/

Aplikasi berisi halaman beranda, koleksi, detail tempat kuliner, tambah tempat, statistik, tentang, dan 404. Frontend React memakai `fetch` untuk membaca dan mengubah data melalui FastAPI; data tidak disimpan di `localStorage`.

## Menjalankan secara lokal

Siapkan PostgreSQL, lalu ikuti instruksi di [`api/README.md`](api/README.md). Setelah migrasi dan seed, jalankan dari root repo:

```bash
python -m uvicorn api.main:app --reload
```

Swagger UI: http://localhost:8000/docs

Di terminal lain:

```bash
cd app
npm install
npm run dev
```

Frontend memakai `http://localhost:8000` sebagai API default. Untuk alamat lain, salin `app/.env.example` menjadi `app/.env.local` dan atur `VITE_API_URL`.
