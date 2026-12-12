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
  const { id } = req.query || {};

  if (!id) {
    return res.status(400).json({ error: 'Post ID is required' });
  }

  if (req.method === 'GET') {
    try {
      const [row] = await sql`
        SELECT * FROM blog_posts WHERE id = ${id} LIMIT 1;
      `;
      if (!row) return res.status(404).json({ error: 'Post not found' });

      const d = row.draft || {};
      return res.status(200).json({
        post: {
          id: row.id,
          title: d.title || row.title,
          slug: d.slug || row.slug,
          content: d.content || row.content,
          excerpt: d.excerpt || row.excerpt,
          featuredImage: d.featuredImage || row.featured_image,
          imageAlt: d.imageAlt || row.image_alt,
          category: d.category || row.category,
          author: d.author || row.author,
          seoTitle: d.seoTitle || row.seo_title,
          seoDescription: d.seoDescription || row.seo_description,
          scheduleState: row.schedule_state,
          isPublished: row.is_published,
          publishedAt: row.published_at,
          scheduledFor: row.scheduled_for,
          updatedAt: row.updated_at
        }
      });
    } catch (err) {
      console.error('Error fetching post:', err);
      return res.status(500).json({ error: 'Failed to fetch post' });
    }
  }

  if (req.method === 'PUT') {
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
        action = 'draft',
        scheduledFor = null
      } = body || {};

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

      const [updated] = await sql`
        UPDATE blog_posts SET
          title = ${title},
          slug = ${slug},
          content = ${content},
          excerpt = ${excerpt},
          featured_image = ${featuredImage},
          image_alt = ${imageAlt},
          category = ${category},
          author = ${author},
          seo_title = ${seoTitle || `${title} | FreeEditingTools`},
          seo_description = ${seoDescription || excerpt},
          is_published = ${isPublished},
          published_at = CASE WHEN ${isPublish} THEN NOW() ELSE published_at END,
          scheduled_for = ${scheduledDate},
          schedule_state = ${scheduleState},
          draft = ${sql.json(draftObj)},
          scheduled_snapshot = CASE WHEN ${isSchedule} THEN ${sql.json(draftObj)} ELSE scheduled_snapshot END,
          updated_at = NOW()
        WHERE id = ${id}
        RETURNING id, title, slug, schedule_state;
      `;

      return res.status(200).json({ success: true, post: updated });
    } catch (err) {
      console.error('Error updating post:', err);
      return res
        .status(500)
        .json({ error: err.message || 'Failed to update post' });
    }
  }

  if (req.method === 'DELETE') {
    try {
      const { permanent } = req.query || {};

      if (permanent === 'true') {
        await sql`DELETE FROM blog_posts WHERE id = ${id};`;
        return res
          .status(200)
          .json({ success: true, message: 'Permanently deleted' });
      } else {
        await sql`UPDATE blog_posts SET schedule_state = 'trash', updated_at = NOW() WHERE id = ${id};`;
        return res
          .status(200)
          .json({ success: true, message: 'Moved to trash' });
      }
    } catch (err) {
      console.error('Error deleting post:', err);
      return res.status(500).json({ error: 'Failed to delete post' });
    }
  }

  return res.status(405).json({ error: 'Method Not Allowed' });
}
