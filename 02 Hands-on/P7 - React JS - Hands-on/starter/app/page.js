"use client";

import { useEffect, useState } from "react";
import KartuMatkul from "../components/KartuMatkul";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
const FORM_KOSONG = { kode: "", nama: "", sks: "3" };
const FIELD_NAMES = ["kode", "nama", "sks"];

export default function Beranda() {
  const [matkul, setMatkul] = useState([]);
  const [form, setForm] = useState(FORM_KOSONG);
  const [fieldErrors, setFieldErrors] = useState({});
  const [pesan, setPesan] = useState("");
  const [galat, setGalat] = useState("");
  const [memuat, setMemuat] = useState(true);
  const [mengirim, setMengirim] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function muatMatkul() {
      try {
        const response = await fetch(`${API_URL}/matkul`, { signal: controller.signal });
        if (!response.ok) throw new Error(`Gagal memuat data (${response.status})`);
        setMatkul(await response.json());
      } catch (error) {
        if (error.name !== "AbortError") setGalat(error.message);
      } finally {
        if (!controller.signal.aborted) setMemuat(false);
      }
    }

    muatMatkul();
    return () => controller.abort();
  }, []);

  function ubahForm(event) {
    const { name, value } = event.target;
    setForm((sebelumnya) => ({ ...sebelumnya, [name]: value }));
    setFieldErrors((sebelumnya) => ({ ...sebelumnya, [name]: "" }));
    setGalat("");
    setPesan("");
  }

  async function tambahMatkul(event) {
    event.preventDefault();
    setMengirim(true);
    setFieldErrors({});
    setGalat("");
    setPesan("");

    try {
      const response = await fetch(`${API_URL}/matkul`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, sks: Number(form.sks) }),
      });
      const body = await response.json().catch(() => ({}));

      if (response.status === 422 && Array.isArray(body.detail)) {
        const errors = {};
        for (const item of body.detail) {
          const field = item.loc?.at(-1);
          if (FIELD_NAMES.includes(field)) errors[field] = item.msg;
        }
        setFieldErrors(errors);
        if (Object.keys(errors).length === 0) setGalat(body.detail[0]?.msg ?? "Data tidak valid");
        return;
      }

      if (!response.ok) {
        setGalat(typeof body.detail === "string" ? body.detail : `Permintaan gagal (${response.status})`);
        return;
      }

      setMatkul((sebelumnya) => [...sebelumnya, body]);
      setPesan(`Mata kuliah ${body.nama} berhasil ditambahkan.`);
      setForm(FORM_KOSONG);
    } catch {
      setGalat("Tidak dapat terhubung ke API. Pastikan FastAPI sedang berjalan.");
    } finally {
      setMengirim(false);
    }
  }

  return (
    <main className="krs">
      <header>
        <p className="eyebrow">PORTAL AKADEMIK</p>
        <h1>Mata kuliah</h1>
        <p>Data dimuat dari API FastAPI.</p>
      </header>

      <section aria-labelledby="daftar-heading">
        <h2 id="daftar-heading">Daftar mata kuliah</h2>
        {memuat && <p role="status">Memuat mata kuliah…</p>}
        {galat && <p className="pesan-error" role="alert">{galat}</p>}
        {!memuat && !galat && matkul.length === 0 && <p>Belum ada mata kuliah.</p>}
        <div className="daftar-matkul">
          {matkul.map((item) => <KartuMatkul key={item.kode} {...item} />)}
        </div>
      </section>

      <section className="form-panel" aria-labelledby="form-heading">
        <h2 id="form-heading">Tambah mata kuliah</h2>
        <form onSubmit={tambahMatkul} noValidate>
          <label htmlFor="kode">Kode</label>
          <input
            id="kode"
            name="kode"
            value={form.kode}
            onChange={ubahForm}
            aria-invalid={Boolean(fieldErrors.kode)}
            aria-describedby={fieldErrors.kode ? "kode-error" : undefined}
            placeholder="IF25-22014"
            required
          />
          {fieldErrors.kode && <p className="pesan-error" id="kode-error" role="alert">{fieldErrors.kode}</p>}

          <label htmlFor="nama">Nama</label>
          <input
            id="nama"
            name="nama"
            value={form.nama}
            onChange={ubahForm}
            aria-invalid={Boolean(fieldErrors.nama)}
            aria-describedby={fieldErrors.nama ? "nama-error" : undefined}
            placeholder="Nama mata kuliah"
            required
          />
          {fieldErrors.nama && <p className="pesan-error" id="nama-error" role="alert">{fieldErrors.nama}</p>}

          <label htmlFor="sks">SKS</label>
          <input
            id="sks"
            name="sks"
            type="number"
            value={form.sks}
            onChange={ubahForm}
            aria-invalid={Boolean(fieldErrors.sks)}
            aria-describedby={fieldErrors.sks ? "sks-error" : undefined}
            required
          />
          {fieldErrors.sks && <p className="pesan-error" id="sks-error" role="alert">{fieldErrors.sks}</p>}

          {galat && <p className="pesan-error" role="alert">{galat}</p>}
          {pesan && <p className="pesan-sukses" role="status">{pesan}</p>}
          <button type="submit" disabled={mengirim}>
            {mengirim ? "Mengirim…" : "Tambah"}
          </button>
        </form>
      </section>
    </main>
  );
}
