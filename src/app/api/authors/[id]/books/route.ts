import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET - Obtener todos los libros de un autor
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

    // Obtener los libros del autor
    const books = await prisma.book.findMany({
      where: {
        authorId: id,
      },
      orderBy: {
        publishedYear: 'desc',
      },
    })

    return NextResponse.json({
      success: true,
      data: books,
      author: {
        id: author.id,
        name: author.name,
      },
    })
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: 'Error al obtener libros del autor',
      },
      { status: 500 }
    )
  }
}
