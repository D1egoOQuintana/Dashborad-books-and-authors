'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'

interface Author {
  id: string
  name: string
  email: string
  nationality?: string
  birthYear?: number
  bio?: string
  books: Book[]
}

interface Book {
  id: string
  title: string
  description?: string
  isbn: string
  publishedYear: number
  genre: string
  pages: number
}

interface Stats {
  authorId: string
  authorName: string
  totalBooks: number
  firstBook: {
    title: string
    year: number
  } | null
  latestBook: {
    title: string
    year: number
  } | null
  averagePages: number
  genres: string[]
  longestBook: {
    title: string
    pages: number
  } | null
  shortestBook: {
    title: string
    pages: number
  } | null
}

export default function AuthorDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [author, setAuthor] = useState<Author | null>(null)
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [showBookForm, setShowBookForm] = useState(false)

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    nationality: '',
    birthYear: '',
    bio: '',
  })

  const [bookFormData, setBookFormData] = useState({
    title: '',
    description: '',
    isbn: '',
    publishedYear: '',
    genre: '',
    pages: '',
  })

  useEffect(() => {
    if (params.id) {
      fetchAuthor()
      fetchStats()
    }
  }, [params.id])

  const fetchAuthor = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/authors/${params.id}`)
      const data = await response.json()

      if (data.success) {
        setAuthor(data.data)
        setFormData({
          name: data.data.name,
          email: data.data.email,
          nationality: data.data.nationality || '',
          birthYear: data.data.birthYear?.toString() || '',
          bio: data.data.bio || '',
        })
      } else {
        alert('Autor no encontrado')
        router.push('/')
      }
    } catch (error) {
      console.error('Error al cargar autor:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchStats = async () => {
    try {
      const response = await fetch(`/api/authors/${params.id}/stats`)
      const data = await response.json()

      if (data.success) {
        setStats(data.data)
      }
    } catch (error) {
      console.error('Error al cargar estadísticas:', error)
    }
  }

  const handleUpdateAuthor = async (e: React.FormEvent) => {
    e.preventDefault()

    const payload = {
      name: formData.name,
      email: formData.email,
      nationality: formData.nationality || null,
      birthYear: formData.birthYear ? parseInt(formData.birthYear) : null,
      bio: formData.bio || null,
    }

    try {
      const response = await fetch(`/api/authors/${params.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const data = await response.json()

      if (data.success) {
        alert('Autor actualizado correctamente')
        setEditing(false)
        fetchAuthor()
      } else {
        alert(`Error: ${data.error}`)
      }
    } catch (error) {
      console.error('Error:', error)
      alert('Error al actualizar autor')
    }
  }

  const handleAddBook = async (e: React.FormEvent) => {
    e.preventDefault()

    const payload = {
      title: bookFormData.title,
      description: bookFormData.description || null,
      isbn: bookFormData.isbn,
      publishedYear: parseInt(bookFormData.publishedYear),
      genre: bookFormData.genre,
      pages: parseInt(bookFormData.pages),
      authorId: params.id,
    }

    try {
      const response = await fetch('/api/books', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const data = await response.json()

      if (data.success) {
        alert('Libro agregado correctamente')
        setShowBookForm(false)
        setBookFormData({
          title: '',
          description: '',
          isbn: '',
          publishedYear: '',
          genre: '',
          pages: '',
        })
        fetchAuthor()
        fetchStats()
      } else {
        alert(`Error: ${data.error}`)
      }
    } catch (error) {
      console.error('Error:', error)
      alert('Error al agregar libro')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Cargando...</div>
      </div>
    )
  }

  if (!author) {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              {author.name}
            </h1>
            <p className="text-gray-600">{author.email}</p>
          </div>
          <Link
            href="/"
            className="bg-gray-600 text-white px-6 py-2 rounded-lg hover:bg-gray-700"
          >
            ← Volver
          </Link>
        </div>

        {/* Información del autor */}
        <div className="bg-white p-6 rounded-lg shadow mb-6">
          <div className="flex justify-between items-start mb-4">
            <h2 className="text-2xl font-bold">Información del Autor</h2>
            <button
              onClick={() => setEditing(!editing)}
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
            >
              {editing ? 'Cancelar' : 'Editar'}
            </button>
          </div>

          {editing ? (
            <form onSubmit={handleUpdateAuthor} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nombre *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full border border-gray-300 rounded-lg px-4 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email *
                </label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  className="w-full border border-gray-300 rounded-lg px-4 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nacionalidad
                </label>
                <input
                  type="text"
                  value={formData.nationality}
                  onChange={(e) =>
                    setFormData({ ...formData, nationality: e.target.value })
                  }
                  className="w-full border border-gray-300 rounded-lg px-4 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Año de Nacimiento
                </label>
                <input
                  type="number"
                  value={formData.birthYear}
                  onChange={(e) =>
                    setFormData({ ...formData, birthYear: e.target.value })
                  }
                  className="w-full border border-gray-300 rounded-lg px-4 py-2"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Biografía
                </label>
                <textarea
                  value={formData.bio}
                  onChange={(e) =>
                    setFormData({ ...formData, bio: e.target.value })
                  }
                  rows={3}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2"
                />
              </div>
              <div className="md:col-span-2">
                <button
                  type="submit"
                  className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
                >
                  Actualizar Autor
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-2">
              {author.nationality && (
                <p className="text-gray-700">
                  <strong>Nacionalidad:</strong> {author.nationality}
                </p>
              )}
              {author.birthYear && (
                <p className="text-gray-700">
                  <strong>Año de Nacimiento:</strong> {author.birthYear}
                </p>
              )}
              {author.bio && (
                <p className="text-gray-700">
                  <strong>Biografía:</strong> {author.bio}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Estadísticas */}
        {stats && stats.totalBooks > 0 && (
          <div className="bg-white p-6 rounded-lg shadow mb-6">
            <h2 className="text-2xl font-bold mb-4">📊 Estadísticas</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <div className="text-3xl font-bold text-blue-600">
                  {stats.totalBooks}
                </div>
                <div className="text-gray-600">Libros Publicados</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-green-600">
                  {stats.averagePages}
                </div>
                <div className="text-gray-600">Promedio de Páginas</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-purple-600">
                  {stats.genres.length}
                </div>
                <div className="text-gray-600">Géneros Diferentes</div>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              {stats.firstBook && (
                <div className="border border-gray-200 p-4 rounded">
                  <div className="text-sm text-gray-600 mb-1">Primer Libro</div>
                  <div className="font-bold">{stats.firstBook.title}</div>
                  <div className="text-sm text-gray-500">
                    {stats.firstBook.year}
                  </div>
                </div>
              )}
              {stats.latestBook && (
                <div className="border border-gray-200 p-4 rounded">
                  <div className="text-sm text-gray-600 mb-1">Último Libro</div>
                  <div className="font-bold">{stats.latestBook.title}</div>
                  <div className="text-sm text-gray-500">
                    {stats.latestBook.year}
                  </div>
                </div>
              )}
              {stats.longestBook && (
                <div className="border border-gray-200 p-4 rounded">
                  <div className="text-sm text-gray-600 mb-1">
                    Libro más Largo
                  </div>
                  <div className="font-bold">{stats.longestBook.title}</div>
                  <div className="text-sm text-gray-500">
                    {stats.longestBook.pages} páginas
                  </div>
                </div>
              )}
              {stats.shortestBook && (
                <div className="border border-gray-200 p-4 rounded">
                  <div className="text-sm text-gray-600 mb-1">
                    Libro más Corto
                  </div>
                  <div className="font-bold">{stats.shortestBook.title}</div>
                  <div className="text-sm text-gray-500">
                    {stats.shortestBook.pages} páginas
                  </div>
                </div>
              )}
            </div>

            <div className="mt-4">
              <div className="text-sm text-gray-600 mb-2">Géneros:</div>
              <div className="flex flex-wrap gap-2">
                {stats.genres.map((genre) => (
                  <span
                    key={genre}
                    className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm"
                  >
                    {genre}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Libros */}
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold">📚 Libros</h2>
            <button
              onClick={() => setShowBookForm(!showBookForm)}
              className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
            >
              {showBookForm ? 'Cancelar' : '+ Agregar Libro'}
            </button>
          </div>

          {/* Formulario agregar libro */}
          {showBookForm && (
            <form
              onSubmit={handleAddBook}
              className="mb-6 p-4 border border-gray-200 rounded-lg"
            >
              <h3 className="font-bold mb-4">Nuevo Libro</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Título *
                  </label>
                  <input
                    type="text"
                    required
                    value={bookFormData.title}
                    onChange={(e) =>
                      setBookFormData({ ...bookFormData, title: e.target.value })
                    }
                    className="w-full border border-gray-300 rounded-lg px-4 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    ISBN *
                  </label>
                  <input
                    type="text"
                    required
                    value={bookFormData.isbn}
                    onChange={(e) =>
                      setBookFormData({ ...bookFormData, isbn: e.target.value })
                    }
                    className="w-full border border-gray-300 rounded-lg px-4 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Género *
                  </label>
                  <input
                    type="text"
                    required
                    value={bookFormData.genre}
                    onChange={(e) =>
                      setBookFormData({ ...bookFormData, genre: e.target.value })
                    }
                    className="w-full border border-gray-300 rounded-lg px-4 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Año *
                  </label>
                  <input
                    type="number"
                    required
                    value={bookFormData.publishedYear}
                    onChange={(e) =>
                      setBookFormData({
                        ...bookFormData,
                        publishedYear: e.target.value,
                      })
                    }
                    className="w-full border border-gray-300 rounded-lg px-4 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Páginas *
                  </label>
                  <input
                    type="number"
                    required
                    value={bookFormData.pages}
                    onChange={(e) =>
                      setBookFormData({ ...bookFormData, pages: e.target.value })
                    }
                    className="w-full border border-gray-300 rounded-lg px-4 py-2"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Descripción
                  </label>
                  <textarea
                    value={bookFormData.description}
                    onChange={(e) =>
                      setBookFormData({
                        ...bookFormData,
                        description: e.target.value,
                      })
                    }
                    rows={2}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2"
                  />
                </div>
                <div className="md:col-span-2">
                  <button
                    type="submit"
                    className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700"
                  >
                    Agregar Libro
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* Lista de libros */}
          {author.books.length === 0 ? (
            <p className="text-gray-500 text-center py-8">
              Este autor no tiene libros registrados
            </p>
          ) : (
            <div className="space-y-4">
              {author.books.map((book) => (
                <div
                  key={book.id}
                  className="border border-gray-200 rounded-lg p-4"
                >
                  <h3 className="text-lg font-bold text-gray-900">
                    {book.title}
                  </h3>
                  <div className="flex gap-4 text-sm text-gray-500 mt-2">
                    <span>📚 {book.genre}</span>
                    <span>📅 {book.publishedYear}</span>
                    <span>📄 {book.pages} págs</span>
                    <span>ISBN: {book.isbn}</span>
                  </div>
                  {book.description && (
                    <p className="text-sm text-gray-700 mt-2">
                      {book.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
