import { getDatabase } from '../../lib/database.js';
import { getAdminUserFromRequest } from '../../lib/auth.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const sql = getDatabase();
    const { category, search, preview } = req.query || {};

    // Auto-publish any due scheduled posts just-in-time
    await sql`
      UPDATE blog_posts 
      SET is_published = true, 
          schedule_state = 'published', 
          published_at = COALESCE(scheduled_for, NOW())
      WHERE schedule_state = 'queued' AND scheduled_for <= NOW();
    `;

    // Admin scheduled preview mode
    if (preview === 'scheduled') {
      const admin = getAdminUserFromRequest(req);
      if (!admin) {
        return res
          .status(401)
          .json({
            error: 'Admin authentication required to preview scheduled feed'
          });
      }

      const scheduledRows = await sql`
        SELECT 
          id, title, slug, excerpt, featured_image, image_alt, category, author,
          seo_title, seo_description, scheduled_for, schedule_state, draft, updated_at
        FROM blog_posts
        WHERE schedule_state = 'queued'
        ORDER BY scheduled_for ASC;
      `;

      const articles = scheduledRows.map((row) => {
        const d = row.draft || {};
        return {
          id: row.id,
          title: d.title || row.title,
          slug: d.slug || row.slug,
          excerpt: d.excerpt || row.excerpt,
          featuredImage: d.featuredImage || row.featured_image,
          imageAlt: d.imageAlt || row.image_alt,
          category: d.category || row.category,
          author: d.author || row.author,
          scheduledFor: row.scheduled_for,
          scheduleState: row.schedule_state,
          isScheduled: true
        };
      });

      return res.status(200).json({ articles, isScheduledPreview: true });
    }

    // Standard public listing
    let querySql;
    if (category && category !== 'All') {
      querySql = sql`
        SELECT id, title, slug, excerpt, featured_image, image_alt, category, author, published_at, updated_at
        FROM blog_posts
        WHERE is_published = true AND published_at <= NOW() AND category = ${category}
        ORDER BY published_at DESC;
      `;
    } else {
      querySql = sql`
        SELECT id, title, slug, excerpt, featured_image, image_alt, category, author, published_at, updated_at
        FROM blog_posts
        WHERE is_published = true AND published_at <= NOW()
        ORDER BY published_at DESC;
      `;
    }

    const rows = await querySql;

    const articles = rows.map((r) => ({
      id: r.id,
      title: r.title,
      slug: r.slug,
      excerpt: r.excerpt,
      featuredImage: r.featured_image,
      imageAlt: r.image_alt,
      category: r.category,
      author: r.author,
      date: r.published_at
        ? new Date(r.published_at).toISOString().split('T')[0]
        : '2026-10-12',
      publishedAt: r.published_at
    }));

    return res.status(200).json({ articles });
  } catch (err) {
    console.error('Error fetching blogs:', err);
    return res.status(500).json({ error: 'Failed to fetch blogs' });
  }
}
