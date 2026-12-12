import { getDatabase } from '../../../lib/database.js';
import { getAdminUserFromRequest } from '../../../lib/auth.js';

export default async function handler(req, res) {
  const admin = getAdminUserFromRequest(req);
  if (!admin) {
    return res
      .status(401)
      .json({ error: 'Unauthorized. Admin session required.' });
  }

  const sql = getDatabase();

  if (req.method === 'GET') {
    try {
      const { status = 'all', search } = req.query || {};

      let rows;
      if (status === 'scheduled') {
        rows = await sql`
          SELECT id, title, slug, category, author, schedule_state, scheduled_for, updated_at, draft, is_ai_generated
          FROM blog_posts
          WHERE schedule_state = 'queued'
          ORDER BY scheduled_for ASC;
        `;
      } else if (status === 'published') {
        rows = await sql`
          SELECT id, title, slug, category, author, schedule_state, published_at, updated_at, draft, is_ai_generated
          FROM blog_posts
          WHERE is_published = true AND (schedule_state = 'published' OR schedule_state IS NULL)
          ORDER BY published_at DESC;
        `;
      } else if (status === 'draft') {
        rows = await sql`
          SELECT id, title, slug, category, author, schedule_state, updated_at, draft, is_ai_generated
          FROM blog_posts
          WHERE (is_published = false OR schedule_state = 'draft') AND schedule_state != 'queued' AND schedule_state != 'trash'
          ORDER BY updated_at DESC;
        `;
      } else if (status === 'trash') {
        rows = await sql`
          SELECT id, title, slug, category, author, schedule_state, updated_at, draft, is_ai_generated
          FROM blog_posts
          WHERE schedule_state = 'trash'
          ORDER BY updated_at DESC;
        `;
      } else {
        // all active articles
        rows = await sql`
          SELECT id, title, slug, category, author, schedule_state, is_published, published_at, scheduled_for, updated_at, draft, is_ai_generated
          FROM blog_posts
          WHERE schedule_state != 'trash' OR schedule_state IS NULL
          ORDER BY updated_at DESC;
        `;
      }

      // Fetch count summaries
      const [counts] = await sql`
        SELECT 
          COUNT(*)::int as total,
          COUNT(*) FILTER (WHERE is_published = true AND (schedule_state = 'published' OR schedule_state IS NULL))::int as published,
          COUNT(*) FILTER (WHERE schedule_state = 'queued')::int as scheduled,
          COUNT(*) FILTER (WHERE (is_published = false OR schedule_state = 'draft') AND schedule_state != 'queued' AND schedule_state != 'trash')::int as drafts,
          COUNT(*) FILTER (WHERE schedule_state = 'trash')::int as trash
        FROM blog_posts;
      `;

      const articles = rows.map((r) => {
        const d = r.draft || {};
        return {
          id: r.id,
          title: d.title || r.title,
          slug: d.slug || r.slug,
          category: d.category || r.category || 'Editing Guides',
          author: d.author || r.author || 'FreeEditingTools Team',
          featuredImage: d.featuredImage || '',
          scheduleState:
            r.schedule_state || (r.is_published ? 'published' : 'draft'),
          isPublished: r.is_published,
          publishedAt: r.published_at,
          scheduledFor: r.scheduled_for,
          updatedAt: r.updated_at,
          isAiGenerated: r.is_ai_generated
        };
      });

      return res.status(200).json({ articles, counts: counts || {} });
    } catch (err) {
      console.error('Error fetching admin blog list:', err);
      return res.status(500).json({ error: 'Failed to fetch blogs' });
    }
  }

  if (req.method === 'POST') {
    try {
      let body = req.body;
      if (typeof body === 'string') {
        try {
          body = JSON.parse(body);
        } catch {}
      }

      const {
        title,
        slug: rawSlug,
        content = '',
        excerpt = '',
        featuredImage = '',
        imageAlt = '',
        category = 'Editing Guides',
        author = 'FreeEditingTools Team',
        seoTitle = '',
        seoDescription = '',
        action = 'draft', // 'draft', 'publish', 'schedule'
        scheduledFor = null,
        isAiGenerated = false
      } = body || {};

      if (!title) {
        return res.status(400).json({ error: 'Title is required' });
      }

      const slug = (rawSlug || title)
        .toLowerCase()
        .replace(/[^\w\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/^-+|-+$/g, '');

      const isPublish = action === 'publish';
      const isSchedule = action === 'schedule' && scheduledFor;

      const scheduleState = isSchedule
        ? 'queued'
        : isPublish
          ? 'published'
          : 'draft';
      const isPublished = isPublish;
      const publishedAt = isPublish ? new Date() : null;
      const scheduledDate = isSchedule ? new Date(scheduledFor) : null;

      const draftObj = {
        title,
        slug,
        content,
        excerpt,
        featuredImage,
        imageAlt,
        category,
        author,
        seoTitle: seoTitle || `${title} | FreeEditingTools`,
        seoDescription: seoDescription || excerpt,
        action,
        scheduledFor: scheduledDate ? scheduledDate.toISOString() : null
      };

      const [newRow] = await sql`
        INSERT INTO blog_posts (
          title, slug, content, excerpt, featured_image, image_alt, category, author,
          seo_title, seo_description, is_published, published_at, scheduled_for,
          schedule_state, draft, scheduled_snapshot, is_ai_generated, updated_at
        ) VALUES (
          ${title},
          ${slug},
          ${content},
          ${excerpt},
          ${featuredImage},
          ${imageAlt},
          ${category},
          ${author},
          ${seoTitle || `${title} | FreeEditingTools`},
          ${seoDescription || excerpt},
          ${isPublished},
          ${publishedAt},
          ${scheduledDate},
          ${scheduleState},
          ${sql.json(draftObj)},
          ${isSchedule ? sql.json(draftObj) : null},
          ${isAiGenerated},
          NOW()
        )
        RETURNING id, title, slug, schedule_state;
      `;

      return res.status(201).json({ success: true, post: newRow });
    } catch (err) {
      console.error('Error creating post:', err);
      return res
        .status(500)
        .json({ error: err.message || 'Failed to create post' });
    }
  }

  return res.status(405).json({ error: 'Method Not Allowed' });
}
