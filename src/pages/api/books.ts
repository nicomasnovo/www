import type { APIRoute } from 'astro'
import { datasets, fail, json, serverError } from '@/lib/api'

// Reads query parameters, so it must run on demand.
export const prerender = false

export const GET: APIRoute = ({ url }) => {
  const category = url.searchParams.get('category')

  try {
    if (!category) return json(datasets.books)

    const match = datasets.books.categories.find(
      (c) => c.title.toLowerCase() === category.toLowerCase()
    )

    if (!match) {
      return fail(404, 'Category not found', {
        available: datasets.books.categories.map((c) => c.title)
      })
    }

    return json(match)
  } catch (error) {
    return serverError('GET /api/books', error)
  }
}
