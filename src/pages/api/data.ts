import type { APIRoute } from 'astro'
import booksData from '@/data/books.json'
import resourcesData from '@/data/resources.json'
import resumeData from '@/data/resume.json'
import postsData from '@/data/posts-list.json'

// Reads query parameters, so it must run on demand.
export const prerender = false

export const GET: APIRoute = async ({ url }) => {
  const type = url.searchParams.get('type')

  try {
    switch (type) {
      case 'books':
        return new Response(JSON.stringify(booksData), {
          status: 200,
          headers: { 'Content-Type': 'application/json' }
        })

      case 'resources':
        return new Response(JSON.stringify(resourcesData), {
          status: 200,
          headers: { 'Content-Type': 'application/json' }
        })

      case 'resume':
        return new Response(JSON.stringify(resumeData), {
          status: 200,
          headers: { 'Content-Type': 'application/json' }
        })

      case 'posts':
        return new Response(JSON.stringify(postsData), {
          status: 200,
          headers: { 'Content-Type': 'application/json' }
        })

      case 'all':
        return new Response(
          JSON.stringify({
            books: booksData,
            resources: resourcesData,
            resume: resumeData,
            posts: postsData
          }),
          {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
          }
        )

      default:
        return new Response(
          JSON.stringify({
            error: 'Invalid type parameter',
            available: ['books', 'resources', 'resume', 'posts', 'all']
          }),
          {
            status: 400,
            headers: { 'Content-Type': 'application/json' }
          }
        )
    }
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
