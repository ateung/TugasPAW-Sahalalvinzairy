import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import useKoleksi from '../hooks/useKoleksi.js'

export default function Detail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { items, loading, hapus } = useKoleksi()
  const [galat, setGalat] = useState('')
  const [menghapus, setMenghapus] = useState(false)
  const item = items.find((i) => String(i.id) === id)

  if (loading) return <p role="status">Mengambil data...</p>
  if (!item) {
    return (
      <section>
        <h1>Item tidak ditemukan</h1>
        <Link to="/koleksi">Kembali ke koleksi</Link>
      </section>
    )
  }

  const konfirmasiHapus = async () => {
    if (!window.confirm(`Hapus "${item.judul}"?`)) return
    setMenghapus(true)
    setGalat('')
    try {
      await hapus(item.id)
      navigate('/koleksi')
    } catch (err) {
      setGalat(err.message)
      setMenghapus(false)
    }
  }

  return (
    <section>
      <h1>{item.judul}</h1>
      <dl>
        <dt>Kategori</dt>
        <dd>{item.kategori}</dd>
        <dt>Alamat</dt>
        <dd>{item.alamat}</dd>
        <dt>Harga rata-rata</dt>
        <dd>Rp {Number(item.hargaRataRata).toLocaleString('id-ID')}</dd>
        <dt>Jam buka</dt>
        <dd>{item.jamBuka}</dd>
      </dl>
      {galat && <p role="alert">{galat}</p>}
      <div className="aksi">
        <button type="button" onClick={konfirmasiHapus} disabled={menghapus}>
          {menghapus ? 'Menghapus…' : 'Hapus'}
        </button>
        <Link to="/koleksi">Kembali</Link>
      </div>
    </section>
  )
}
