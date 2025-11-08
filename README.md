# 📚 Sistema de Biblioteca - Next.js REST API

Un sistema completo de gestión de biblioteca construido con **Next.js 16**, **Prisma ORM**, **PostgreSQL (Supabase)** y **TypeScript**. Incluye API REST completa con operaciones CRUD, búsqueda avanzada, paginación y una interfaz de usuario moderna y responsive.

## ✨ Características

### 🎯 Backend API
- ✅ **API REST completa** con Next.js API Routes
- ✅ **Operaciones CRUD** para Autores y Libros
- ✅ **Búsqueda avanzada** con filtros múltiples
- ✅ **Paginación** configurable
- ✅ **Ordenamiento dinámico** por diferentes campos
- ✅ **Estadísticas** detalladas por autor
- ✅ **Relaciones** entre modelos (Autor ↔ Libros)
- ✅ **Validación** de datos
- ✅ **Manejo de errores** robusto

### 🎨 Frontend
- ✅ **Dashboard interactivo** con estadísticas en tiempo real
- ✅ **Búsqueda en tiempo real** de libros
- ✅ **Filtros avanzados** por género y autor
- ✅ **Paginación funcional** con navegación
- ✅ **Formularios** para crear/editar autores y libros
- ✅ **Loading states** para mejor UX
- ✅ **Diseño responsive** con Tailwind CSS
- ✅ **Páginas de detalle** con información completa

## 🛠️ Tecnologías

- **[Next.js 16](https://nextjs.org/)** - Framework React con App Router
- **[TypeScript](https://www.typescriptlang.org/)** - Tipado estático
- **[Prisma](https://www.prisma.io/)** - ORM moderno para Node.js
- **[PostgreSQL](https://www.postgresql.org/)** - Base de datos relacional (Supabase)
- **[Tailwind CSS](https://tailwindcss.com/)** - Framework CSS utility-first
- **[React Hooks](https://react.dev/)** - Estado y efectos

## 📋 Prerequisitos

- Node.js 18+ 
- npm o yarn
- Cuenta en [Supabase](https://supabase.com/) (o PostgreSQL local)

## 🚀 Instalación

1. **Clonar el repositorio**
```bash
git clone https://github.com/D1egoOQuintana/Dashborad-books-and-authors.git
cd next-api-routes
```

2. **Instalar dependencias**
```bash
npm install
```

3. **Configurar variables de entorno**

Crea un archivo `.env` en la raíz del proyecto:

```env
# Conexión directa para migraciones (puerto 5432)
DATABASE_URL="postgresql://usuario:password@host:5432/database"
```

> ⚠️ **Importante:** Para Supabase, usa el puerto **5432** (conexión directa) en lugar de 6543 (pooler) para que funcione `prisma db push`.

4. **Sincronizar la base de datos**
```bash
npx prisma db push
npx prisma generate
```

5. **Iniciar el servidor de desarrollo**
```bash
npm run dev
```

6. **Abrir en el navegador**
```
http://localhost:3000
```

## 📁 Estructura del Proyecto

```
next-api-routes/
├── prisma/
│   └── schema.prisma          # Esquema de base de datos
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── authors/       # Endpoints de autores
│   │   │   │   ├── route.ts
│   │   │   │   └── [id]/
│   │   │   │       ├── route.ts
│   │   │   │       ├── books/route.ts
│   │   │   │       └── stats/route.ts
│   │   │   └── books/         # Endpoints de libros
│   │   │       ├── route.ts
│   │   │       ├── search/route.ts
│   │   │       └── [id]/route.ts
│   │   ├── authors/[id]/      # Página de detalle de autor
│   │   │   └── page.tsx
│   │   ├── books/             # Página de búsqueda de libros
│   │   │   └── page.tsx
│   │   ├── page.tsx           # Dashboard principal
│   │   └── layout.tsx
│   └── lib/
│       └── prisma.ts          # Cliente Prisma singleton
├── .env                       # Variables de entorno
├── package.json
└── README.md
```

## 🔌 API Endpoints

### Autores

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `GET` | `/api/authors` | Obtener todos los autores |
| `POST` | `/api/authors` | Crear un nuevo autor |
| `GET` | `/api/authors/[id]` | Obtener autor por ID |
| `PUT` | `/api/authors/[id]` | Actualizar autor |
| `DELETE` | `/api/authors/[id]` | Eliminar autor |
| `GET` | `/api/authors/[id]/books` | Obtener libros de un autor |
| `GET` | `/api/authors/[id]/stats` | Obtener estadísticas del autor |

### Libros

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `GET` | `/api/books` | Obtener todos los libros |
| `POST` | `/api/books` | Crear un nuevo libro |
| `GET` | `/api/books/[id]` | Obtener libro por ID |
| `PUT` | `/api/books/[id]` | Actualizar libro |
| `DELETE` | `/api/books/[id]` | Eliminar libro |
| `GET` | `/api/books/search` | Búsqueda avanzada con filtros |

## 📝 Ejemplos de Uso

### Crear un Autor

```bash
POST http://localhost:3000/api/authors
Content-Type: application/json

{
  "name": "Gabriel García Márquez",
  "email": "gabo@example.com",
  "nationality": "Colombiano",
  "birthYear": 1927,
  "bio": "Escritor y periodista colombiano, premio Nobel de Literatura 1982"
}
```

### Crear un Libro

```bash
POST http://localhost:3000/api/books
Content-Type: application/json

{
  "title": "Cien años de soledad",
  "description": "Una obra maestra del realismo mágico",
  "isbn": "978-0307474728",
  "publishedYear": 1967,
  "genre": "Realismo mágico",
  "pages": 417,
  "authorId": "cm3a1b2c3d4e5f6g7h8i9j0k"
}
```

### Búsqueda Avanzada de Libros

```bash
GET http://localhost:3000/api/books/search?search=amor&genre=Novela&page=1&limit=10&sortBy=publishedYear&order=desc
```

**Parámetros de búsqueda:**
- `search` - Búsqueda por título (parcial, case-insensitive)
- `genre` - Filtro por género exacto
- `authorName` - Búsqueda por nombre de autor
- `page` - Número de página (default: 1)
- `limit` - Resultados por página (default: 10, max: 50)
- `sortBy` - Campo para ordenar: `title`, `publishedYear`, `createdAt`
- `order` - Orden: `asc` o `desc`

**Respuesta:**
```json
{
  "success": true,
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 45,
    "totalPages": 5,
    "hasNext": true,
    "hasPrev": false
  }
}
```

### Obtener Estadísticas de Autor

```bash
GET http://localhost:3000/api/authors/[id]/stats
```

**Respuesta:**
```json
{
  "success": true,
  "data": {
    "authorId": "...",
    "authorName": "Gabriel García Márquez",
    "totalBooks": 15,
    "firstBook": {
      "title": "La hojarasca",
      "year": 1955
    },
    "latestBook": {
      "title": "Memoria de mis putas tristes",
      "year": 2004
    },
    "averagePages": 285,
    "genres": ["Novela", "Cuento", "Periodismo"],
    "longestBook": {
      "title": "Cien años de soledad",
      "pages": 417
    },
    "shortestBook": {
      "title": "Relato de un náufrago",
      "pages": 110
    }
  }
}
```

## 📊 Modelo de Datos

### Author (Autor)
```prisma
model Author {
  id          String   @id @default(cuid())
  name        String
  email       String   @unique
  nationality String?
  birthYear   Int?
  bio         String?
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  books       Book[]
}
```

### Book (Libro)
```prisma
model Book {
  id            String   @id @default(cuid())
  title         String
  description   String?
  isbn          String   @unique
  publishedYear Int
  genre         String
  pages         Int
  authorId      String
  author        Author   @relation(fields: [authorId], references: [id], onDelete: Cascade)
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
}
```

## 🎨 Capturas de Pantalla

### Dashboard Principal
- Estadísticas generales (autores, libros, promedio)
- Lista de autores con opciones de edición/eliminación
- Formulario para crear/editar autores

### Búsqueda de Libros
- Barra de búsqueda en tiempo real
- Filtros por género y autor
- Paginación con navegación
- Ordenamiento configurable

### Detalle de Autor
- Información completa del autor
- Estadísticas detalladas
- Lista de todos sus libros
- Formulario para agregar nuevos libros

## 🔧 Scripts Disponibles

```bash
# Desarrollo
npm run dev

# Producción
npm run build
npm start

# Linting
npm run lint

# Prisma
npx prisma studio        # Abrir Prisma Studio
npx prisma db push       # Sincronizar esquema con BD
npx prisma generate      # Generar Prisma Client
```

## 🤝 Contribuir

Las contribuciones son bienvenidas. Por favor:

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT.

## 👤 Autor

**Luis Quintana**

## 🙏 Agradecimientos

- Next.js Team
- Prisma Team
- Supabase
- Vercel

---

⭐ Si este proyecto te fue útil, dale una estrella en GitHub!
