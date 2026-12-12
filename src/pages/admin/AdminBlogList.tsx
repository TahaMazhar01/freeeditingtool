import React, { useEffect, useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import AdminLayout from './AdminLayout';
import './admin.css';

interface ArticleItem {
  id: string;
  title: string;
  slug: string;
  category: string;
  author: string;
  featuredImage?: string;
  scheduleState: string;
  isPublished: boolean;
  publishedAt?: string;
  scheduledFor?: string;
  updatedAt?: string;
  isAiGenerated?: boolean;
}

export default function AdminBlogList() {
  const [articles, setArticles] = useState<ArticleItem[]>([]);
  const [counts, setCounts] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const location = useLocation();

  const searchParams = new URLSearchParams(location.search);
  const statusFilter = searchParams.get('status') || 'all';

  // Default to Cards view when on Scheduled tab, Table on others
  const [viewMode, setViewMode] = useState<'cards' | 'table'>(
    statusFilter === 'scheduled' ? 'cards' : 'table'
  );

  useEffect(() => {
    if (statusFilter === 'scheduled') {
      setViewMode('cards');
    }
  }, [statusFilter]);

  const fetchArticles = () => {
    setLoading(true);
    fetch(`/api/admin/blogs?status=${statusFilter}`)
      .then((res) => res.json())
      .then((data) => {
        setArticles(data.articles || []);
        setCounts(data.counts || {});
        setLoading(false);
      })
      .catch((err) => {
        console.error('Failed to load articles:', err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchArticles();
  }, [statusFilter]);

  const handleDelete = async (id: string, permanent = false) => {
    if (
      !window.confirm(
        permanent
          ? 'Permanently delete this article?'
          : 'Move this article to trash?'
      )
    ) {
      return;
    }

    try {
      const res = await fetch(`/api/admin/blogs/${id}?permanent=${permanent}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        fetchArticles();
      }
    } catch (err) {
      alert('Delete failed');
    }
  };

  const filteredArticles = articles.filter((a) => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
      a.title.toLowerCase().includes(term) ||
      a.category.toLowerCase().includes(term) ||
      a.author.toLowerCase().includes(term)
    );
  });

  const formatPktDate = (dateStr?: string) => {
    if (!dateStr) return '—';
    try {
      return (
        new Date(dateStr).toLocaleString('en-GB', {
          timeZone: 'Asia/Karachi',
          day: '2-digit',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        }) + ' PKT'
      );
    } catch {
      return dateStr;
    }
  };

  return (
    <AdminLayout counts={counts}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 20
        }}
      >
        <div>
          <h1
            style={{
              fontSize: '1.6rem',
              fontWeight: 700,
              color: '#182347',
              margin: 0
            }}
          >
            {statusFilter === 'scheduled'
              ? 'Scheduled Articles'
              : statusFilter === 'draft'
                ? 'Draft Articles'
                : statusFilter === 'published'
                  ? 'Published Articles'
                  : 'All Articles'}
          </h1>
          <p
            style={{ color: '#58617A', fontSize: '0.88rem', margin: '4px 0 0' }}
          >
            Write, review and schedule technical guides for FreeEditingTools.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div className="fet-view-switch">
            <button
              onClick={() => setViewMode('cards')}
              className={`fet-view-btn ${viewMode === 'cards' ? 'active' : ''}`}
            >
              🖼️ Cards Feed
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`fet-view-btn ${viewMode === 'table' ? 'active' : ''}`}
            >
              📋 Table
            </button>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div
        style={{
          background: '#ffffff',
          padding: '12px 16px',
          borderRadius: 10,
          border: '1px solid #E8E4D9',
          display: 'flex',
          gap: 12
        }}
      >
        <input
          type="text"
          placeholder="Search articles by title, category, or author..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{
            flex: 1,
            padding: '8px 12px',
            borderRadius: 6,
            border: '1px solid #D1CBBF',
            fontSize: '0.88rem',
            outline: 'none'
          }}
        />
        {searchTerm && (
          <button
            onClick={() => setSearchTerm('')}
            className="fet-btn-secondary"
            style={{ padding: '6px 12px' }}
          >
            Clear
          </button>
        )}
      </div>

      {loading ? (
        <div
          style={{ textAlign: 'center', padding: '60px 0', color: '#58617A' }}
        >
          Loading articles...
        </div>
      ) : filteredArticles.length === 0 ? (
        <div
          style={{
            textAlign: 'center',
            padding: '80px 20px',
            background: '#ffffff',
            borderRadius: 12,
            border: '1px solid #E8E4D9',
            marginTop: 20
          }}
        >
          <div style={{ fontSize: '2rem', marginBottom: 12 }}>📝</div>
          <h3 style={{ fontSize: '1.2rem', color: '#182347', margin: 0 }}>
            No articles found
          </h3>
          <p style={{ color: '#58617A', fontSize: '0.9rem', marginTop: 6 }}>
            {statusFilter === 'scheduled'
              ? 'There are no scheduled articles queued at this time.'
              : 'Write your first article or use AI automation to draft one.'}
          </p>
          <div
            style={{
              marginTop: 16,
              display: 'flex',
              justifyContent: 'center',
              gap: 12
            }}
          >
            <Link to="/admin/blogs/new" className="fet-btn-primary">
              + Write an article
            </Link>
            <Link to="/admin/ai" className="fet-btn-accent">
              🤖 Draft with AI
            </Link>
          </div>
        </div>
      ) : viewMode === 'cards' ? (
        /* Cards View */
        <div className="fet-cards-grid">
          {filteredArticles.map((article) => (
            <div key={article.id} className="fet-card">
              <div className="fet-card-media">
                <img
                  src={article.featuredImage || '/blog/compress-images.jpg'}
                  alt={article.title}
                  onError={(e: any) => {
                    e.currentTarget.src = '/blog/compress-images.jpg';
                  }}
                />
                {article.scheduledFor ? (
                  <div className="fet-card-badge">
                    <span>⏰</span>
                    <span>{formatPktDate(article.scheduledFor)}</span>
                  </div>
                ) : (
                  <div
                    className="fet-card-badge"
                    style={{ borderColor: '#4CAF50', color: '#E8F5E9' }}
                  >
                    <span>🟢</span>
                    <span>Live</span>
                  </div>
                )}
              </div>

              <div className="fet-card-content">
                <div className="fet-card-category">{article.category}</div>
                <h3 className="fet-card-title">{article.title}</h3>

                <div
                  style={{
                    fontSize: '0.8rem',
                    color: '#8c94a6',
                    marginBottom: 12
                  }}
                >
                  By {article.author} • Updated{' '}
                  {formatPktDate(article.updatedAt)}
                </div>

                <div className="fet-card-actions">
                  <Link
                    to={`/admin/blogs/${article.id}`}
                    className="fet-btn-secondary"
                    style={{
                      flex: 1,
                      justifyContent: 'center',
                      fontSize: '0.82rem',
                      padding: '6px 10px'
                    }}
                  >
                    Edit
                  </Link>

                  <a
                    href={`/blog/${article.slug}?preview=scheduled`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="fet-btn-secondary"
                    style={{
                      flex: 1,
                      justifyContent: 'center',
                      fontSize: '0.82rem',
                      padding: '6px 10px'
                    }}
                  >
                    Preview ↗
                  </a>

                  <button
                    onClick={() => handleDelete(article.id)}
                    style={{
                      background: '#FFEBEE',
                      color: '#C62828',
                      border: 'none',
                      borderRadius: 8,
                      padding: '6px 12px',
                      cursor: 'pointer',
                      fontSize: '0.82rem',
                      fontWeight: 600
                    }}
                  >
                    Trash
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Table View */
        <div className="fet-table-container">
          <table className="fet-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Author</th>
                <th>Status</th>
                <th>Date (PKT)</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredArticles.map((article) => (
                <tr key={article.id}>
                  <td>
                    <div style={{ fontWeight: 600, color: '#182347' }}>
                      {article.title}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: '#8c94a6' }}>
                      /{article.slug}
                    </div>
                  </td>
                  <td>
                    <span
                      style={{
                        fontSize: '0.82rem',
                        background: '#F0ECE1',
                        padding: '3px 8px',
                        borderRadius: 4
                      }}
                    >
                      {article.category}
                    </span>
                  </td>
                  <td>{article.author}</td>
                  <td>
                    <span
                      className={`fet-status-pill fet-status-${article.scheduleState || 'published'}`}
                    >
                      {article.scheduleState === 'queued'
                        ? 'Scheduled'
                        : article.scheduleState || 'Published'}
                    </span>
                  </td>
                  <td>
                    <div style={{ fontSize: '0.82rem' }}>
                      {article.scheduledFor
                        ? formatPktDate(article.scheduledFor)
                        : formatPktDate(
                            article.publishedAt || article.updatedAt
                          )}
                    </div>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: 6 }}>
                      <Link
                        to={`/admin/blogs/${article.id}`}
                        className="fet-btn-secondary"
                        style={{ padding: '4px 8px', fontSize: '0.8rem' }}
                      >
                        Edit
                      </Link>
                      <a
                        href={`/blog/${article.slug}?preview=scheduled`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="fet-btn-secondary"
                        style={{ padding: '4px 8px', fontSize: '0.8rem' }}
                      >
                        Preview
                      </a>
                      <button
                        onClick={() => handleDelete(article.id)}
                        style={{
                          background: '#FFEBEE',
                          color: '#C62828',
                          border: 'none',
                          borderRadius: 6,
                          padding: '4px 8px',
                          cursor: 'pointer',
                          fontSize: '0.8rem'
                        }}
                      >
                        Trash
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminLayout>
  );
}
