import type { APIRoute } from 'astro'
import resourcesData from '@/data/resources.json'

// Reads query parameters, so it must run on demand.
export const prerender = false

export const GET: APIRoute = async ({ url }) => {
  const category = url.searchParams.get('category')
  const search = url.searchParams.get('search')?.toLowerCase()

  try {
    let filtered: typeof resourcesData = resourcesData

    if (category) {
      filtered = {
        categories: resourcesData.categories.filter((c) =>
          c.title.toLowerCase().includes(category.toLowerCase())
        )
      }
    }

    if (search) {
      filtered = {
        categories: filtered.categories.map((cat) => ({
          ...cat,
          links: cat.links.filter(
            (link) =>
              link.name.toLowerCase().includes(search) ||
              link.description.toLowerCase().includes(search) ||
              link.url.toLowerCase().includes(search)
          )
        }))
      }
    }

    return new Response(JSON.stringify(filtered), {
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
