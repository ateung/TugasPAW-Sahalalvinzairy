"use client";

import { useEffect, useRef, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
const MIN_PANJANG = 50;
const MAX_PANJANG = 4700;

export default function Ringkas() {
  const [teks, setTeks] = useState("");
  const [memuat, setMemuat] = useState(false);
  const [status, setStatus] = useState("");
  const [galat, setGalat] = useState("");
  const [hasil, setHasil] = useState("");
  const [kategori, setKategori] = useState("");
  const controllerRef = useRef(null);

  useEffect(() => () => controllerRef.current?.abort(), []);

  async function ringkas(event) {
    event.preventDefault();
    const controller = new AbortController();
    controllerRef.current = controller;
    setMemuat(true);
    setGalat("");
    setStatus("Sedang meminta ringkasan ke AI. Perkiraan waktu: 5–15 detik.");

    try {
      const response = await fetch(`${API_URL}/ringkas`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teks }),
        signal: controller.signal,
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        if (response.status === 422) {
          throw new Error("Teks harus berisi 50 sampai 4.700 karakter.");
        }
        if (response.status === 502) {
          throw new Error("Layanan AI gagal membuat ringkasan valid (502). Coba lagi nanti.");
        }
        throw new Error(data.detail || `Permintaan gagal (${response.status}).`);
      }

      setHasil(data.poin.map((poin, index) => `${index + 1}. ${poin}`).join("\n"));
      setKategori(data.kategori);
      setStatus("Ringkasan selesai. Kamu bisa mengedit hasilnya.");
    } catch (error) {
      if (error.name === "AbortError") {
        setStatus("Permintaan dibatalkan.");
      } else {
        const pesan = error instanceof TypeError
          ? "Tidak dapat menghubungi server FastAPI. Pastikan server aktif, lalu coba lagi."
          : error.message || "Terjadi kesalahan saat meminta ringkasan.";
        setGalat(pesan);
        setStatus("");
      }
    } finally {
      if (controllerRef.current === controller) {
        controllerRef.current = null;
        setMemuat(false);
      }
    }
  }

  function batalkan() {
    controllerRef.current?.abort();
    controllerRef.current = null;
    setMemuat(false);
    setGalat("");
    setStatus("Permintaan dibatalkan.");
  }

  return (
    <main>
      <h1>Ringkas pengumuman</h1>
      <form onSubmit={ringkas}>
        <label htmlFor="teks-pengumuman">Teks pengumuman</label>
        <textarea
          id="teks-pengumuman"
          value={teks}
          onChange={(event) => setTeks(event.target.value)}
          minLength={MIN_PANJANG}
          maxLength={MAX_PANJANG}
          required
          rows={10}
          aria-describedby="petunjuk-teks"
        />
        <p id="petunjuk-teks">
          Masukkan 50–4.700 karakter. {teks.length}/{MAX_PANJANG}
        </p>
        <button type="submit" disabled={memuat || teks.trim().length < MIN_PANJANG}>
          {memuat ? "Merangkum…" : "Ringkas"}
        </button>{" "}
        {memuat && (
          <button type="button" onClick={batalkan}>
            Batalkan
          </button>
        )}
      </form>

      {status && <p role="status" aria-live="polite">{status}</p>}
      {galat && <p role="alert">{galat}</p>}

      {hasil && (
        <section aria-labelledby="judul-hasil">
          <h2 id="judul-hasil">Hasil ringkasan</h2>
          <p><strong>Dibuat AI</strong> · Kategori: {kategori}</p>
          <label htmlFor="hasil-ringkasan">Ringkasan (bisa diedit)</label>
          <textarea
            id="hasil-ringkasan"
            value={hasil}
            onChange={(event) => setHasil(event.target.value)}
            rows={6}
          />
        </section>
      )}
    </main>
  );
}
