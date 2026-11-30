import postsList from '@/data/posts-list.json'

export interface Post {
  title: string
  date: string
  tags?: string[]
  link: string
  content?: string
  image?: string
}

/**
 * The posts, newest first. The list is copied before sorting because
 * `postsList` is the module object of the imported JSON: sorting it in place
 * would reorder it for every other importer.
 */
export async function getPosts(): Promise<Post[]> {
  return [...postsList].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  )
}
