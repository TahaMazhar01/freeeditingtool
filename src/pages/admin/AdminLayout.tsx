import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminSidebar, { AdminSidebarCounts } from './AdminSidebar';
import './admin.css';

interface AdminLayoutProps {
  children: React.ReactNode;
  counts?: AdminSidebarCounts;
}

export default function AdminLayout({ children, counts }: AdminLayoutProps) {
  const [user, setUser] = useState<{ username: string } | null>(null);
  const [checking, setChecking] = useState(true);
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem('fet-admin-collapsed') === 'true';
    } catch {
      return false;
    }
  });

  const navigate = useNavigate();

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => {
        if (!res.ok) throw new Error('Not authenticated');
        return res.json();
      })
      .then((data) => {
        setUser(data.user);
        setChecking(false);
      })
      .catch(() => {
        navigate('/admin/login');
      });
  }, [navigate]);

  const toggleCollapse = () => {
    const next = !collapsed;
    setCollapsed(next);
    try {
      localStorage.setItem('fet-admin-collapsed', String(next));
    } catch {}
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch {}
    navigate('/admin/login');
  };

  if (checking) {
    return (
      <div
        className="admin-app"
        style={{ display: 'grid', placeItems: 'center', minHeight: '100vh' }}
      >
        <div
          style={{
            color: '#684a94',
            fontSize: '14px',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}
        >
          <span className="admin-spinner" />
          Loading FreeEditingTools studio...
        </div>
      </div>
    );
  }

  return (
    <div className={`admin-app ${collapsed ? 'admin-shell-collapsed' : ''}`}>
      <div
        className={`admin-shell ${collapsed ? 'admin-shell-collapsed' : ''}`}
      >
        <AdminSidebar
          collapsed={collapsed}
          onToggleCollapse={toggleCollapse}
          userEmail={user?.username || 'admin@freeeditingtools.com'}
          onSignOut={handleLogout}
          counts={counts}
        />
        <main className="admin-main">{children}</main>
      </div>
    </div>
  );
}
