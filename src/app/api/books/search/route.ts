import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET - Búsqueda avanzada de libros con paginación
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams

    // Obtener parámetros de búsqueda
    const search = searchParams.get('search') || ''
    const genre = searchParams.get('genre') || ''
    const authorName = searchParams.get('authorName') || ''
    const page = parseInt(searchParams.get('page') || '1')
    const limit = Math.min(parseInt(searchParams.get('limit') || '10'), 50) // Máximo 50
    const sortBy = searchParams.get('sortBy') || 'createdAt'
    const order = searchParams.get('order') || 'desc'

    // Validar sortBy
    const validSortFields = ['title', 'publishedYear', 'createdAt']
    const sortField = validSortFields.includes(sortBy) ? sortBy : 'createdAt'

    // Validar order
    const sortOrder = order === 'asc' ? 'asc' : 'desc'

    // Construir filtros
    const where: any = {}

    if (search) {
      where.title = {
        contains: search,
        mode: 'insensitive',
      }
    }

    if (genre) {
      where.genre = genre
    }

    if (authorName) {
      where.author = {
        name: {
          contains: authorName,
          mode: 'insensitive',
        },
      }
    }

    // Calcular skip para paginación
    const skip = (page - 1) * limit

    // Obtener total de resultados
    const total = await prisma.book.count({ where })

    // Obtener libros con paginación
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
        [sortField]: sortOrder,
      },
      skip,
      take: limit,
    })

    // Calcular información de paginación
    const totalPages = Math.ceil(total / limit)

    return NextResponse.json({
      success: true,
      data: books,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
    })
  } catch (error) {
    console.error('Error en búsqueda de libros:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'Error al buscar libros',
      },
      { status: 500 }
    )
  }
}
