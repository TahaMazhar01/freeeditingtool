import { getDatabase } from '../lib/database.js';
import fs from 'fs';
import path from 'path';

async function main() {
  const sql = getDatabase();
  const rows = await sql`
    SELECT id, title, slug, featured_image, schedule_state, scheduled_for 
    FROM blog_posts 
    WHERE schedule_state IN ('queued', 'published') AND scheduled_for IS NOT NULL
    ORDER BY scheduled_for ASC;
  `;

  console.log(`\nAll ${rows.length} scheduled / recently published articles:\n`);
  for (const r of rows) {
    const fileExists = r.featured_image ? fs.existsSync(path.join(process.cwd(), 'public', r.featured_image)) : false;
    let size = 0;
    if (fileExists) {
      size = (fs.statSync(path.join(process.cwd(), 'public', r.featured_image)).size / 1024).toFixed(1);
    }
    console.log(`- [${r.schedule_state}] "${r.title}"`);
    console.log(`  Date: ${r.scheduled_for}`);
    console.log(`  Image: ${r.featured_image} (Disk: ${fileExists ? `EXISTS, ${size} KB` : 'MISSING'})`);
  }

  process.exit(0);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
