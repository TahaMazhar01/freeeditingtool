import React, { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import AdminLayout from './AdminLayout';
import './admin.css';

export default function AdminBlogEditor() {
  const { id } = useParams();
  const isNew = !id || id === 'new';
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [category, setCategory] = useState('Image Editing');
  const [author, setAuthor] = useState('FreeEditingTools Team');
  const [featuredImage, setFeaturedImage] = useState(
    '/blog/compress-images.jpg'
  );
  const [imageAlt, setImageAlt] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [seoTitle, setSeoTitle] = useState('');
  const [seoDescription, setSeoDescription] = useState('');
  const [content, setContent] = useState('');
  const [scheduledFor, setScheduledFor] = useState('');
  const [previewTab, setPreviewTab] = useState<'edit' | 'preview'>('edit');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!isNew && id) {
      fetch(`/api/admin/blogs/${id}`)
        .then((res) => res.json())
        .then((data) => {
          if (data.post) {
            const p = data.post;
            setTitle(p.title || '');
            setSlug(p.slug || '');
            setCategory(p.category || 'Image Editing');
            setAuthor(p.author || 'FreeEditingTools Team');
            setFeaturedImage(p.featuredImage || '/blog/compress-images.jpg');
            setImageAlt(p.imageAlt || '');
            setExcerpt(p.excerpt || '');
            setSeoTitle(p.seoTitle || '');
            setSeoDescription(p.seoDescription || '');
            setContent(p.content || '');
            if (p.scheduledFor) {
              const dt = new Date(p.scheduledFor);
              setScheduledFor(dt.toISOString().slice(0, 16));
            }
          }
        })
        .catch((err) => console.error('Failed to load article:', err));
    } else {
      // Default scheduled time to tomorrow 10:00 AM PKT (05:00 UTC)
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(10, 0, 0, 0);
      setScheduledFor(tomorrow.toISOString().slice(0, 16));
    }
  }, [id, isNew]);

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (isNew || !slug) {
      const autoSlug = val
        .toLowerCase()
        .replace(/[^\w\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/^-+|-+$/g, '');
      setSlug(autoSlug);
    }
  };

  const handleSave = async (action: 'draft' | 'schedule' | 'publish') => {
    if (!title) {
      alert('Title is required');
      return;
    }

    setSaving(true);
    setMessage('');

    const payload = {
      title,
      slug,
      category,
      author,
      featuredImage,
      imageAlt: imageAlt || title,
      excerpt,
      seoTitle: seoTitle || `${title} | FreeEditingTools`,
      seoDescription: seoDescription || excerpt,
      content,
      action,
      scheduledFor:
        action === 'schedule' ? new Date(scheduledFor).toISOString() : null
    };

    try {
      const url = isNew ? '/api/admin/blogs' : `/api/admin/blogs/${id}`;
      const method = isNew ? 'POST' : 'PUT';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save');

      setMessage(
        action === 'publish'
          ? 'Article published live!'
          : action === 'schedule'
            ? 'Article queued for scheduled release!'
            : 'Draft saved successfully!'
      );

      setTimeout(() => {
        navigate('/admin/blogs');
      }, 1000);
    } catch (err: any) {
      alert(err.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 20
        }}
      >
        <div>
          <Link
            to="/admin/blogs"
            style={{
              color: '#4056A1',
              textDecoration: 'none',
              fontSize: '0.85rem',
              fontWeight: 600
            }}
          >
            ← Back to Articles
          </Link>
          <h1
            style={{
              fontSize: '1.6rem',
              fontWeight: 700,
              color: '#182347',
              margin: '6px 0 0'
            }}
          >
            {isNew ? 'Write New Technical Guide' : 'Edit Article'}
          </h1>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button
            onClick={() => handleSave('draft')}
            disabled={saving}
            className="fet-btn-secondary"
          >
            Save Draft
          </button>

          <button
            onClick={() => handleSave('schedule')}
            disabled={saving}
            className="fet-btn-accent"
          >
            ⏰ Schedule Post
          </button>

          <button
            onClick={() => handleSave('publish')}
            disabled={saving}
            className="fet-btn-primary"
          >
            🚀 Publish Now
          </button>
        </div>
      </div>

      {message && (
        <div
          style={{
            background: '#E8F5E9',
            color: '#2E7D32',
            padding: '12px 16px',
            borderRadius: 8,
            marginBottom: 16,
            fontWeight: 600
          }}
        >
          ✅ {message}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 24 }}>
        {/* Main Editor */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div
            style={{
              background: '#ffffff',
              padding: 20,
              borderRadius: 12,
              border: '1px solid #E8E4D9'
            }}
          >
            <label
              style={{
                display: 'block',
                fontWeight: 600,
                fontSize: '0.88rem',
                color: '#182347',
                marginBottom: 6
              }}
            >
              Article Title *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="e.g. How to Extract High-Quality Audio from Video"
              style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: 8,
                border: '1px solid #D1CBBF',
                fontSize: '1.1rem',
                fontWeight: 600,
                boxSizing: 'border-box'
              }}
            />

            <div style={{ marginTop: 12 }}>
              <label
                style={{
                  display: 'block',
                  fontWeight: 600,
                  fontSize: '0.82rem',
                  color: '#58617A',
                  marginBottom: 4
                }}
              >
                URL Slug: /blog/{slug || 'article-slug'}
              </label>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  borderRadius: 6,
                  border: '1px solid #D1CBBF',
                  fontSize: '0.88rem',
                  boxSizing: 'border-box'
                }}
              />
            </div>
          </div>

          {/* Content Body with Preview Switcher */}
          <div
            style={{
              background: '#ffffff',
              padding: 20,
              borderRadius: 12,
              border: '1px solid #E8E4D9'
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 12
              }}
            >
              <label
                style={{
                  fontWeight: 600,
                  fontSize: '0.88rem',
                  color: '#182347'
                }}
              >
                Content (Semantic HTML)
              </label>

              <div className="fet-view-switch">
                <button
                  type="button"
                  onClick={() => setPreviewTab('edit')}
                  className={`fet-view-btn ${previewTab === 'edit' ? 'active' : ''}`}
                >
                  ✏️ Edit HTML
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewTab('preview')}
                  className={`fet-view-btn ${previewTab === 'preview' ? 'active' : ''}`}
                >
                  👁️ Live Preview
                </button>
              </div>
            </div>

            {previewTab === 'edit' ? (
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={22}
                placeholder="<p class='lead'>Introduction...</p>&#10;<h2>Section Heading</h2>&#10;<p>Explanation and instructions...</p>"
                style={{
                  width: '100%',
                  padding: '12px 14px',
                  borderRadius: 8,
                  border: '1px solid #D1CBBF',
                  fontFamily: 'Consolas, monospace',
                  fontSize: '0.88rem',
                  lineHeight: '1.5',
                  boxSizing: 'border-box'
                }}
              />
            ) : (
              <div
                style={{
                  minHeight: 400,
                  padding: 20,
                  border: '1px solid #E8E4D9',
                  borderRadius: 8,
                  background: '#FAFAF8',
                  lineHeight: 1.7
                }}
                dangerouslySetInnerHTML={{
                  __html:
                    content ||
                    '<p style="color:#8c94a6">No content to preview.</p>'
                }}
              />
            )}
          </div>
        </div>

        {/* Sidebar Metadata & Scheduling */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Scheduling Card */}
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
              ⏰ Publication & Scheduling
            </h3>

            <label
              style={{
                display: 'block',
                fontSize: '0.82rem',
                fontWeight: 600,
                color: '#58617A',
                marginBottom: 4
              }}
            >
              Release Date & Time (PKT)
            </label>
            <input
              type="datetime-local"
              value={scheduledFor}
              onChange={(e) => setScheduledFor(e.target.value)}
              style={{
                width: '100%',
                padding: '8px 10px',
                borderRadius: 6,
                border: '1px solid #D1CBBF',
                fontSize: '0.88rem',
                boxSizing: 'border-box',
                marginBottom: 12
              }}
            />
            <div style={{ fontSize: '0.78rem', color: '#8c94a6' }}>
              When scheduled, the cloud cron publishes this article
              automatically at the chosen hour.
            </div>
          </div>

          {/* Classification */}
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
              Attributes
            </h3>

            <div style={{ marginBottom: 12 }}>
              <label
                style={{
                  display: 'block',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  color: '#58617A',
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
                <option value="Editing Guides">Editing Guides</option>
              </select>
            </div>

            <div style={{ marginBottom: 12 }}>
              <label
                style={{
                  display: 'block',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  color: '#58617A',
                  marginBottom: 4
                }}
              >
                Author
              </label>
              <input
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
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

            <div style={{ marginBottom: 12 }}>
              <label
                style={{
                  display: 'block',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  color: '#58617A',
                  marginBottom: 4
                }}
              >
                Featured Image URL
              </label>
              <input
                type="text"
                value={featuredImage}
                onChange={(e) => setFeaturedImage(e.target.value)}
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

            {featuredImage && (
              <div
                style={{
                  height: 120,
                  borderRadius: 8,
                  overflow: 'hidden',
                  border: '1px solid #E8E4D9',
                  marginTop: 8
                }}
              >
                <img
                  src={featuredImage}
                  alt="Preview"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  onError={(e: any) => {
                    e.currentTarget.src = '/blog/compress-images.jpg';
                  }}
                />
              </div>
            )}
          </div>

          {/* Technical SEO Card */}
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
              🔍 Technical SEO
            </h3>

            <div style={{ marginBottom: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <label
                  style={{
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    color: '#58617A',
                    marginBottom: 4
                  }}
                >
                  SEO Meta Title
                </label>
                <span
                  style={{
                    fontSize: '0.75rem',
                    color: seoTitle.length > 60 ? '#C62828' : '#4CAF50'
                  }}
                >
                  {seoTitle.length}/60
                </span>
              </div>
              <input
                type="text"
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
                placeholder="Title | FreeEditingTools"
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

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <label
                  style={{
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    color: '#58617A',
                    marginBottom: 4
                  }}
                >
                  SEO Meta Description
                </label>
                <span
                  style={{
                    fontSize: '0.75rem',
                    color: seoDescription.length > 155 ? '#C62828' : '#4CAF50'
                  }}
                >
                  {seoDescription.length}/155
                </span>
              </div>
              <textarea
                value={seoDescription}
                onChange={(e) => setSeoDescription(e.target.value)}
                rows={3}
                placeholder="High-intent meta description under 155 characters..."
                style={{
                  width: '100%',
                  padding: '8px 10px',
                  borderRadius: 6,
                  border: '1px solid #D1CBBF',
                  fontSize: '0.85rem',
                  lineHeight: '1.4',
                  boxSizing: 'border-box'
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
