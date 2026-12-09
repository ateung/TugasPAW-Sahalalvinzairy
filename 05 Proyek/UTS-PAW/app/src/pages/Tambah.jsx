import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import useKoleksi from '../hooks/useKoleksi.js'
import './Tambah.css'

const AWAL = { judul: '', kategori_id: '', alamat: '', hargaRataRata: '', jamBuka: '' }
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export default function Tambah() {
  const { categories, loading, tambah } = useKoleksi()
  const navigate = useNavigate()
  const [form, setForm] = useState(AWAL)
  const [galat, setGalat] = useState('')
  const [mengirim, setMengirim] = useState(false)
  const [memintaSaran, setMemintaSaran] = useState(false)
  const [saran, setSaran] = useState(null)
  const [statusSaran, setStatusSaran] = useState('')
  const [galatSaran, setGalatSaran] = useState('')
  const saranController = useRef(null)

  useEffect(() => () => saranController.current?.abort(), [])

  const ubah = (e) => {
    const { name, value } = e.target
    setForm((lama) => ({ ...lama, [name]: value }))
    if (name === 'judul' || name === 'alamat') setSaran(null)
  }

  const sarankanKategori = async () => {
    const controller = new AbortController()
    saranController.current = controller
    setMemintaSaran(true)
    setGalatSaran('')
    setStatusSaran('AI sedang menilai nama dan alamat. Biasanya 5–15 detik.')

    try {
      const response = await fetch(`${API_URL}/ai/saran-kategori`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ judul: form.judul, alamat: form.alamat }),
        signal: controller.signal,
      })
      const body = await response.json().catch(() => ({}))
      if (!response.ok) {
        const detail = Array.isArray(body.detail)
          ? body.detail.map((item) => item.msg).join(', ')
          : body.detail
        throw new Error(detail || `Saran AI gagal (${response.status}). Coba lagi.`)
      }

      const kategori = categories.find((item) => item.id === body.kategori_id)
      if (!kategori) throw new Error('AI memberi kategori yang tidak tersedia. Coba lagi.')
      setForm((lama) => ({ ...lama, kategori_id: String(kategori.id) }))
      setSaran({ kategori: kategori.nama, alasan: body.alasan, mode: body.mode })
      setStatusSaran('Saran diterapkan ke pilihan kategori. Kamu masih bisa mengubahnya.')
    } catch (err) {
      if (err.name === 'AbortError') {
        setStatusSaran('Permintaan saran dibatalkan.')
      } else {
        const pesan = err instanceof TypeError
          ? 'Tidak dapat menghubungi API. Pastikan FastAPI aktif, lalu coba lagi.'
          : err.message
        setGalatSaran(pesan)
        setStatusSaran('')
      }
    } finally {
      if (saranController.current === controller) {
        saranController.current = null
        setMemintaSaran(false)
      }
    }
  }

  const batalkanSaran = () => {
    saranController.current?.abort()
    saranController.current = null
    setMemintaSaran(false)
    setGalatSaran('')
    setStatusSaran('Permintaan saran dibatalkan.')
  }

  const simpan = async (e) => {
    e.preventDefault()
    setGalat('')
    if (form.judul.trim().length < 3) {
      setGalat('Nama tempat wajib diisi, minimal 3 karakter.')
      return
    }
    if (!form.kategori_id || !form.alamat.trim() || !form.jamBuka.trim()) {
      setGalat('Kategori, alamat, dan jam buka wajib diisi.')
      return
    }
    if (!Number.isInteger(Number(form.hargaRataRata)) || Number(form.hargaRataRata) < 0) {
      setGalat('Harga rata-rata harus berupa angka nol atau lebih.')
      return
    }

    setMengirim(true)
    try {
      await tambah({
        ...form,
        judul: form.judul.trim(),
        kategori_id: Number(form.kategori_id),
        alamat: form.alamat.trim(),
        hargaRataRata: Number(form.hargaRataRata),
        jamBuka: form.jamBuka.trim(),
      })
      navigate('/koleksi')
    } catch (err) {
      setGalat(err.message)
    } finally {
      setMengirim(false)
    }
  }

  return (
    <form className="formulir" onSubmit={simpan} noValidate>
      <h1>Tambah Tempat Kuliner</h1>

      <label htmlFor="judul">Nama tempat</label>
      <input id="judul" name="judul" value={form.judul} onChange={ubah} required />
      {galat && <p role="alert">{galat}</p>}

      <label htmlFor="kategori_id">Kategori</label>
      <select
        id="kategori_id"
        name="kategori_id"
        value={form.kategori_id}
        onChange={ubah}
        disabled={loading}
        required
      >
        <option value="">Pilih kategori</option>
        {categories.map((kategori) => (
          <option key={kategori.id} value={kategori.id}>{kategori.nama}</option>
        ))}
      </select>

      <label htmlFor="alamat">Alamat</label>
      <input id="alamat" name="alamat" value={form.alamat} onChange={ubah} required />

      <div className="saran-ai">
        <button
          type="button"
          onClick={sarankanKategori}
          disabled={memintaSaran || categories.length === 0 || form.judul.trim().length < 3 || !form.alamat.trim()}
        >
          {memintaSaran ? 'Meminta saran…' : 'Sarankan kategori dengan AI'}
        </button>
        {memintaSaran && (
          <button type="button" className="tombol-batal" onClick={batalkanSaran}>
            Batal
          </button>
        )}
      </div>
      {statusSaran && <p className="status-ai" role="status">{statusSaran}</p>}
      {galatSaran && <p className="galat-ai" role="alert">{galatSaran}</p>}
      {saran && (
        <p className="hasil-ai">
          <strong>{saran.mode === 'tiruan' ? 'Saran AI (mode tiruan)' : 'Saran AI'}:</strong>{' '}
          {saran.kategori} — {saran.alasan} Pilihan kategori tetap bisa kamu ubah.
        </p>
      )}

      <label htmlFor="hargaRataRata">Harga rata-rata (Rp)</label>
      <input
        id="hargaRataRata"
        name="hargaRataRata"
        type="number"
        min="0"
        step="1000"
        value={form.hargaRataRata}
        onChange={ubah}
        required
      />

      <label htmlFor="jamBuka">Jam buka</label>
      <input id="jamBuka" name="jamBuka" value={form.jamBuka} onChange={ubah} placeholder="08.00-21.00" required />

      <button type="submit" disabled={mengirim || loading || categories.length === 0}>
        {mengirim ? 'Menyimpan…' : 'Simpan'}
      </button>
    </form>
  )
}
