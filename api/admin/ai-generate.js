import { getAdminUserFromRequest } from '../../lib/auth.js';
import { generateToolArticle } from '../../lib/ai-generator.js';
import { getDatabase } from '../../lib/database.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const admin = getAdminUserFromRequest(req);
  if (!admin) {
    return res
      .status(401)
      .json({ error: 'Unauthorized. Admin session required.' });
  }

  try {
    let body = req.body;
    if (typeof body === 'string') {
      try {
        body = JSON.parse(body);
      } catch {}
    }

    const {
      topic,
      category,
      targetToolPath,
      autoSave = false,
      scheduleDate = null
    } = body || {};

    if (!topic) {
      return res.status(400).json({ error: 'Topic is required' });
    }

    console.log(
      `[AI Generator] Drafting article on: "${topic}" (${category})...`
    );
    const generated = await generateToolArticle({
      topic,
      category,
      targetToolPath
    });

    if (autoSave) {
      const sql = getDatabase();
      const isSchedule = !!scheduleDate;
      const scheduledFor = isSchedule ? new Date(scheduleDate) : null;
      const scheduleState = isSchedule ? 'queued' : 'draft';

      const draftObj = {
        title: generated.title,
        slug: generated.slug,
        category: generated.category || category || 'Editing Guides',
        author: 'FreeEditingTools AI',
        excerpt: generated.excerpt || '',
        featuredImage: '/blog/compress-images.jpg',
        imageAlt: generated.title,
        seoTitle: generated.seoTitle || `${generated.title} | FreeEditingTools`,
        seoDescription: generated.seoDescription || generated.excerpt,
        content: generated.content,
        isPublished: false,
        scheduledFor: scheduledFor ? scheduledFor.toISOString() : null
      };

      const [newRow] = await sql`
        INSERT INTO blog_posts (
          title, slug, content, excerpt, featured_image, image_alt, category, author,
          seo_title, seo_description, is_published, scheduled_for, schedule_state,
          draft, scheduled_snapshot, is_ai_generated, updated_at
        ) VALUES (
          ${generated.title},
          ${generated.slug},
          ${generated.content},
          ${generated.excerpt || ''},
          '/blog/compress-images.jpg',
          ${generated.title},
          ${generated.category || category || 'Editing Guides'},
          'FreeEditingTools AI',
          ${generated.seoTitle || `${generated.title} | FreeEditingTools`},
          ${generated.seoDescription || generated.excerpt},
          false,
          ${scheduledFor},
          ${scheduleState},
          ${sql.json(draftObj)},
          ${isSchedule ? sql.json(draftObj) : null},
          true,
          NOW()
        )
        RETURNING id, title, slug, schedule_state, scheduled_for;
      `;

      return res
        .status(200)
        .json({ success: true, generated, savedPost: newRow });
    }

    return res.status(200).json({ success: true, generated });
  } catch (err) {
    console.error('Error in AI generate:', err);
    return res
      .status(500)
      .json({ error: err.message || 'Failed to generate article' });
  }
}
