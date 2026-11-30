import type { APIRoute } from 'astro'
import { datasets, fail, json, serverError } from '@/lib/api'

// Reads query parameters, so it must run on demand.
export const prerender = false

export const GET: APIRoute = ({ url }) => {
  const limit = url.searchParams.get('limit')
  const offset = url.searchParams.get('offset')

  try {
    let filtered = datasets.posts

    if (offset) {
      const from = Number.parseInt(offset, 10)
      if (Number.isNaN(from) || from < 0) {
        return fail(400, 'Invalid offset parameter')
      }
      filtered = filtered.slice(from)
    }

    if (limit) {
      const take = Number.parseInt(limit, 10)
      if (Number.isNaN(take) || take <= 0) {
        return fail(400, 'Invalid limit parameter')
      }
      filtered = filtered.slice(0, take)
    }

    return json({
      total: datasets.posts.length,
      count: filtered.length,
      posts: filtered
    })
  } catch (error) {
    return serverError('GET /api/posts', error)
  }
}
