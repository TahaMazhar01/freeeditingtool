import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminLayout from './AdminLayout';
import './admin.css';

const PRESET_TOPICS = [
  {
    topic:
      'How to Extract Crystal Clear Audio from Any Video File in Your Browser',
    category: 'Audio Tools',
    tool: '/extract-audio'
  },
  {
    topic: 'The Ultimate Guide to Merging Multiple PDFs Without Losing Quality',
    category: 'PDF Tools',
    tool: '/merge-pdf'
  },
  {
    topic:
      'WebP vs PNG vs JPG: Which Image Format Should You Use for Fast Web Speeds',
    category: 'Image Editing',
    tool: '/png-to-webp'
  },
  {
    topic:
      'How to Extract Clean Text from Screenshots and Scanned Documents with OCR',
    category: 'OCR & Text',
    tool: '/image-to-text'
  },
  {
    topic: 'How to Convert Any Video to a Lightweight Animated GIF for the Web',
    category: 'Video Tools',
    tool: '/video-to-gif'
  },
  {
    topic:
      'Step-by-Step Guide to Converting CSV Spreadsheets into Clean JSON Objects',
    category: 'File Converters',
    tool: '/csv-to-json'
  }
];

export default function AdminAIAutomation() {
  const [topic, setTopic] = useState('');
  const [category, setCategory] = useState('Image Editing');
  const [targetToolPath, setTargetToolPath] = useState('/compress-images');
  const [scheduleDate, setScheduleDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handlePresetSelect = (preset: (typeof PRESET_TOPICS)[0]) => {
    setTopic(preset.topic);
    setCategory(preset.category);
    setTargetToolPath(preset.tool);
  };

  const handleGenerate = async (autoSave: boolean) => {
    if (!topic) {
      alert('Please enter or select a topic');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const res = await fetch('/api/admin/ai-generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic,
          category,
          targetToolPath,
          autoSave,
          scheduleDate: autoSave && scheduleDate ? scheduleDate : null
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Generation failed');

      setResult(data);
      if (autoSave) {
        alert(
          scheduleDate
            ? 'Article generated and scheduled!'
            : 'Article generated and saved as draft!'
        );
      }
    } catch (err: any) {
      setError(err.message || 'Generation error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminLayout>
      <div style={{ marginBottom: 20 }}>
        <h1
          style={{
            fontSize: '1.6rem',
            fontWeight: 700,
            color: '#182347',
            margin: 0
          }}
        >
          🤖 AI Editorial Studio for FreeEditingTools
        </h1>
        <p style={{ color: '#58617A', fontSize: '0.88rem', margin: '4px 0 0' }}>
          Autonomous technical article generation powered by Groq Llama 3.3.
          Drafts rankable, 1,200+ word practical tutorials linking back to your
          on-site tools.
        </p>
      </div>

      {error && (
        <div
          style={{
            background: '#FFEBEE',
            color: '#C62828',
            padding: '12px 16px',
            borderRadius: 8,
            marginBottom: 16
          }}
        >
          ⚠️ {error}
        </div>
      )}

      <div
        style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.8fr', gap: 24 }}
      >
        {/* Controls Card */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div
            style={{
              background: '#ffffff',
              padding: 20,
              borderRadius: 12,
              border: '1px solid #E8E4D9'
            }}
          >
            <h3
              style={{
                fontSize: '1rem',
                fontWeight: 700,
                color: '#182347',
                margin: '0 0 12px'
              }}
            >
              💡 Preset High-Intent Tool Topics
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {PRESET_TOPICS.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handlePresetSelect(preset)}
                  style={{
                    textAlign: 'left',
                    background: topic === preset.topic ? '#F5EDD4' : '#FBF9F5',
                    border: '1px solid',
                    borderColor: topic === preset.topic ? '#D4AF37' : '#E8E4D9',
                    borderRadius: 8,
                    padding: '10px 12px',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <div
                    style={{
                      fontWeight: 600,
                      fontSize: '0.86rem',
                      color: '#182347'
                    }}
                  >
                    {preset.topic}
                  </div>
                  <div
                    style={{
                      fontSize: '0.75rem',
                      color: '#58617A',
                      marginTop: 4
                    }}
                  >
                    Category: {preset.category} • Target Tool: {preset.tool}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div
            style={{
              background: '#ffffff',
              padding: 20,
              borderRadius: 12,
              border: '1px solid #E8E4D9'
            }}
          >
            <h3
              style={{
                fontSize: '1rem',
                fontWeight: 700,
                color: '#182347',
                margin: '0 0 16px'
              }}
            >
              ⚙️ Generation Parameters
            </h3>

            <div style={{ marginBottom: 14 }}>
              <label
                style={{
                  display: 'block',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  color: '#182347',
                  marginBottom: 4
                }}
              >
                Article Topic / Target Keyword *
              </label>
              <textarea
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                rows={3}
                placeholder="e.g. How to Trim Videos Online Without Installing Software"
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: 6,
                  border: '1px solid #D1CBBF',
                  fontSize: '0.88rem',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            <div style={{ marginBottom: 14 }}>
              <label
                style={{
                  display: 'block',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  color: '#182347',
                  marginBottom: 4
                }}
              >
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 10px',
                  borderRadius: 6,
                  border: '1px solid #D1CBBF',
                  fontSize: '0.88rem',
                  boxSizing: 'border-box'
                }}
              >
                <option value="Image Editing">Image Editing</option>
                <option value="PDF Tools">PDF Tools</option>
                <option value="Video Tools">Video Tools</option>
                <option value="Audio Tools">Audio Tools</option>
                <option value="File Converters">File Converters</option>
                <option value="OCR & Text">OCR & Text</option>
              </select>
            </div>

            <div style={{ marginBottom: 14 }}>
              <label
                style={{
                  display: 'block',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  color: '#182347',
                  marginBottom: 4
                }}
              >
                Primary Internal Tool to Promote
              </label>
              <input
                type="text"
                value={targetToolPath}
                onChange={(e) => setTargetToolPath(e.target.value)}
                placeholder="/compress-images"
                style={{
                  width: '100%',
                  padding: '8px 10px',
                  borderRadius: 6,
                  border: '1px solid #D1CBBF',
                  fontSize: '0.88rem',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            <div style={{ marginBottom: 18 }}>
              <label
                style={{
                  display: 'block',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  color: '#182347',
                  marginBottom: 4
                }}
              >
                Schedule For Release (Optional)
              </label>
              <input
                type="datetime-local"
                value={scheduleDate}
                onChange={(e) => setScheduleDate(e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 10px',
                  borderRadius: 6,
                  border: '1px solid #D1CBBF',
                  fontSize: '0.88rem',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button
                type="button"
                onClick={() => handleGenerate(false)}
                disabled={loading}
                className="fet-btn-primary"
                style={{ justifyContent: 'center', padding: '10px' }}
              >
                {loading
                  ? 'Generating 1,200+ Words with AI...'
                  : '✨ Generate Article (Review First)'}
              </button>

              <button
                type="button"
                onClick={() => handleGenerate(true)}
                disabled={loading}
                className="fet-btn-accent"
                style={{ justifyContent: 'center', padding: '10px' }}
              >
                {loading
                  ? 'Processing...'
                  : scheduleDate
                    ? '⏰ Generate & Queue for Scheduled Release'
                    : '💾 Generate & Save as Draft'}
              </button>
            </div>
          </div>
        </div>

        {/* Output Preview */}
        <div
          style={{
            background: '#ffffff',
            padding: 24,
            borderRadius: 12,
            border: '1px solid #E8E4D9',
            minHeight: 600
          }}
        >
          <h3
            style={{
              fontSize: '1rem',
              fontWeight: 700,
              color: '#182347',
              margin: '0 0 16px'
            }}
          >
            📄 Live Article Output
          </h3>

          {loading ? (
            <div
              style={{
                textAlign: 'center',
                padding: '120px 20px',
                color: '#58617A'
              }}
            >
              <div style={{ fontSize: '2rem', marginBottom: 12 }}>🤖</div>
              <div
                style={{
                  fontWeight: 600,
                  fontSize: '1.1rem',
                  color: '#182347'
                }}
              >
                AI Writer is at work...
              </div>
              <p
                style={{
                  fontSize: '0.88rem',
                  maxWidth: 400,
                  margin: '8px auto 0'
                }}
              >
                Conducting research, structuring 5 H2 sections, creating FAQs
                for Google Rich Snippets, and formatting internal links.
              </p>
            </div>
          ) : result?.generated ? (
            <div>
              <div
                style={{
                  background: '#E8F5E9',
                  padding: '12px 16px',
                  borderRadius: 8,
                  marginBottom: 16
                }}
              >
                <div
                  style={{
                    fontWeight: 700,
                    color: '#2E7D32',
                    fontSize: '0.95rem'
                  }}
                >
                  ✅ Generated Successfully!
                </div>
                <div
                  style={{
                    fontSize: '0.82rem',
                    color: '#388E3C',
                    marginTop: 4
                  }}
                >
                  SEO Title: {result.generated.seoTitle} • Slug: /
                  {result.generated.slug}
                </div>
              </div>

              <h2
                style={{
                  fontSize: '1.4rem',
                  color: '#182347',
                  margin: '0 0 8px'
                }}
              >
                {result.generated.title}
              </h2>
              <p
                style={{
                  color: '#58617A',
                  fontStyle: 'italic',
                  margin: '0 0 16px'
                }}
              >
                {result.generated.excerpt}
              </p>

              <div
                style={{
                  borderTop: '1px solid #E8E4D9',
                  paddingTop: 16,
                  lineHeight: 1.7
                }}
                dangerouslySetInnerHTML={{ __html: result.generated.content }}
              />

              {result.savedPost && (
                <div style={{ marginTop: 24, textAlign: 'right' }}>
                  <button
                    onClick={() =>
                      navigate(`/admin/blogs/${result.savedPost.id}`)
                    }
                    className="fet-btn-primary"
                  >
                    Open in Editor →
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div
              style={{
                textAlign: 'center',
                padding: '140px 20px',
                color: '#8c94a6'
              }}
            >
              Select a preset topic on the left or type your own, then click
              "Generate Article".
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
