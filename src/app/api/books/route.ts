import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET - Obtener todos los libros con filtros opcionales
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const genre = searchParams.get('genre')

    // Construir el filtro dinámicamente
    const where: any = {}

    if (genre) {
      where.genre = genre
    }

    const books = await prisma.book.findMany({
      where,
      include: {
        author: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    })

    return NextResponse.json({
      success: true,
      data: books,
    })
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: 'Error al obtener libros',
      },
      { status: 500 }
    )
  }
}

// POST - Crear un nuevo libro
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { title, description, isbn, publishedYear, genre, pages, authorId } =
      body

    // Validaciones básicas
    if (!title || !isbn || !publishedYear || !genre || !pages || !authorId) {
      return NextResponse.json(
        {
          success: false,
          error: 'Todos los campos obligatorios deben ser proporcionados',
        },
        { status: 400 }
      )
    }

    // Verificar que el autor existe
    const author = await prisma.author.findUnique({
      where: { id: authorId },
    })

    if (!author) {
      return NextResponse.json(
        {
          success: false,
          error: 'El autor especificado no existe',
        },
        { status: 404 }
      )
    }

    // Crear el libro
    const book = await prisma.book.create({
      data: {
        title,
        description,
        isbn,
        publishedYear,
        genre,
        pages,
        authorId,
      },
      include: {
        author: true,
      },
    })

    return NextResponse.json(
      {
        success: true,
        data: book,
      },
      { status: 201 }
    )
  } catch (error: any) {
    // Manejar error de ISBN duplicado
    if (error.code === 'P2002') {
      return NextResponse.json(
        {
          success: false,
          error: 'El ISBN ya está registrado',
        },
        { status: 400 }
      )
    }

    return NextResponse.json(
      {
        success: false,
        error: 'Error al crear libro',
      },
      { status: 500 }
    )
  }
}
