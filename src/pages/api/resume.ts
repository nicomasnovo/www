import type { APIRoute } from 'astro'
import resumeData from '@/data/resume.json'

// Reads query parameters, so it must run on demand.
export const prerender = false

export const GET: APIRoute = async ({ url }) => {
  const company = url.searchParams.get('company')

  try {
    if (company) {
      const filtered = resumeData.find(
        (c) => c.company.toLowerCase().includes(company.toLowerCase())
      )
      if (!filtered) {
        return new Response(
          JSON.stringify({
            error: 'Company not found',
            available: resumeData.map((c) => c.company)
          }),
          { status: 404, headers: { 'Content-Type': 'application/json' } }
        )
      }
      return new Response(JSON.stringify(filtered), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      })
    }

    return new Response(JSON.stringify(resumeData), {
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
