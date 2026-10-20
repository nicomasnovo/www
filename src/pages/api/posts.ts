import type { APIRoute } from 'astro'
import postsData from '@/data/posts-list.json'

// Reads query parameters, so it must run on demand.
export const prerender = false

export const GET: APIRoute = async ({ url }) => {
  const limit = url.searchParams.get('limit')
  const offset = url.searchParams.get('offset')

  try {
    let filtered = postsData

    if (offset) {
      const offsetNum = parseInt(offset, 10)
      if (isNaN(offsetNum) || offsetNum < 0) {
        return new Response(
          JSON.stringify({ error: 'Invalid offset parameter' }),
          { status: 400, headers: { 'Content-Type': 'application/json' } }
        )
      }
      filtered = filtered.slice(offsetNum)
    }

    if (limit) {
      const limitNum = parseInt(limit, 10)
      if (isNaN(limitNum) || limitNum <= 0) {
        return new Response(
          JSON.stringify({ error: 'Invalid limit parameter' }),
          { status: 400, headers: { 'Content-Type': 'application/json' } }
        )
      }
      filtered = filtered.slice(0, limitNum)
    }

    return new Response(
      JSON.stringify({
        total: postsData.length,
        count: filtered.length,
        posts: filtered
      }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      }
    )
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
