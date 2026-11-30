import type { APIContext } from 'astro'
import { describe, expect, it } from 'vitest'
import { datasets } from '@/lib/api'
import { GET as books } from '@/pages/api/books'
import { GET as data } from '@/pages/api/data'
import { GET as posts } from '@/pages/api/posts'
import { GET as resources } from '@/pages/api/resources'
import { GET as resume } from '@/pages/api/resume'

type Handler = (context: APIContext) => Response | Promise<Response>

/** Calls a handler with only what the endpoints read: the request URL. */
async function call(handler: Handler, query = '') {
  const url = new URL(`https://nicomasnovo.com/api${query}`)
  const response = await handler({ url } as APIContext)
  return { status: response.status, body: await response.json() }
}

describe('GET /api/books', () => {
  const [first] = datasets.books.categories

  it('returns every category without a filter', async () => {
    const { status, body } = await call(books)
    expect(status).toBe(200)
    expect(body).toEqual(datasets.books)
  })

  it('finds a category ignoring case', async () => {
    const query = `?category=${encodeURIComponent(first.title.toUpperCase())}`
    const { status, body } = await call(books, query)
    expect(status).toBe(200)
    expect(body.title).toBe(first.title)
  })

  it('answers 404 with the valid categories', async () => {
    const { status, body } = await call(books, '?category=nope')
    expect(status).toBe(404)
    expect(body.available).toContain(first.title)
  })
})

describe('GET /api/data', () => {
  it.each(Object.keys(datasets))('serves ?type=%s', async (type) => {
    const { status, body } = await call(data, `?type=${type}`)
    expect(status).toBe(200)
    expect(body).toEqual(datasets[type as keyof typeof datasets])
  })

  it('serves every dataset with ?type=all', async () => {
    const { status, body } = await call(data, '?type=all')
    expect(status).toBe(200)
    expect(Object.keys(body)).toEqual(Object.keys(datasets))
  })

  it.each(['', '?type=nope', '?type=toString', '?type=__proto__'])(
    'answers 400 for %j',
    async (query) => {
      const { status, body } = await call(data, query)
      expect(status).toBe(400)
      expect(body.available).toContain('all')
    }
  )
})

describe('GET /api/posts', () => {
  const total = datasets.posts.length

  it('returns every post with the total', async () => {
    const { status, body } = await call(posts)
    expect(status).toBe(200)
    expect(body).toMatchObject({ total, count: total })
  })

  it('paginates with limit and offset', async () => {
    const { body } = await call(posts, '?offset=1&limit=2')
    expect(body.count).toBe(2)
    expect(body.posts).toEqual(datasets.posts.slice(1, 3))
    expect(body.total).toBe(total)
  })

  it('returns an empty page past the end', async () => {
    const { status, body } = await call(posts, `?offset=${total + 5}`)
    expect(status).toBe(200)
    expect(body.posts).toEqual([])
  })

  it.each(['?limit=0', '?limit=-1', '?limit=abc', '?offset=-1', '?offset=x'])(
    'answers 400 for %s',
    async (query) => {
      const { status } = await call(posts, query)
      expect(status).toBe(400)
    }
  )
})

describe('GET /api/resources', () => {
  it('filters categories by a partial, case-insensitive title', async () => {
    const { body } = await call(resources, '?category=SECURITY')
    expect(body.categories.length).toBeGreaterThan(0)
    for (const c of body.categories) expect(c.title).toMatch(/security/i)
  })

  it('searches links by name, description or url', async () => {
    const link = datasets.resources.categories[0].links[0]
    const { body } = await call(resources, `?search=${link.name.toLowerCase()}`)
    const names = body.categories.flatMap((c: { links: { name: string }[] }) =>
      c.links.map((l) => l.name)
    )
    expect(names).toContain(link.name)
  })

  it('returns no links when nothing matches', async () => {
    const { status, body } = await call(resources, '?search=zzz-no-match-zzz')
    expect(status).toBe(200)
    for (const c of body.categories) expect(c.links).toEqual([])
  })
})

describe('GET /api/resume', () => {
  const [first] = datasets.resume

  it('returns the whole resume without a filter', async () => {
    const { status, body } = await call(resume)
    expect(status).toBe(200)
    expect(body).toHaveLength(datasets.resume.length)
  })

  it('finds a company by partial name', async () => {
    const partial = first.company.slice(0, 4).toLowerCase()
    const { status, body } = await call(resume, `?company=${partial}`)
    expect(status).toBe(200)
    expect(body.company.toLowerCase()).toContain(partial)
  })

  it('answers 404 with the valid companies', async () => {
    const { status, body } = await call(resume, '?company=nope')
    expect(status).toBe(404)
    expect(body.available).toContain(first.company)
  })
})
