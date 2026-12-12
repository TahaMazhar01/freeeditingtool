import postgres from 'postgres';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

// Load .env.local
const envFile = path.join(rootDir, '.env.local');
if (fs.existsSync(envFile)) {
  const content = fs.readFileSync(envFile, 'utf8');
  for (const line of content.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const [key, ...rest] = trimmed.split('=');
    if (key && rest.length > 0) {
      process.env[key.trim()] = rest.join('=').trim();
    }
  }
}

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
  console.error('ERROR: DATABASE_URL not found in .env.local');
  process.exit(1);
}

const sql = postgres(DATABASE_URL);

async function init() {
  console.log('Connecting to isolated FreeEditingTools database...');
  const [currDb] = await sql`SELECT current_database() as db;`;
  console.log(`Connected to database: "${currDb.db}"`);

  if (currDb.db !== 'freeeditingtools') {
    throw new Error(`CRITICAL: Expected to connect to "freeeditingtools" database, but connected to "${currDb.db}". Aborting for safety.`);
  }

  console.log('Creating schema and tables for FreeEditingTools...');

  await sql`
    CREATE TABLE IF NOT EXISTS blog_posts (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      title TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      content TEXT,
      excerpt TEXT,
      featured_image TEXT,
      image_alt TEXT,
      category TEXT,
      author TEXT DEFAULT 'FreeEditingTools Team',
      seo_title TEXT,
      seo_description TEXT,
      published_at TIMESTAMPTZ,
      is_published BOOLEAN DEFAULT false,
      is_ai_generated BOOLEAN DEFAULT false,
      scheduled_for TIMESTAMPTZ,
      schedule_state TEXT,
      scheduled_snapshot JSONB,
      draft JSONB,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW()
    );
  `;

  await sql`
    CREATE INDEX IF NOT EXISTS idx_blog_posts_slug ON blog_posts(slug);
  `;
  await sql`
    CREATE INDEX IF NOT EXISTS idx_blog_posts_published ON blog_posts(is_published, published_at DESC);
  `;
  await sql`
    CREATE INDEX IF NOT EXISTS idx_blog_posts_scheduled ON blog_posts(schedule_state, scheduled_for ASC);
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS blog_media (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      filename TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      byte_size INTEGER NOT NULL,
      data BYTEA NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
  `;

  console.log('Tables created successfully in "freeeditingtools" database!');

  // Now migrate the 6 static posts from blogPosts.json
  const jsonPath = path.join(rootDir, 'src', 'content', 'blogPosts.json');
  if (fs.existsSync(jsonPath)) {
    const staticPosts = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
    console.log(`Migrating ${staticPosts.length} existing static posts into database...`);

    for (const post of staticPosts) {
      // Convert sections into HTML content
      let html = `<p class="lead">${post.intro || ''}</p>`;
      if (Array.isArray(post.sections)) {
        for (const sec of post.sections) {
          html += `<h2>${sec.heading}</h2>`;
          if (Array.isArray(sec.paragraphs)) {
            for (const p of sec.paragraphs) {
              html += `<p>${p}</p>`;
            }
          }
          if (sec.reference) {
            html += `<p><em>Reference: <a href="${sec.reference.url}" target="_blank" rel="noopener noreferrer">${sec.reference.label}</a></em></p>`;
          }
        }
      }

      const publishedAt = post.date ? new Date(post.date + 'T10:00:00Z') : new Date('2026-10-12T10:00:00Z');
      const featuredImage = post.slug ? `/blog/${post.slug}.jpg` : '';

      const draftObj = {
        title: post.title,
        slug: post.slug,
        category: post.category || 'Editing Guides',
        author: post.author || 'FreeEditingTools Team',
        excerpt: post.excerpt || '',
        featuredImage: featuredImage,
        imageAlt: post.imageAlt || post.title,
        seoTitle: `${post.title} | FreeEditingTools`,
        seoDescription: post.excerpt || '',
        content: html,
        isPublished: true,
        publishedAt: publishedAt.toISOString()
      };

      await sql`
        INSERT INTO blog_posts (
          title, slug, content, excerpt, featured_image, image_alt, category, author,
          seo_title, seo_description, published_at, is_published, schedule_state, draft
        ) VALUES (
          ${post.title},
          ${post.slug},
          ${html},
          ${post.excerpt || ''},
          ${featuredImage},
          ${post.imageAlt || post.title},
          ${post.category || 'Editing Guides'},
          ${post.author || 'FreeEditingTools Team'},
          ${post.title + ' | FreeEditingTools'},
          ${post.excerpt || ''},
          ${publishedAt},
          true,
          'published',
          ${sql.json(draftObj)}
        )
        ON CONFLICT (slug) DO UPDATE SET
          title = EXCLUDED.title,
          content = EXCLUDED.content,
          draft = EXCLUDED.draft;
      `;
      console.log(`  - Migrated: "${post.title}" (${post.slug})`);
    }
  }

  const [count] = await sql`SELECT count(*)::int as total FROM blog_posts;`;
  console.log(`\nVerification: Total blog posts in "freeeditingtools" database: ${count.total}`);

  await sql.end();
  console.log('Database initialization & migration complete!');
}

init().catch(err => {
  console.error('Fatal initialization error:', err);
  process.exit(1);
});
