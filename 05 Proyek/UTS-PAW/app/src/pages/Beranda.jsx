import { Link } from 'react-router-dom'
import useKoleksi from '../hooks/useKoleksi.js'
import mahasiswa from '../../mahasiswa.json'

export default function Beranda() {
  const { items, categories, loading, error } = useKoleksi()

  return (
    <section>
      <p>Direktori Kuliner Sekitar Kampus</p>
      <h1>Temukan kuliner favoritmu</h1>
      <p>Tema: {mahasiswa.tema}</p>
      {loading ? (
        <p role="status">Memuat ringkasan…</p>
      ) : error ? (
        <p role="alert">Gagal memuat data: {error}</p>
      ) : (
        <p>Ada {items.length} tempat kuliner dalam {categories.length} kategori.</p>
      )}
      <Link to="/koleksi">Jelajahi koleksi kuliner</Link>
    </section>
  )
}
