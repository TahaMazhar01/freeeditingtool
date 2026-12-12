import fs from 'fs';
import path from 'path';

function loadEnv() {
  if (process.env.GROQ_API_KEY) return;
  try {
    const envPath = path.resolve(process.cwd(), '.env.local');
    if (fs.existsSync(envPath)) {
      const content = fs.readFileSync(envPath, 'utf8');
      for (const line of content.split('\n')) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        const [k, ...v] = trimmed.split('=');
        if (k && v.length) process.env[k.trim()] = v.join('=').trim();
      }
    }
  } catch {}
}

const AVAILABLE_TOOLS = [
  {
    name: 'Compress Images',
    path: '/compress-images',
    category: 'image-generic'
  },
  { name: 'Resize Images', path: '/resize-images', category: 'image-generic' },
  { name: 'Crop Image', path: '/crop-image', category: 'image-generic' },
  { name: 'Convert JPG to PNG', path: '/jpg-to-png', category: 'converters' },
  { name: 'Convert PNG to WebP', path: '/png-to-webp', category: 'converters' },
  { name: 'Convert HEIC to JPG', path: '/heic-to-jpg', category: 'converters' },
  { name: 'Compress PDF', path: '/compress-pdf', category: 'pdf' },
  { name: 'Merge PDF', path: '/merge-pdf', category: 'pdf' },
  { name: 'Split PDF', path: '/split-pdf', category: 'pdf' },
  { name: 'PDF to Image', path: '/pdf-to-image', category: 'pdf' },
  { name: 'Image to PDF', path: '/image-to-pdf', category: 'pdf' },
  {
    name: 'Image to Text (OCR)',
    path: '/image-to-text',
    category: 'image-generic'
  },
  { name: 'Trim Video', path: '/trim-video', category: 'video' },
  { name: 'Convert Video to GIF', path: '/video-to-gif', category: 'video' },
  {
    name: 'Extract Audio from Video',
    path: '/extract-audio',
    category: 'audio'
  },
  { name: 'Trim Audio', path: '/trim-audio', category: 'audio' },
  { name: 'CSV to JSON Converter', path: '/csv-to-json', category: 'csv' },
  { name: 'JSON to CSV Converter', path: '/json-to-csv', category: 'json' },
  { name: 'Format JSON', path: '/json-formatter', category: 'json' },
  {
    name: 'Word Counter & Diff Checker',
    path: '/text-diff',
    category: 'string'
  }
];

export async function generateToolArticle({ topic, category, targetToolPath }) {
  loadEnv();
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    throw new Error('GROQ_API_KEY is not configured in .env.local');
  }

  const prompt = `You are a Senior Technical Writer and SEO Strategist for FreeEditingTools (www.freeeditingtools.com), a web platform providing free, fast, in-browser utilities for images, PDF, video, audio, and documents.

TOPIC / FOCUS: "${topic || 'Practical Guide to Modern Online Media Editing'}"
CATEGORY: "${category || 'Image Editing'}"
RELEVANT ON-SITE TOOL: ${targetToolPath || '/compress-images'}

Available on-site tools for internal links:
${AVAILABLE_TOOLS.map((t) => `- ${t.name}: ${t.path}`).join('\n')}

INSTRUCTIONS:
1. Write a comprehensive, practical, user-first guide (1,000 to 1,400 words).
2. Maintain an authoritative yet friendly tone. Avoid fluff, filler, or robotic repetition.
3. Include natural internal markdown links to 2-3 relevant tools from the list above using standard HTML <a href="...">...</a>.
4. Structure with clear semantic HTML:
   - <p class="lead">Introduction hooking the reader and setting real-world expectations.</p>
   - 4 to 5 main sections using <h2> with descriptive, keyword-rich headings.
   - Practical step-by-step guidance using <h3> and ordered or unordered lists.
   - Real-world comparisons (e.g. WebP vs PNG, lossy vs lossless compression, DPI vs pixel dimensions).
   - A concluding summary.
   - EXACTLY 3 "Frequently Asked Questions" at the end, structured strictly as:
     <h2>Frequently Asked Questions</h2>
     <h3>Question text?</h3>
     <p>Direct, concise, and helpful answer (under 50 words).</p>
5. Output ONLY valid JSON in this exact structure with NO markdown code backticks around it:
{
  "title": "Compelling Click-Worthy SEO Title (50-60 chars)",
  "slug": "url-friendly-lowercase-slug-without-symbols",
  "category": "Category Name",
  "excerpt": "A crisp summary of the article (120-140 chars)",
  "seoTitle": "Title | FreeEditingTools",
  "seoDescription": "High-intent meta description under 155 characters with a clear call-to-action.",
  "content": "<p class=\\"lead\\">...</p><h2>...</h2>..."
}`;

  const response = await fetch(
    'https://api.groq.com/openai/v1/chat/completions',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'openai/gpt-oss-120b',
        messages: [
          {
            role: 'system',
            content:
              'You are an expert technical editor. Respond with pure JSON only, without markdown fence blocks.'
          },
          { role: 'user', content: prompt }
        ],
        response_format: { type: 'json_object' },
        reasoning_effort: 'low',
        temperature: 0.6,
        max_tokens: 6000
      })
    }
  );

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Groq API failed: ${response.status} - ${errorText}`);
  }

  const data = await response.json();
  const rawText = data.choices?.[0]?.message?.content || '';

  // Clean JSON
  const cleanedText = rawText
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  return JSON.parse(cleanedText);
}
