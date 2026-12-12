import { getDatabase } from '../../lib/database.js';
import { getAdminUserFromRequest } from '../../lib/auth.js';
import { extractBlogStructure } from '../../lib/blog-content.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const sql = getDatabase();
    const { slug, preview } = req.query || {};

    if (!slug) {
      return res.status(400).json({ error: 'Slug is required' });
    }

    // Auto-publish any due post just-in-time
    await sql`
      UPDATE blog_posts 
      SET is_published = true, 
          schedule_state = 'published', 
          published_at = COALESCE(scheduled_for, NOW())
      WHERE slug = ${slug} AND schedule_state = 'queued' AND scheduled_for <= NOW();
    `;

    const [post] = await sql`
      SELECT * FROM blog_posts WHERE slug = ${slug} LIMIT 1;
    `;

    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }

    // If not yet published or scheduled:
    const isLive =
      post.is_published &&
      (!post.published_at || new Date(post.published_at) <= new Date());

    if (!isLive) {
      const admin = getAdminUserFromRequest(req);
      if (!admin || preview !== 'scheduled') {
        return res.status(404).json({ error: 'Article not yet published' });
      }
    }

    const draft = post.draft || {};
    const content = draft.content || post.content || '';
    const structure = extractBlogStructure(content);

    return res.status(200).json({
      article: {
        id: post.id,
        title: draft.title || post.title,
        slug: post.slug,
        category: draft.category || post.category,
        author: draft.author || post.author,
        excerpt: draft.excerpt || post.excerpt,
        featuredImage: draft.featuredImage || post.featured_image,
        imageAlt: draft.imageAlt || post.image_alt,
        seoTitle: draft.seoTitle || post.seo_title,
        seoDescription: draft.seoDescription || post.seo_description,
        content: content,
        publishedAt: post.published_at,
        scheduledFor: post.scheduled_for,
        scheduleState: post.schedule_state,
        isScheduled: post.schedule_state === 'queued',
        toc: structure.toc,
        faqs: structure.faqs,
        readingTime: structure.readingTime,
        wordCount: structure.wordCount
      }
    });
  } catch (err) {
    console.error('Error fetching blog by slug:', err);
    return res.status(500).json({ error: 'Failed to fetch article' });
  }
}
