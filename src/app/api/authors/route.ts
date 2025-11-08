import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET - Obtener todos los autores
export async function GET() {
  try {
    const authors = await prisma.author.findMany({
      include: {
        books: true, // Incluir los libros de cada autor
      },
      orderBy: {
        createdAt: 'desc',
      },
    })

    return NextResponse.json({
      success: true,
      data: authors,
    })
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: 'Error al obtener autores',
      },
      { status: 500 }
    )
  }
}

// POST - Crear un nuevo autor
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, email, nationality, birthYear, bio } = body

    // Validaciones básicas
    if (!name || !email) {
      return NextResponse.json(
        {
          success: false,
          error: 'Nombre y email son requeridos',
        },
        { status: 400 }
      )
    }

    // Crear el autor
    const author = await prisma.author.create({
      data: {
        name,
        email,
        nationality,
        birthYear,
        bio,
      },
    })

    return NextResponse.json(
      {
        success: true,
        data: author,
      },
      { status: 201 }
    )
  } catch (error: any) {
    // Manejar error de email duplicado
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
        error: 'Error al crear autor',
      },
      { status: 500 }
    )
  }
}
