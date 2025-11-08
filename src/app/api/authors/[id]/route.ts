import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET - Obtener un autor por ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const author = await prisma.author.findUnique({
      where: {
        id,
      },
      include: {
        books: {
          orderBy: {
            publishedYear: 'desc',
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

    return NextResponse.json({
      success: true,
      data: author,
    })
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: 'Error al obtener autor',
      },
      { status: 500 }
    )
  }
}

// PUT - Actualizar un autor
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { name, email, nationality, birthYear, bio } = body

    // Verificar si el autor existe
    const existingAuthor = await prisma.author.findUnique({
      where: { id },
    })

    if (!existingAuthor) {
      return NextResponse.json(
        {
          success: false,
          error: 'Autor no encontrado',
        },
        { status: 404 }
      )
    }

    // Actualizar el autor
    const author = await prisma.author.update({
      where: {
        id,
      },
      data: {
        name,
        email,
        nationality,
        birthYear,
        bio,
      },
    })

    return NextResponse.json({
      success: true,
      data: author,
    })
  } catch (error: any) {
    if (error.code === 'P2002') {
      return NextResponse.json(
        {
          success: false,
          error: 'El email ya está registrado',
        },
        { status: 400 }
      )
    }

    return NextResponse.json(
      {
        success: false,
        error: 'Error al actualizar autor',
      },
      { status: 500 }
    )
  }
}

// DELETE - Eliminar un autor
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    // Verificar si el autor existe
    const existingAuthor = await prisma.author.findUnique({
      where: { id },
      include: { books: true },
    })

    if (!existingAuthor) {
      return NextResponse.json(
        {
          success: false,
          error: 'Autor no encontrado',
        },
        { status: 404 }
      )
    }

    // Eliminar el autor (los libros se eliminarán automáticamente por el onDelete: Cascade)
    await prisma.author.delete({
      where: {
        id,
      },
    })

    return NextResponse.json({
      success: true,
      message: 'Autor eliminado correctamente',
    })
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: 'Error al eliminar autor',
      },
      { status: 500 }
    )
  }
}
