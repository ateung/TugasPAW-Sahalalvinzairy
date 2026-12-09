import { useEffect, useState } from 'react'
import { KoleksiContext } from './koleksiContext.js'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

async function bacaRespons(response) {
  const body = await response.json().catch(() => ({}))
  if (!response.ok) {
    const detail = Array.isArray(body.detail)
      ? body.detail.map((item) => item.msg).join(', ')
      : body.detail
    throw new Error(detail || `Permintaan gagal (${response.status})`)
  }
  return body
}

export function KoleksiProvider({ children }) {
  const [items, setItems] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const controller = new AbortController()

    async function muat() {
      try {
        const options = { signal: controller.signal }
        const [itemsResponse, categoriesResponse] = await Promise.all([
          fetch(`${API_URL}/items`, options),
          fetch(`${API_URL}/categories`, options),
        ])
        const [itemsData, categoriesData] = await Promise.all([
          bacaRespons(itemsResponse),
          bacaRespons(categoriesResponse),
        ])
        setItems(itemsData)
        setCategories(categoriesData)
      } catch (err) {
        if (err.name !== 'AbortError') setError(err.message)
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    muat()
    return () => controller.abort()
  }, [])

  const tambah = async (item) => {
    const response = await fetch(`${API_URL}/items`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(item),
    })
    const created = await bacaRespons(response)
    setItems((lama) => [...lama, created])
    return created
  }

  const hapus = async (id) => {
    const response = await fetch(`${API_URL}/items/${id}`, { method: 'DELETE' })
    if (!response.ok) await bacaRespons(response)
    setItems((lama) => lama.filter((item) => String(item.id) !== String(id)))
  }

  return (
    <KoleksiContext.Provider
      value={{ items, categories, loading, error, tambah, hapus }}
    >
      {children}
    </KoleksiContext.Provider>
  )
}
