'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

interface Book {
  id: string
  title: string
  description?: string
  isbn: string
  publishedYear: number
  genre: string
  pages: number
  author: {
    id: string
    name: string
    email: string
  }
}

interface Author {
  id: string
  name: string
  email: string
}

export default function BooksPage() {
  const [books, setBooks] = useState<Book[]>([])
  const [authors, setAuthors] = useState<Author[]>([])
  const [genres, setGenres] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [editingBook, setEditingBook] = useState<Book | null>(null)

  // Filtros y búsqueda
  const [search, setSearch] = useState('')
  const [genreFilter, setGenreFilter] = useState('')
  const [authorFilter, setAuthorFilter] = useState('')
  const [sortBy, setSortBy] = useState('createdAt')
  const [order, setOrder] = useState('desc')
  const [page, setPage] = useState(1)
  const [limit] = useState(10)

  // Paginación
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
    hasNext: false,
    hasPrev: false,
  })

  // Formulario
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    isbn: '',
    publishedYear: '',
    genre: '',
    pages: '',
    authorId: '',
  })

  // Cargar autores
  useEffect(() => {
    fetchAuthors()
  }, [])

  // Buscar libros cuando cambien los filtros
  useEffect(() => {
    searchBooks()
  }, [search, genreFilter, authorFilter, sortBy, order, page])

  const fetchAuthors = async () => {
    try {
      const response = await fetch('/api/authors')
      const data = await response.json()
      if (data.success) {
        setAuthors(data.data)
      }
    } catch (error) {
      console.error('Error al cargar autores:', error)
    }
  }

  const searchBooks = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()

      if (search) params.append('search', search)
      if (genreFilter) params.append('genre', genreFilter)
      if (authorFilter) params.append('authorName', authorFilter)
      params.append('page', page.toString())
      params.append('limit', limit.toString())
      params.append('sortBy', sortBy)
      params.append('order', order)

      const response = await fetch(`/api/books/search?${params}`)
      const data = await response.json()

      if (data.success) {
        setBooks(data.data)
        setPagination(data.pagination)

        // Extraer géneros únicos
        const uniqueGenres = [
          ...new Set(data.data.map((book: Book) => book.genre)),
        ]
        setGenres(uniqueGenres as string[])
      }
    } catch (error) {
      console.error('Error al buscar libros:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const payload = {
      title: formData.title,
      description: formData.description || null,
      isbn: formData.isbn,
      publishedYear: parseInt(formData.publishedYear),
      genre: formData.genre,
      pages: parseInt(formData.pages),
      authorId: formData.authorId,
    }

    try {
      const url = editingBook ? `/api/books/${editingBook.id}` : '/api/books'
      const method = editingBook ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const data = await response.json()

      if (data.success) {
        alert(
          editingBook
            ? 'Libro actualizado correctamente'
            : 'Libro creado correctamente'
        )
        setShowForm(false)
        setEditingBook(null)
        setFormData({
          title: '',
          description: '',
          isbn: '',
          publishedYear: '',
          genre: '',
          pages: '',
          authorId: '',
        })
        searchBooks()
      } else {
        alert(`Error: ${data.error}`)
      }
    } catch (error) {
      console.error('Error:', error)
      alert('Error al guardar libro')
    }
  }

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`¿Estás seguro de eliminar el libro "${title}"?`)) return

    try {
      const response = await fetch(`/api/books/${id}`, {
        method: 'DELETE',
      })

      const data = await response.json()

      if (data.success) {
        alert('Libro eliminado correctamente')
        searchBooks()
      } else {
        alert(`Error: ${data.error}`)
      }
    } catch (error) {
      console.error('Error:', error)
      alert('Error al eliminar libro')
    }
  }

  const handleEdit = (book: Book) => {
    setEditingBook(book)
    setFormData({
      title: book.title,
      description: book.description || '',
      isbn: book.isbn,
      publishedYear: book.publishedYear.toString(),
      genre: book.genre,
      pages: book.pages.toString(),
      authorId: book.author.id,
    })
    setShowForm(true)
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              📖 Búsqueda de Libros
            </h1>
            <p className="text-gray-600">
              Encuentra y gestiona libros con filtros avanzados
            </p>
          </div>
          <Link
            href="/"
            className="bg-gray-600 text-white px-6 py-2 rounded-lg hover:bg-gray-700"
          >
            ← Volver al Dashboard
          </Link>
        </div>

        {/* Botón nuevo libro */}
        <div className="mb-6">
          <button
            onClick={() => {
              setShowForm(!showForm)
              setEditingBook(null)
              setFormData({
                title: '',
                description: '',
                isbn: '',
                publishedYear: '',
                genre: '',
                pages: '',
                authorId: '',
              })
            }}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
          >
            {showForm ? 'Cancelar' : '+ Nuevo Libro'}
          </button>
        </div>

        {/* Formulario de crear/editar libro */}
        {showForm && (
          <div className="bg-white p-6 rounded-lg shadow mb-8">
            <h2 className="text-2xl font-bold mb-4">
              {editingBook ? 'Editar Libro' : 'Crear Nuevo Libro'}
            </h2>
            <form
              onSubmit={handleSubmit}
              className="grid grid-cols-1 md:grid-cols-2 gap-4"
            >
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Título *
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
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
                  value={formData.isbn}
                  onChange={(e) =>
                    setFormData({ ...formData, isbn: e.target.value })
                  }
                  className="w-full border border-gray-300 rounded-lg px-4 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Autor *
                </label>
                <select
                  required
                  value={formData.authorId}
                  onChange={(e) =>
                    setFormData({ ...formData, authorId: e.target.value })
                  }
                  className="w-full border border-gray-300 rounded-lg px-4 py-2"
                >
                  <option value="">Seleccionar autor</option>
                  {authors.map((author) => (
                    <option key={author.id} value={author.id}>
                      {author.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Género *
                </label>
                <input
                  type="text"
                  required
                  value={formData.genre}
                  onChange={(e) =>
                    setFormData({ ...formData, genre: e.target.value })
                  }
                  className="w-full border border-gray-300 rounded-lg px-4 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Año de Publicación *
                </label>
                <input
                  type="number"
                  required
                  value={formData.publishedYear}
                  onChange={(e) =>
                    setFormData({ ...formData, publishedYear: e.target.value })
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
                  value={formData.pages}
                  onChange={(e) =>
                    setFormData({ ...formData, pages: e.target.value })
                  }
                  className="w-full border border-gray-300 rounded-lg px-4 py-2"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Descripción
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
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
                  {editingBook ? 'Actualizar' : 'Crear'} Libro
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Filtros de búsqueda */}
        <div className="bg-white p-6 rounded-lg shadow mb-6">
          <h2 className="text-xl font-bold mb-4">Filtros de Búsqueda</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Buscar por título
              </label>
              <input
                type="text"
                placeholder="Título del libro..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value)
                  setPage(1)
                }}
                className="w-full border border-gray-300 rounded-lg px-4 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Género
              </label>
              <select
                value={genreFilter}
                onChange={(e) => {
                  setGenreFilter(e.target.value)
                  setPage(1)
                }}
                className="w-full border border-gray-300 rounded-lg px-4 py-2"
              >
                <option value="">Todos los géneros</option>
                {genres.map((genre) => (
                  <option key={genre} value={genre}>
                    {genre}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Autor
              </label>
              <input
                type="text"
                placeholder="Nombre del autor..."
                value={authorFilter}
                onChange={(e) => {
                  setAuthorFilter(e.target.value)
                  setPage(1)
                }}
                className="w-full border border-gray-300 rounded-lg px-4 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Ordenar por
              </label>
              <div className="flex gap-2">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="flex-1 border border-gray-300 rounded-lg px-4 py-2"
                >
                  <option value="createdAt">Fecha de creación</option>
                  <option value="title">Título</option>
                  <option value="publishedYear">Año</option>
                </select>
                <select
                  value={order}
                  onChange={(e) => setOrder(e.target.value)}
                  className="border border-gray-300 rounded-lg px-4 py-2"
                >
                  <option value="desc">↓ Desc</option>
                  <option value="asc">↑ Asc</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Resultados */}
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b flex justify-between items-center">
            <h2 className="text-2xl font-bold">Resultados</h2>
            <div className="text-gray-600">
              {loading ? (
                <span>Buscando...</span>
              ) : (
                <span>
                  {pagination.total} libro(s) encontrado(s)
                </span>
              )}
            </div>
          </div>
          <div className="p-6">
            {loading ? (
              <div className="text-center py-8">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              </div>
            ) : books.length === 0 ? (
              <p className="text-gray-500 text-center py-8">
                No se encontraron libros
              </p>
            ) : (
              <>
                <div className="grid grid-cols-1 gap-4">
                  {books.map((book) => (
                    <div
                      key={book.id}
                      className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition"
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h3 className="text-xl font-bold text-gray-900">
                            {book.title}
                          </h3>
                          <p className="text-sm text-gray-600">
                            Por: {book.author.name}
                          </p>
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
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleEdit(book)}
                            className="bg-yellow-600 text-white px-4 py-2 rounded hover:bg-yellow-700 text-sm"
                          >
                            Editar
                          </button>
                          <button
                            onClick={() => handleDelete(book.id, book.title)}
                            className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 text-sm"
                          >
                            Eliminar
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Paginación */}
                {pagination.totalPages > 1 && (
                  <div className="mt-6 flex justify-center items-center gap-2">
                    <button
                      onClick={() => setPage(page - 1)}
                      disabled={!pagination.hasPrev}
                      className="px-4 py-2 bg-blue-600 text-white rounded disabled:bg-gray-300 disabled:cursor-not-allowed"
                    >
                      ← Anterior
                    </button>
                    <span className="text-gray-700">
                      Página {pagination.page} de {pagination.totalPages}
                    </span>
                    <button
                      onClick={() => setPage(page + 1)}
                      disabled={!pagination.hasNext}
                      className="px-4 py-2 bg-blue-600 text-white rounded disabled:bg-gray-300 disabled:cursor-not-allowed"
                    >
                      Siguiente →
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
