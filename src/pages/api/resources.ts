import type { APIRoute } from 'astro'
import { datasets, json, serverError } from '@/lib/api'

// Reads query parameters, so it must run on demand.
export const prerender = false

export const GET: APIRoute = ({ url }) => {
  const category = url.searchParams.get('category')
  const search = url.searchParams.get('search')?.toLowerCase()

  try {
    let categories = datasets.resources.categories

    if (category) {
      categories = categories.filter((c) =>
        c.title.toLowerCase().includes(category.toLowerCase())
      )
    }

    if (search) {
      categories = categories.map((c) => ({
        ...c,
        links: c.links.filter((link) =>
          [link.name, link.description, link.url].some((field) =>
            field.toLowerCase().includes(search)
          )
        )
      }))
    }

    return json({ categories })
  } catch (error) {
    return serverError('GET /api/resources', error)
  }
}
