import type { APIRoute } from 'astro'
import { datasets, fail, json, serverError } from '@/lib/api'
import type { DatasetName } from '@/lib/api'

// Reads query parameters, so it must run on demand.
export const prerender = false

const names = Object.keys(datasets) as DatasetName[]

export const GET: APIRoute = ({ url }) => {
  const type = url.searchParams.get('type')

  try {
    if (type === 'all') return json(datasets)

    // `Object.hasOwn` rather than `in`, which would also accept inherited keys
    // such as `?type=toString` and serialise a function.
    if (type && Object.hasOwn(datasets, type)) {
      return json(datasets[type as DatasetName])
    }

    return fail(400, 'Invalid type parameter', {
      available: [...names, 'all']
    })
  } catch (error) {
    return serverError('GET /api/data', error)
  }
}
