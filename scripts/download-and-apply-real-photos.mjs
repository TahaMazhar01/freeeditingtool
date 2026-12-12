import { createRequire } from 'module';
import { execSync } from 'child_process';
import { randomUUID } from 'crypto';
import fs from 'fs';
import path from 'path';
import { getDatabase } from '../lib/database.js';

const myRequire = createRequire('d:/per/Mycortex repo/web/mycortex-main/package.json');
const sharp = myRequire('sharp');

const PHOTO_CONFIGS = [
  {
    keyword: 'compress images',
    url: 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1600&h=900&q=85',
    source: 'David Marcu / Unsplash CC0',
    description: 'Crisp Scenic Mountain Valley Landscape'
  },
  {
    keyword: 'merge pdf',
    url: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=1600&h=900&q=85',
    source: 'Unsplash CC0',
    description: 'Neatly organized stacked document pages on desk'
  },
  {
    keyword: 'extract mp4 audio',
    url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1600&h=900&q=85',
    source: 'Dmitri Popov / Unsplash CC0',
    description: 'Professional high-fidelity studio headphones'
  },
  {
    keyword: 'ocr made simple',
    url: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1600&h=900&q=85',
    source: 'Aaron Burden / Unsplash CC0',
    description: 'Open journal with clean typography and pen'
  },
  {
    keyword: 'animated gifs',
    url: 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=1600&h=900&q=85',
    source: 'Unsplash CC0',
    description: 'Cinematographer operating professional video camera'
  },
  {
    keyword: 'csv vs json',
    url: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1600&h=900&q=85',
    source: 'Fatos Bytyqi / Unsplash CC0',
    description: 'Clean programming code syntax on developer screen'
  },
  {
    keyword: 'webp vs png vs jpg',
    url: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1600&h=900&q=85',
    source: 'Alexander Wang / Unsplash CC0',
    description: 'High-precision professional optical camera lens'
  },
  {
    keyword: 'split pdf',
    url: 'https://images.unsplash.com/photo-1450133064473-71024230f91b?auto=format&fit=crop&w=1600&h=900&q=85',
    source: 'Scott Graham / Unsplash CC0',
    description: 'Organized stack of clean office document files'
  }
];

async function run() {
  console.log('========================================================');
  console.log('  Downloading and Applying Real HD Open-Source Photos   ');
  console.log('========================================================\n');

  const sql = getDatabase();
  const publicDir = path.resolve(process.cwd(), 'public', 'blog-media');
  if (!fs.existsSync(publicDir)) fs.mkdirSync(publicDir, { recursive: true });

  const tempFile = path.resolve(process.cwd(), 'temp-download.jpg');

  const rows = await sql`
    SELECT id, title, slug, category, scheduled_for, schedule_state 
    FROM blog_posts 
    WHERE schedule_state IN ('queued', 'published') AND scheduled_for IS NOT NULL
    ORDER BY scheduled_for ASC;
  `;

  console.log(`Found ${rows.length} scheduled articles to update with real HD photography:\n`);

  for (const post of rows) {
    const titleLower = post.title.toLowerCase();
    const config = PHOTO_CONFIGS.find(c => titleLower.includes(c.keyword)) || PHOTO_CONFIGS[0];

    console.log(`- Article: "${post.title}"`);
    console.log(`  Target Photo: ${config.description}`);
    console.log(`  Source: ${config.source}`);

    try {
      // Download using curl for rock-solid reliability
      if (fs.existsSync(tempFile)) fs.unlinkSync(tempFile);
      const curlCmd = `curl.exe -L -s --max-time 40 -A "Mozilla/5.0 (Windows NT 10.0; Win64; x64)" "${config.url}" -o "${tempFile}"`;
      execSync(curlCmd, { stdio: 'pipe' });

      if (!fs.existsSync(tempFile) || fs.statSync(tempFile).size < 1000) {
        throw new Error('Downloaded file is empty or missing');
      }

      // Convert and crop to perfect 1600x900 WebP
      const webpBuffer = await sharp(tempFile)
        .resize(1600, 900, { fit: 'cover', position: 'center' })
        .webp({ quality: 86 })
        .toBuffer();

      const mediaId = randomUUID();
      const mediaUrl = `/blog-media/${mediaId}.webp`;

      // Save to disk
      fs.writeFileSync(path.join(publicDir, `${mediaId}.webp`), webpBuffer);

      // Save to blog_media DB table
      await sql`
        INSERT INTO blog_media (id, filename, mime_type, byte_size, data)
        VALUES (${mediaId}, ${`${post.slug}.webp`}, 'image/webp', ${webpBuffer.length}, ${webpBuffer})
        ON CONFLICT (id) DO NOTHING;
      `;

      // Update blog_posts table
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

      console.log(`  ✓ Successfully updated: ${mediaUrl} (${(webpBuffer.length / 1024).toFixed(1)} KB)\n`);
    } catch (err) {
      console.error(`  ✗ Error updating "${post.title}":`, err.message);
    }
  }

  if (fs.existsSync(tempFile)) fs.unlinkSync(tempFile);

  console.log('Finished updating all articles with real open-source HD photography!');
  process.exit(0);
}

run().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
