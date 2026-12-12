import React from 'react';
import { Link, useLocation } from 'react-router-dom';

export interface AdminSidebarCounts {
  total?: number;
  published?: number;
  scheduled?: number;
  drafts?: number;
  trash?: number;
}

interface AdminSidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  userEmail?: string;
  onSignOut: () => void;
  counts?: AdminSidebarCounts;
}

export default function AdminSidebar({
  collapsed,
  onToggleCollapse,
  userEmail = 'admin@freeeditingtools.com',
  onSignOut,
  counts
}: AdminSidebarProps) {
  const location = useLocation();
  const path = location.pathname;
  const search = location.search;

  // Tab activation helpers
  const isScheduledActive = search.includes('status=scheduled');
  const isDraftActive = search.includes('status=draft');
  const isPublishedActive = search.includes('status=published');
  const isArticlesActive =
    path.startsWith('/admin/blogs') &&
    !isScheduledActive &&
    !isDraftActive &&
    !isPublishedActive;
  const isAiActive = path === '/admin/ai';

  return (
    <aside className="admin-sidebar" aria-label="Editorial sidebar navigation">
      {/* Brand row with logo and collapse toggle */}
      <div className="admin-brand-row">
        <Link
          to="/admin/blogs"
          className="admin-brand"
          title="FreeEditingTools Studio"
        >
          <div className="admin-brand-icon" aria-hidden="true">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 20h9" />
              <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
            </svg>
          </div>
          <span className="admin-sidebar-label">
            Free<b>EditingTools</b>
          </span>
        </Link>

        <button
          type="button"
          className="admin-collapse"
          onClick={onToggleCollapse}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-expanded={!collapsed}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <span aria-hidden="true">{collapsed ? '»' : '«'}</span>
        </button>
      </div>

      {/* Back to website link */}
      <Link to="/" className="admin-back-link" title="Back to website">
        <span aria-hidden="true">←</span>
        <span className="admin-sidebar-label">Back to website</span>
      </Link>

      {/* Main navigation */}
      <nav aria-label="Editorial Studio" className="admin-nav">
        <span className="admin-nav-caption admin-sidebar-label">
          Editorial Studio
        </span>

        {/* All Articles */}
        <Link
          to="/admin/blogs"
          title="All Articles"
          aria-label="All Articles"
          aria-current={isArticlesActive ? 'page' : undefined}
          className={isArticlesActive ? 'active' : ''}
        >
          <span className="admin-nav-mark" aria-hidden="true">
            ▣
          </span>
          <span className="admin-sidebar-label">Articles</span>
          {counts?.total != null && (
            <span className="admin-nav-count admin-sidebar-label">
              {counts.total}
            </span>
          )}
        </Link>

        {/* Scheduled Articles */}
        <Link
          to="/admin/blogs?status=scheduled"
          title="Scheduled Queue"
          aria-label="Scheduled Queue"
          aria-current={isScheduledActive ? 'page' : undefined}
          className={isScheduledActive ? 'active' : ''}
        >
          <span className="admin-nav-mark" aria-hidden="true">
            ▤
          </span>
          <span className="admin-sidebar-label">Scheduled</span>
          {counts?.scheduled != null && (
            <span className="admin-nav-count admin-sidebar-label">
              {counts.scheduled}
            </span>
          )}
        </Link>

        {/* Drafts */}
        <Link
          to="/admin/blogs?status=draft"
          title="Drafts"
          aria-label="Drafts"
          aria-current={isDraftActive ? 'page' : undefined}
          className={isDraftActive ? 'active' : ''}
        >
          <span className="admin-nav-mark" aria-hidden="true">
            📄
          </span>
          <span className="admin-sidebar-label">Drafts</span>
          {counts?.drafts != null && (
            <span className="admin-nav-count admin-sidebar-label">
              {counts.drafts}
            </span>
          )}
        </Link>

        {/* Published */}
        <Link
          to="/admin/blogs?status=published"
          title="Published Articles"
          aria-label="Published Articles"
          aria-current={isPublishedActive ? 'page' : undefined}
          className={isPublishedActive ? 'active' : ''}
        >
          <span className="admin-nav-mark" aria-hidden="true">
            🟢
          </span>
          <span className="admin-sidebar-label">Published</span>
          {counts?.published != null && (
            <span className="admin-nav-count admin-sidebar-label">
              {counts.published}
            </span>
          )}
        </Link>

        {/* AI Automation Studio */}
        <Link
          to="/admin/ai"
          title="AI Automation"
          aria-label="AI Automation"
          aria-current={isAiActive ? 'page' : undefined}
          className={isAiActive ? 'active' : ''}
        >
          <span className="admin-nav-mark" aria-hidden="true">
            🤖
          </span>
          <span className="admin-sidebar-label">AI Automation</span>
        </Link>
      </nav>

      {/* Footer / Account & Logout */}
      <div className="admin-sidebar-end">
        <span className="admin-account admin-sidebar-label" title={userEmail}>
          {userEmail}
        </span>
        <button
          type="button"
          onClick={onSignOut}
          className="admin-signout"
          aria-label="Sign out"
          title="Sign out"
        >
          <span aria-hidden="true">↪</span>
          <span className="admin-sidebar-label">Sign out</span>
        </button>
      </div>
    </aside>
  );
}
