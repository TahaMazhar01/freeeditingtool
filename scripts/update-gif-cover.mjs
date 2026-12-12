import { getDatabase } from '../lib/database.js';

async function updateGifPost() {
  const sql = getDatabase();
  const rows = await sql`
    SELECT id, title, featured_image 
    FROM blog_posts 
    WHERE slug = 'create-high-frame-animated-gifs-from-video-clips-for-social-media'
       OR title ILIKE '%animated gifs%';
  `;

  if (rows.length > 0) {
    const post = rows[0];
    const mediaUrl = '/blog-media/4a968382-bdf5-481c-94dd-21ea99dddd3d.webp';
    await sql`
      UPDATE blog_posts
      SET featured_image = ${mediaUrl},
          image_alt = ${post.title},
          draft = jsonb_set(
            jsonb_set(COALESCE(draft, '{}'::jsonb), '{featuredImage}', to_jsonb(${mediaUrl}::text)),
            '{imageAlt}', to_jsonb(${post.title}::text)
          )
      WHERE id = ${post.id};
    `;
    console.log(`Updated GIF post "${post.title}" to ${mediaUrl}`);
  }
  process.exit(0);
}

updateGifPost().catch(err => {
  console.error(err);
  process.exit(1);
});
