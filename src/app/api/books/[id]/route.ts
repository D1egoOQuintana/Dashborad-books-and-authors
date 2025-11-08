import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET - Obtener un libro por ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const book = await prisma.book.findUnique({
      where: {
        id,
      },
      include: {
        author: true,
      },
    })

    if (!book) {
      return NextResponse.json(
        {
          success: false,
          error: 'Libro no encontrado',
        },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: book,
    })
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: 'Error al obtener libro',
      },
      { status: 500 }
    )
  }
}

// PUT - Actualizar un libro
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { title, description, isbn, publishedYear, genre, pages, authorId } =
      body

    // Verificar si el libro existe
    const existingBook = await prisma.book.findUnique({
      where: { id },
    })

    if (!existingBook) {
      return NextResponse.json(
        {
          success: false,
          error: 'Libro no encontrado',
        },
        { status: 404 }
      )
    }

    // Si se proporciona authorId, verificar que el autor existe
    if (authorId) {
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
    }

    // Actualizar el libro
    const book = await prisma.book.update({
      where: {
        id,
      },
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

    return NextResponse.json({
      success: true,
      data: book,
    })
  } catch (error: any) {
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
        error: 'Error al actualizar libro',
      },
      { status: 500 }
    )
  }
}

// DELETE - Eliminar un libro
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    // Verificar si el libro existe
    const existingBook = await prisma.book.findUnique({
      where: { id },
    })

    if (!existingBook) {
      return NextResponse.json(
        {
          success: false,
          error: 'Libro no encontrado',
        },
        { status: 404 }
      )
    }

    // Eliminar el libro
    await prisma.book.delete({
      where: {
        id,
      },
    })

    return NextResponse.json({
      success: true,
      message: 'Libro eliminado correctamente',
    })
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: 'Error al eliminar libro',
      },
      { status: 500 }
    )
  }
}
