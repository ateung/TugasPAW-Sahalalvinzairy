import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, expect, test, vi } from 'vitest'
import App from './App.jsx'

const DATA = [{
  id: 1,
  judul: 'Geprek Kampus',
  kategori: 'Makanan',
  kategori_id: 1,
  alamat: 'Gerbang kampus',
  hargaRataRata: 12000,
  jamBuka: '08.00-21.00',
}]
const CATEGORIES = [
  { id: 1, nama: 'Makanan', slug: 'makanan' },
  { id: 2, nama: 'Minuman', slug: 'minuman' },
]

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn(async (url, options = {}) => {
    if (String(url).endsWith('/categories')) {
      return new Response(JSON.stringify(CATEGORIES), { status: 200 })
    }
    if (String(url).endsWith('/ai/saran-kategori')) {
      return new Response(JSON.stringify({
        kategori_id: 2,
        alasan: 'Nama jus biasanya termasuk minuman.',
        mode: 'ai',
      }), { status: 200 })
    }
    if (options.method === 'POST') {
      const input = JSON.parse(options.body)
      return new Response(JSON.stringify({ ...input, id: 2, kategori: 'Makanan' }), { status: 201 })
    }
    return new Response(JSON.stringify(DATA), { status: 200 })
  }))
})

function buka(path) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
}

test('menampilkan data hasil fetch di halaman koleksi', async () => {
  buka('/koleksi')
  expect(await screen.findByText('Geprek Kampus')).toBeInTheDocument()
  expect(fetch).toHaveBeenCalledWith('http://localhost:8000/items', expect.any(Object))
})

test('form menolak nama tempat kosong', async () => {
  buka('/tambah')
  await userEvent.click(screen.getByRole('button', { name: 'Simpan' }))
  expect(screen.getByRole('alert')).toHaveTextContent('Nama tempat wajib diisi')
})

test('form membuat item melalui endpoint API', async () => {
  buka('/tambah')
  await screen.findByRole('option', { name: 'Makanan' })
  await userEvent.type(screen.getByLabelText('Nama tempat'), 'Kedai Baru')
  await userEvent.selectOptions(screen.getByLabelText('Kategori'), '1')
  await userEvent.type(screen.getByLabelText('Alamat'), 'Jalan Kampus')
  await userEvent.type(screen.getByLabelText('Harga rata-rata (Rp)'), '15000')
  await userEvent.type(screen.getByLabelText('Jam buka'), '09.00-20.00')
  await userEvent.click(screen.getByRole('button', { name: 'Simpan' }))

  expect(await screen.findByText('Kedai Baru')).toBeInTheDocument()
  expect(fetch).toHaveBeenCalledWith('http://localhost:8000/items', expect.objectContaining({ method: 'POST' }))
})

test('halaman koleksi menampilkan galat koneksi API', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ detail: 'API mati' }), { status: 500 })))
  buka('/koleksi')
  expect(await screen.findByRole('alert')).toHaveTextContent('API mati')
})

test('AI menyarankan kategori yang tetap bisa diubah pengguna', async () => {
  buka('/tambah')
  await screen.findByRole('option', { name: 'Makanan' })
  await userEvent.type(screen.getByLabelText('Nama tempat'), 'Jus Kampus')
  await userEvent.type(screen.getByLabelText('Alamat'), 'Gerbang kampus')
  await userEvent.click(screen.getByRole('button', { name: 'Sarankan kategori dengan AI' }))

  expect(await screen.findByText(/Nama jus biasanya termasuk minuman/)).toBeInTheDocument()
  expect(screen.getByLabelText('Kategori')).toHaveValue('2')
  await userEvent.selectOptions(screen.getByLabelText('Kategori'), '1')
  expect(screen.getByLabelText('Kategori')).toHaveValue('1')
  expect(fetch).toHaveBeenCalledWith(
    'http://localhost:8000/ai/saran-kategori',
    expect.objectContaining({ method: 'POST', signal: expect.any(AbortSignal) }),
  )
})

test('tombol Batal membatalkan permintaan saran AI', async () => {
  let signal
  vi.stubGlobal('fetch', vi.fn(async (url, options = {}) => {
    if (String(url).endsWith('/categories')) {
      return new Response(JSON.stringify(CATEGORIES), { status: 200 })
    }
    if (String(url).endsWith('/ai/saran-kategori')) {
      signal = options.signal
      return new Promise((resolve, reject) => {
        signal.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')))
      })
    }
    return new Response(JSON.stringify(DATA), { status: 200 })
  }))
  buka('/tambah')
  await screen.findByRole('option', { name: 'Makanan' })
  await userEvent.type(screen.getByLabelText('Nama tempat'), 'Kedai Kampus')
  await userEvent.type(screen.getByLabelText('Alamat'), 'Gerbang kampus')
  await userEvent.click(screen.getByRole('button', { name: 'Sarankan kategori dengan AI' }))
  await userEvent.click(await screen.findByRole('button', { name: 'Batal' }))

  expect(signal.aborted).toBe(true)
  expect(screen.getByRole('status')).toHaveTextContent('Permintaan saran dibatalkan')
})

test('menampilkan pesan bila FastAPI tidak dapat dijangkau saat meminta saran', async () => {
  vi.stubGlobal('fetch', vi.fn(async (url) => {
    if (String(url).endsWith('/ai/saran-kategori')) throw new TypeError('Failed to fetch')
    if (String(url).endsWith('/categories')) {
      return new Response(JSON.stringify(CATEGORIES), { status: 200 })
    }
    return new Response(JSON.stringify(DATA), { status: 200 })
  }))
  buka('/tambah')
  await screen.findByRole('option', { name: 'Makanan' })
  await userEvent.type(screen.getByLabelText('Nama tempat'), 'Kedai Kampus')
  await userEvent.type(screen.getByLabelText('Alamat'), 'Gerbang kampus')
  await userEvent.click(screen.getByRole('button', { name: 'Sarankan kategori dengan AI' }))

  expect(await screen.findByRole('alert')).toHaveTextContent('Tidak dapat menghubungi API')
})

test('menampilkan pesan provider saat AI membalas 502', async () => {
  vi.stubGlobal('fetch', vi.fn(async (url) => {
    if (String(url).endsWith('/ai/saran-kategori')) {
      return new Response(JSON.stringify({ detail: 'Respons AI tidak sesuai format' }), { status: 502 })
    }
    if (String(url).endsWith('/categories')) {
      return new Response(JSON.stringify(CATEGORIES), { status: 200 })
    }
    return new Response(JSON.stringify(DATA), { status: 200 })
  }))
  buka('/tambah')
  await screen.findByRole('option', { name: 'Makanan' })
  await userEvent.type(screen.getByLabelText('Nama tempat'), 'Kedai Kampus')
  await userEvent.type(screen.getByLabelText('Alamat'), 'Gerbang kampus')
  await userEvent.click(screen.getByRole('button', { name: 'Sarankan kategori dengan AI' }))

  expect(await screen.findByRole('alert')).toHaveTextContent('Respons AI tidak sesuai format')
})
