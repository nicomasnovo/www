import { describe, it, expect } from 'vitest'
import { getPosts } from '@/services/getPosts'

describe('getPosts', () => {
  it('returns an array of posts', async () => {
    const posts = await getPosts()

    expect(Array.isArray(posts)).toBe(true)
    expect(posts.length).toBeGreaterThan(0)
  })

  it('returns posts sorted by date (newest first)', async () => {
    const posts = await getPosts()

    for (let i = 0; i < posts.length - 1; i++) {
      const currentPostDate = new Date(posts[i].date)
      const nextPostDate = new Date(posts[i + 1].date)

      expect(currentPostDate.getTime()).toBeGreaterThanOrEqual(
        nextPostDate.getTime()
      )
    }
  })

  it('each post has required fields', async () => {
    const posts = await getPosts()

    posts.forEach((post) => {
      expect(post).toHaveProperty('title')
      expect(post).toHaveProperty('date')
      expect(post).toHaveProperty('link')
      expect(typeof post.title).toBe('string')
      expect(typeof post.date).toBe('string')
      expect(typeof post.link).toBe('string')
    })
  })

  it('does not mutate the original posts list', async () => {
    const posts1 = await getPosts()
    const posts2 = await getPosts()

    // Both calls should return the same order
    expect(posts1[0].title).toBe(posts2[0].title)
    expect(posts1[0].date).toBe(posts2[0].date)

    // If we sort one differently, it shouldn't affect future calls
    posts1.reverse()
    const posts3 = await getPosts()

    // posts3 should still be in newest-first order
    const date1 = new Date(posts3[0].date)
    const date2 = new Date(posts3[1].date)
    expect(date1.getTime()).toBeGreaterThanOrEqual(date2.getTime())
  })
})
