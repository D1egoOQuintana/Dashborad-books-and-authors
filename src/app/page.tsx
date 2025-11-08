'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

interface Book {
  id: string
  title: string
  pages: number
}

interface Author {
  id: string
  name: string
  email: string
  nationality?: string
  birthYear?: number
  bio?: string
  books: Book[]
}

export default function Dashboard() {
  const [authors, setAuthors] = useState<Author[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingAuthor, setEditingAuthor] = useState<Author | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    nationality: '',
    birthYear: '',
    bio: '',
  })

  const fetchAuthors = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/authors')
      const data = await response.json()
      if (data.success) {
        setAuthors(data.data)
      }
    } catch (error) {
      console.error('Error al cargar autores:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAuthors()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const payload = {
      name: formData.name,
      email: formData.email,
      nationality: formData.nationality || null,
      birthYear: formData.birthYear ? parseInt(formData.birthYear) : null,
      bio: formData.bio || null,
    }

    try {
      const url = editingAuthor
        ? `/api/authors/${editingAuthor.id}`
        : '/api/authors'
      const method = editingAuthor ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const data = await response.json()

      if (data.success) {
        alert(
          editingAuthor
            ? 'Autor actualizado correctamente'
            : 'Autor creado correctamente'
        )
        setShowForm(false)
        setEditingAuthor(null)
        setFormData({
          name: '',
          email: '',
          nationality: '',
          birthYear: '',
          bio: '',
        })
        fetchAuthors()
      } else {
        alert(`Error: ${data.error}`)
      }
    } catch (error) {
      console.error('Error:', error)
      alert('Error al guardar autor')
    }
  }

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`¿Estás seguro de eliminar al autor "${name}"?`)) return

    try {
      const response = await fetch(`/api/authors/${id}`, {
        method: 'DELETE',
      })

      const data = await response.json()

      if (data.success) {
        alert('Autor eliminado correctamente')
        fetchAuthors()
      } else {
        alert(`Error: ${data.error}`)
      }
    } catch (error) {
      console.error('Error:', error)
      alert('Error al eliminar autor')
    }
  }

  const handleEdit = (author: Author) => {
    setEditingAuthor(author)
    setFormData({
      name: author.name,
      email: author.email,
      nationality: author.nationality || '',
      birthYear: author.birthYear?.toString() || '',
      bio: author.bio || '',
    })
    setShowForm(true)
  }

  const totalAuthors = authors.length
  const totalBooks = authors.reduce(
    (sum, author) => sum + author.books.length,
    0
  )

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl text-gray-900">Cargando...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            📚 Sistema de Biblioteca
          </h1>
          <p className="text-gray-600">
            Gestiona autores y libros de manera eficiente
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="text-3xl font-bold text-blue-600">
              {totalAuthors}
            </div>
            <div className="text-gray-600">Total de Autores</div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="text-3xl font-bold text-green-600">
              {totalBooks}
            </div>
            <div className="text-gray-600">Total de Libros</div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="text-3xl font-bold text-purple-600">
              {totalBooks > 0 ? (totalBooks / totalAuthors).toFixed(1) : 0}
            </div>
            <div className="text-gray-600">Promedio Libros/Autor</div>
          </div>
        </div>

        <div className="mb-6 flex gap-4">
          <button
            onClick={() => {
              setShowForm(!showForm)
              setEditingAuthor(null)
              setFormData({
                name: '',
                email: '',
                nationality: '',
                birthYear: '',
                bio: '',
              })
            }}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
          >
            {showForm ? 'Cancelar' : '+ Nuevo Autor'}
          </button>
          <Link
            href="/books"
            className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 flex items-center"
          >
            📖 Buscar Libros
          </Link>
        </div>

        {showForm && (
          <div className="bg-white p-6 rounded-lg shadow mb-8">
            <h2 className="text-2xl font-bold mb-4 text-gray-900">
              {editingAuthor ? 'Editar Autor' : 'Crear Nuevo Autor'}
            </h2>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 text-gray-900"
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
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 text-gray-900"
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
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 text-gray-900"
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
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 text-gray-900"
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
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 text-gray-900"
                />
              </div>
              <div className="md:col-span-2">
                <button
                  type="submit"
                  className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
                >
                  {editingAuthor ? 'Actualizar' : 'Crear'} Autor
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b">
            <h2 className="text-2xl font-bold text-gray-900">Autores Registrados</h2>
          </div>
          <div className="p-6">
            {authors.length === 0 ? (
              <p className="text-gray-500 text-center py-8">
                No hay autores registrados
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {authors.map((author) => (
                  <div
                    key={author.id}
                    className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition"
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-gray-900">
                          {author.name}
                        </h3>
                        <p className="text-gray-600">{author.email}</p>
                        {author.nationality && (
                          <p className="text-sm text-gray-500">
                            {author.nationality}
                            {author.birthYear && ` • ${author.birthYear}`}
                          </p>
                        )}
                        {author.bio && (
                          <p className="text-sm text-gray-700 mt-2">
                            {author.bio}
                          </p>
                        )}
                        <p className="text-sm text-blue-600 mt-2">
                          📚 {author.books.length} libro(s)
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Link
                          href={`/authors/${author.id}`}
                          className="bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700 text-sm"
                        >
                          Ver Detalles
                        </Link>
                        <button
                          onClick={() => handleEdit(author)}
                          className="bg-yellow-600 text-white px-4 py-2 rounded hover:bg-yellow-700 text-sm"
                        >
                          Editar
                        </button>
                        <button
                          onClick={() => handleDelete(author.id, author.name)}
                          className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 text-sm"
                        >
                          Eliminar
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
