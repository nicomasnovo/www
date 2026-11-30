import { describe, it, expect, vi } from 'vitest'
import { json, fail, serverError } from '@/lib/api'

describe('API Utilities', () => {
  describe('json()', () => {
    it('returns a Response with correct headers', async () => {
      const data = { test: 'value' }
      const response = json(data)

      expect(response).toBeInstanceOf(Response)
      expect(response.headers.get('Content-Type')).toBe('application/json')
      expect(response.status).toBe(200)

      const body = await response.json()
      expect(body).toEqual(data)
    })

    it('accepts custom status code', () => {
      const data = { error: 'Not found' }
      const response = json(data, 404)

      expect(response.status).toBe(404)
    })
  })

  describe('fail()', () => {
    it('returns error response with details', async () => {
      const response = fail(404, 'Resource not found', {
        available: ['books', 'posts']
      })

      expect(response.status).toBe(404)
      expect(response.headers.get('Content-Type')).toBe('application/json')

      const body = (await response.json()) as {
        error: string
        available: string[]
      }
      expect(body.error).toBe('Resource not found')
      expect(body.available).toEqual(['books', 'posts'])
    })

    it('works without details', async () => {
      const response = fail(400, 'Invalid parameter')

      expect(response.status).toBe(400)

      const body = (await response.json()) as { error: string }
      expect(body.error).toBe('Invalid parameter')
    })
  })

  describe('serverError()', () => {
    it('returns opaque 500 error', async () => {
      const error = new Error('Database connection failed')
      const response = serverError('/api/books', error)

      expect(response.status).toBe(500)

      const body = (await response.json()) as { error: string }
      // Should NOT expose internal error message
      expect(body.error).toBe('Internal server error')
      expect(body).not.toHaveProperty('message')
    })

    it('logs error to console', () => {
      const consoleSpy = vi.spyOn(console, 'error')
      const error = new Error('Test error')

      serverError('/api/test', error)

      expect(consoleSpy).toHaveBeenCalledWith('/api/test failed:', error)
      consoleSpy.mockRestore()
    })
  })
})
