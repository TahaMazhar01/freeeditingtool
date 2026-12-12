import { generateToolArticle } from '../lib/ai-generator.js';
import { getDatabase } from '../lib/database.js';

const SCHEDULED_PLAN = [
  {
    day: 1,
    topic: 'How to Compress Images for the Web Without Losing Sharpness',
    category: 'Image Editing',
    targetToolPath: '/compress-images',
    image: '/blog/compress-images.jpg'
  },
  {
    day: 2,
    topic: 'Merging PDF Files Online: The Safe, Fast, and Free Method',
    category: 'PDF Tools',
    targetToolPath: '/merge-pdf',
    image: '/blog/compress-pdf.jpg'
  },
  {
    day: 3,
    topic: 'Extracting Audio from Video: Convert MP4 to Clean Audio Instantly',
    category: 'Audio Tools',
    targetToolPath: '/extract-audio',
    image: '/blog/image-formats.jpg'
  },
  {
    day: 4,
    topic: 'OCR Made Simple: How to Turn Scanned Receipts and Notes into Editable Text',
    category: 'OCR & Text',
    targetToolPath: '/image-to-text',
    image: '/blog/image-to-text.jpg'
  },
  {
    day: 5,
    topic: 'How to Make High-Frame Animated GIFs from Video Clips for Social Media',
    category: 'Video Tools',
    targetToolPath: '/video-to-gif',
    image: '/blog/resize-images.jpg'
  },
  {
    day: 6,
    topic: 'CSV vs JSON: Why Modern Workflows Need Both and How to Convert Losslessly',
    category: 'File Converters',
    targetToolPath: '/csv-to-json',
    image: '/blog/csv-to-json.jpg'
  },
  {
    day: 7,
    topic: 'WebP vs PNG vs JPG: How to Pick the Perfect Format for Core Web Vitals',
    category: 'Image Editing',
    targetToolPath: '/png-to-webp',
    image: '/blog/image-formats.jpg'
  }
];

async function run() {
  console.log('====================================================');
  console.log('  FreeEditingTools — 7-Day Autonomous Blog Scheduler');
  console.log('====================================================\n');

  const sql = getDatabase();

  // Starting tomorrow at 10:00 AM PKT (05:00 UTC)
  const baseDate = new Date();
  baseDate.setDate(baseDate.getDate() + 1);

  for (let i = 0; i < SCHEDULED_PLAN.length; i++) {
    const plan = SCHEDULED_PLAN[i];
    const schedDate = new Date(baseDate);
    schedDate.setDate(baseDate.getDate() + i);
    // 10:00 AM PKT = 05:00 UTC
    schedDate.setUTCHours(5, 0, 0, 0);

    const dateStr = schedDate.toLocaleDateString('en-GB', { timeZone: 'Asia/Karachi', day: '2-digit', month: 'short', year: 'numeric' });
    console.log(`[Day ${plan.day}] Generating for: ${dateStr} 10:00 AM PKT`);
    console.log(`  Topic: "${plan.topic}" (${plan.category})...`);

    try {
      await new Promise(r => setTimeout(r, 6000));
      const generated = await generateToolArticle({
        topic: plan.topic,
        category: plan.category,
        targetToolPath: plan.targetToolPath
      });

      const draftObj = {
        title: generated.title,
        slug: generated.slug,
        category: plan.category,
        author: 'FreeEditingTools Editorial',
        excerpt: generated.excerpt,
        featuredImage: plan.image,
        imageAlt: generated.title,
        seoTitle: generated.seoTitle || `${generated.title} | FreeEditingTools`,
        seoDescription: generated.seoDescription || generated.excerpt,
        content: generated.content,
        isPublished: false,
        action: 'schedule',
        scheduledFor: schedDate.toISOString()
      };

      const [row] = await sql`
        INSERT INTO blog_posts (
          title, slug, content, excerpt, featured_image, image_alt, category, author,
          seo_title, seo_description, is_published, scheduled_for, schedule_state,
          draft, scheduled_snapshot, is_ai_generated, updated_at
        ) VALUES (
          ${generated.title},
          ${generated.slug},
          ${generated.content},
          ${generated.excerpt},
          ${plan.image},
          ${generated.title},
          ${plan.category},
          'FreeEditingTools Editorial',
          ${generated.seoTitle || `${generated.title} | FreeEditingTools`},
          ${generated.seoDescription || generated.excerpt},
          false,
          ${schedDate},
          'queued',
          ${sql.json(draftObj)},
          ${sql.json(draftObj)},
          true,
          NOW()
        )
        ON CONFLICT (slug) DO UPDATE SET
          title = EXCLUDED.title,
          content = EXCLUDED.content,
          scheduled_for = EXCLUDED.scheduled_for,
          schedule_state = 'queued',
          draft = EXCLUDED.draft,
          scheduled_snapshot = EXCLUDED.scheduled_snapshot
        RETURNING id, title, slug, scheduled_for;
      `;

      console.log(`  ✅ Queued: "${row.title}" (Release: ${dateStr} 10:00 PKT)`);
      console.log(`  Permalink: /blog/${row.slug}`);
      console.log('----------------------------------------------------');
    } catch (err) {
      console.error(`  ❌ Failed on Day ${plan.day}:`, err.message);
    }
  }

  const [totalQueued] = await sql`SELECT count(*)::int as c FROM blog_posts WHERE schedule_state = 'queued';`;
  console.log(`\n🎉 All scheduled! Total articles currently queued for morning publication: ${totalQueued.c}`);

  await sql.end();
}

run().catch(err => {
  console.error('Fatal scheduler error:', err);
  process.exit(1);
});
