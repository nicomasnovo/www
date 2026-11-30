import fs from 'fs'
import path from 'path'
import { Readable } from 'stream'
import { finished } from 'stream/promises'

/**
 * Medium slugs come percent-encoded (`teor%C3%ADa`). Used as-is in a file name,
 * the dev server decodes the URL and looks for `teoría`, so the image 404s.
 * Decode, strip the accents and keep only `[a-z0-9-]`.
 */
function asciiSlug(slug) {
  return decodeURIComponent(slug)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-|-$/g, '')
}

async function downloadImage(url, filepath) {
  if (!url) return ''

  try {
    const response = await fetch(url)
    if (!response.ok)
      throw new Error(
        `Failed to fetch image: ${response.status} ${response.statusText}`
      )

    const fileStream = fs.createWriteStream(filepath)
    await finished(Readable.fromWeb(response.body).pipe(fileStream))

    return filepath
  } catch (error) {
    console.error(`Error downloading image from ${url}:`, error)
    return ''
  }
}

/** The posts saved by the previous run, or none on the first one. */
function readSavedPosts(file) {
  if (!fs.existsSync(file)) return []
  return JSON.parse(fs.readFileSync(file, 'utf8'))
}

async function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true })
  }
}

async function fetchPosts() {
  try {
    const username = 'nicomasnovo'
    const response = await fetch(
      `https://api.rss2json.com/v1/api.json?rss_url=https://medium.com/feed/@${username}`
    )

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const data = await response.json()
    if (!data.items || !Array.isArray(data.items)) {
      throw new Error('No posts found or invalid response format')
    }

    // Ensure directories exist
    const dataDir = './src/data'
    const imagesDir = './src/assets/posts'
    await ensureDir(dataDir)
    await ensureDir(imagesDir)

    // The RSS feed only carries the latest 10 posts. Start from the posts
    // already saved, keyed by link, so older ones are kept instead of being
    // dropped every time a new post pushes them out of the feed.
    const postsFile = path.join(dataDir, 'posts-list.json')
    const postsByLink = new Map(
      readSavedPosts(postsFile).map((post) => [post.link, post])
    )

    for (const post of data.items) {
      // Extract image from content
      const imageMatch = post.description.match(/<img[^>]+src="([^">]+)"/)
      const imageUrl = imageMatch ? imageMatch[1] : post.thumbnail || ''

      // Clean HTML content using regex
      const cleanContent = post.description
        .replace(/<[^>]+>/g, '') // Remove HTML tags
        .replace(/&nbsp;/g, ' ') // Replace HTML entities
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/\s+/g, ' ') // Normalize whitespace
        .trim()

      // Clean up the Medium link by removing RSS source parameter
      const cleanLink = () => {
        const originalLink = post.link.replace(/\?source=rss-.*$/, '')
        return originalLink.replace(
          'medium.com/@nicomasnovo',
          'blog.nicomasnovo.com'
        )
      }

      const slug = asciiSlug(cleanLink().split('/').pop())

      // Download and save image if available
      let imagePath = ''
      if (imageUrl) {
        const imageExtension = path.extname(imageUrl) || '.jpg'
        const imageFilename = `${slug}${imageExtension}`
        const imageFilepath = path.join(imagesDir, imageFilename)
        imagePath = await downloadImage(imageUrl, imageFilepath)
        if (imagePath) {
          imagePath = `/posts/images/${imageFilename}` // Convert to relative URL path
        }
      }

      const link = cleanLink()
      // A failed download must not wipe the image a saved post already has.
      if (!imagePath) imagePath = postsByLink.get(link)?.image ?? ''

      const postData = {
        title: post.title,
        date: new Date(post.pubDate).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        }),
        tags: post.categories || [],
        link,
        content: cleanContent.slice(0, 150) + '...',
        image: imagePath
      }

      postsByLink.set(link, postData)
    }

    // Sort posts by date (newest first)
    const filesList = [...postsByLink.values()].sort(
      (a, b) => new Date(b.date) - new Date(a.date)
    )

    // Save posts list JSON
    fs.writeFileSync(postsFile, JSON.stringify(filesList, null, 2) + '\n')

    console.log('Successfully created JSON file and downloaded images')
  } catch (error) {
    console.error('Error in script:', error)
    process.exit(1)
  }
}

fetchPosts()
