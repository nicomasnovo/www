import booksData from '@/data/books.json'
import resourcesData from '@/data/resources.json'
import resumeData from '@/data/resume.json'
import postsData from '@/data/posts-list.json'

/**
 * Every dataset the endpoints under `src/pages/api` can serve. The keys are the
 * accepted values of `/api/data?type=`, and each dedicated endpoint reads its
 * own entry from here so the data is imported in exactly one place.
 */
export const datasets = {
  books: booksData,
  resources: resourcesData,
  resume: resumeData,
  posts: postsData
}

export type DatasetName = keyof typeof datasets

/** JSON response with the status and content type every endpoint uses. */
export function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' }
  })
}

/**
 * Error response. `details` is only ever filled with values this code produced
 * itself — the list of valid parameters, say — never with data from the caller
 * or from an exception.
 */
export function fail(
  status: number,
  error: string,
  details?: Record<string, unknown>
): Response {
  return json({ error, ...details }, status)
}

/**
 * Logs the exception where we can read it (`wrangler tail`) and answers with an
 * opaque body: the message of an unexpected error can carry file paths and
 * other internals, so it must not reach the client.
 */
export function serverError(route: string, error: unknown): Response {
  console.error(`${route} failed:`, error)
  return fail(500, 'Internal server error')
}
