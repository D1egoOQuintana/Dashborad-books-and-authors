import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET - Obtener estadísticas completas de un autor
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    // Verificar si el autor existe
    const author = await prisma.author.findUnique({
      where: {
        id,
      },
      include: {
        books: {
          orderBy: {
            publishedYear: 'asc',
          },
        },
      },
    })

    if (!author) {
      return NextResponse.json(
        {
          success: false,
          error: 'Autor no encontrado',
        },
        { status: 404 }
      )
    }

    if (author.books.length === 0) {
      return NextResponse.json({
        success: true,
        data: {
          authorId: author.id,
          authorName: author.name,
          totalBooks: 0,
          firstBook: null,
          latestBook: null,
          averagePages: 0,
          genres: [],
          longestBook: null,
          shortestBook: null,
        },
      })
    }

    // Calcular estadísticas
    const totalBooks = author.books.length

    // Primer y último libro
    const firstBook = author.books[0]
    const latestBook = author.books[author.books.length - 1]

    // Promedio de páginas
    const totalPages = author.books.reduce(
      (sum: number, book: any) => sum + book.pages,
      0
    )
    const averagePages = Math.round(totalPages / totalBooks)

    // Géneros únicos
    const genres = [...new Set(author.books.map((book: any) => book.genre))]

    // Libro con más páginas
    const longestBook = author.books.reduce((max: any, book: any) =>
      book.pages > max.pages ? book : max
    )

    // Libro con menos páginas
    const shortestBook = author.books.reduce((min: any, book: any) =>
      book.pages < min.pages ? book : min
    )

    return NextResponse.json({
      success: true,
      data: {
        authorId: author.id,
        authorName: author.name,
        totalBooks,
        firstBook: {
          title: firstBook.title,
          year: firstBook.publishedYear,
        },
        latestBook: {
          title: latestBook.title,
          year: latestBook.publishedYear,
        },
        averagePages,
        genres,
        longestBook: {
          title: longestBook.title,
          pages: longestBook.pages,
        },
        shortestBook: {
          title: shortestBook.title,
          pages: shortestBook.pages,
        },
      },
    })
  } catch (error) {
    console.error('Error al obtener estadísticas del autor:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Error al obtener estadísticas del autor',
      },
      { status: 500 }
    )
  }
}
