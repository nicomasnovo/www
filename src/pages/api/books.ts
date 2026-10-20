import type { APIRoute } from 'astro'
import booksData from '@/data/books.json'

// Reads query parameters, so it must run on demand.
export const prerender = false

export const GET: APIRoute = async ({ url }) => {
  const category = url.searchParams.get('category')

  try {
    if (category) {
      const filtered = booksData.categories.find(
        (c) => c.title.toLowerCase() === category.toLowerCase()
      )
      if (!filtered) {
        return new Response(
          JSON.stringify({
            error: 'Category not found',
            available: booksData.categories.map((c) => c.title)
          }),
          { status: 404, headers: { 'Content-Type': 'application/json' } }
        )
      }
      return new Response(JSON.stringify(filtered), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      })
    }

    return new Response(JSON.stringify(booksData), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    })
  } catch (error) {
    return new Response(
      JSON.stringify({
        error: 'Internal server error',
        message: error instanceof Error ? error.message : 'Unknown error'
      }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      }
    )
  }
}
