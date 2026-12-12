import { createRequire } from 'module';
import { randomUUID } from 'crypto';
import fs from 'fs';
import path from 'path';
import { getDatabase } from '../lib/database.js';

const myRequire = createRequire('d:/per/Mycortex repo/web/mycortex-main/package.json');
const sharp = myRequire('sharp');

// Verified, high-resolution royalty-free photography mapping
const PHOTO_MAPPINGS = [
  {
    keywordMatch: 'compress images',
    photoUrl: 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1600&h=900&q=85',
    credit: 'Photo by David Marcu on Unsplash (High Detail Landscape)'
  },
  {
    keywordMatch: 'merge pdf',
    photoUrl: 'https://images.unsplash.com/photo-1568667256549-094345857637?auto=format&fit=crop&w=1600&h=900&q=85',
    credit: 'Photo by Scott Graham on Unsplash (Organized Office Documents)'
  },
  {
    keywordMatch: 'extract mp4 audio',
    photoUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1600&h=900&q=85',
    credit: 'Photo by C-P on Unsplash (Professional Studio Headphones)'
  },
  {
    keywordMatch: 'ocr made simple',
    photoUrl: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1600&h=900&q=85',
    credit: 'Photo by Aaron Burden on Unsplash (Open Journal & Typography)'
  },
  {
    keywordMatch: 'animated gifs',
    photoUrl: 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=1600&h=900&q=85',
    credit: 'Photo by Kyle Loftus on Unsplash (Cinematography Video Rig)'
  },
  {
    keywordMatch: 'csv vs json',
    photoUrl: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1600&h=900&q=85',
    credit: 'Photo by Fatos Bytyqi on Unsplash (Code & Data Development Workspace)'
  },
  {
    keywordMatch: 'webp vs png vs jpg',
    photoUrl: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1600&h=900&q=85',
    credit: 'Photo by Alexander Dummer on Unsplash (High-End Camera Lens Optical Clarity)'
  },
  {
    keywordMatch: 'split pdf',
    photoUrl: 'https://images.unsplash.com/photo-1450133064473-71024230f91b?auto=format&fit=crop&w=1600&h=900&q=85',
    credit: 'Photo by Scott Graham on Unsplash (Document Sheets & Organized Paperwork)'
  }
];

async function run() {
  console.log('====================================================');
  console.log('  Replacing with Real HD Internet Photography       ');
  console.log('====================================================\n');

  const sql = getDatabase();
  const publicDir = path.resolve(process.cwd(), 'public', 'blog-media');
  if (!fs.existsSync(publicDir)) fs.mkdirSync(publicDir, { recursive: true });

  const rows = await sql`
    SELECT id, title, slug, category, scheduled_for, schedule_state 
    FROM blog_posts 
    WHERE schedule_state IN ('queued', 'published') AND scheduled_for IS NOT NULL
    ORDER BY scheduled_for ASC;
  `;

  console.log(`Found ${rows.length} scheduled/recent articles.\n`);

  for (const post of rows) {
    const titleLower = post.title.toLowerCase();
    const match = PHOTO_MAPPINGS.find(m => titleLower.includes(m.keywordMatch)) || PHOTO_MAPPINGS[0];

    console.log(`- Article: "${post.title}"`);
    console.log(`  Downloading HD photo from: ${match.photoUrl.slice(0, 60)}...`);

    const res = await fetch(match.photoUrl);
    if (!res.ok) {
      console.error(`  Failed to download: HTTP ${res.status}`);
      continue;
    }

    const inputBuffer = Buffer.from(await res.arrayBuffer());

    // Convert and optimize via sharp
    const webpBuffer = await sharp(inputBuffer)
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

    console.log(`  ✓ Updated to real HD photo: ${mediaUrl} (${(webpBuffer.length / 1024).toFixed(1)} KB)`);
    console.log(`    Credit: ${match.credit}\n`);
  }

  console.log('All articles now have authentic, high-definition real photography!');
  process.exit(0);
}

run().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
