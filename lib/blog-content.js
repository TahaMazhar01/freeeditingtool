export function extractBlogStructure(html) {
  if (!html) return { toc: [], faqs: [], wordCount: 0, readingTime: 1 };

  // Calculate plain text and word count
  const plainText = html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const words = plainText.split(/\s+/).filter(Boolean).length;
  const readingTime = Math.max(1, Math.ceil(words / 220));

  // Extract H2 headings for Table of Contents
  const h2Regex = /<h2\b[^>]*>([\s\S]*?)<\/h2>/gi;
  const toc = [];
  let match;
  while ((match = h2Regex.exec(html)) !== null) {
    const rawHeading = match[1].replace(/<[^>]+>/g, '').trim();
    const id = rawHeading
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-');
    if (rawHeading) {
      toc.push({ heading: rawHeading, id });
    }
  }

  // Extract FAQs for Schema Markup
  const faqs = [];
  const faqSectionMatch = html.match(
    /<h2\b[^>]*>(?:Frequently Asked Questions|FAQs|Common Questions)[\s\S]*$/i
  );
  if (faqSectionMatch) {
    const faqHtml = faqSectionMatch[0];
    const qRegex = /<h3\b[^>]*>([\s\S]*?)<\/h3>\s*<p\b[^>]*>([\s\S]*?)<\/p>/gi;
    let qMatch;
    while ((qMatch = qRegex.exec(faqHtml)) !== null) {
      const question = qMatch[1].replace(/<[^>]+>/g, '').trim();
      const answer = qMatch[2].replace(/<[^>]+>/g, '').trim();
      if (question && answer) {
        faqs.push({ question, answer });
      }
    }
  }

  return { toc, faqs, wordCount: words, readingTime };
}
