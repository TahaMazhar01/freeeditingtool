import { getDatabase } from '../../lib/database.js';

export default async function handler(req, res) {
  try {
    const sql = getDatabase();

    const dueArticles = await sql`
      SELECT id, title, slug, scheduled_for, schedule_state
      FROM blog_posts
      WHERE schedule_state = 'queued' AND scheduled_for <= NOW();
    `;

    if (dueArticles.length === 0) {
      return res.status(200).json({
        success: true,
        message: 'No scheduled articles due for publication at this time.',
        publishedCount: 0
      });
    }

    const updated = await sql`
      UPDATE blog_posts
      SET is_published = true,
          schedule_state = 'published',
          published_at = COALESCE(scheduled_for, NOW()),
          updated_at = NOW()
      WHERE schedule_state = 'queued' AND scheduled_for <= NOW()
      RETURNING id, title, slug, published_at;
    `;

    console.log(
      `[Cron Publish] Successfully published ${updated.length} scheduled article(s):`,
      updated.map((u) => u.title)
    );

    return res.status(200).json({
      success: true,
      message: `Published ${updated.length} scheduled article(s)`,
      publishedCount: updated.length,
      articles: updated
    });
  } catch (err) {
    console.error('Error in cron publish:', err);
    return res
      .status(500)
      .json({ error: 'Cron publication failed', details: err.message });
  }
}
