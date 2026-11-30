import type { APIRoute } from 'astro'
import { datasets, fail, json, serverError } from '@/lib/api'

// Reads query parameters, so it must run on demand.
export const prerender = false

export const GET: APIRoute = ({ url }) => {
  const company = url.searchParams.get('company')

  try {
    if (!company) return json(datasets.resume)

    const match = datasets.resume.find((c) =>
      c.company.toLowerCase().includes(company.toLowerCase())
    )

    if (!match) {
      return fail(404, 'Company not found', {
        available: datasets.resume.map((c) => c.company)
      })
    }

    return json(match)
  } catch (error) {
    return serverError('GET /api/resume', error)
  }
}
