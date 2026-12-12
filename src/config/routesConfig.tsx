import { RouteObject } from 'react-router-dom';
import { lazy } from 'react';

const Home = lazy(() => import('../pages/home'));
const About = lazy(() => import('../pages/about'));
const ToolsByCategory = lazy(() => import('../pages/tools-by-category'));
const Privacy = lazy(() => import('../pages/legal/Privacy'));
const Terms = lazy(() => import('../pages/legal/Terms'));
const Contact = lazy(() => import('../pages/legal/Contact'));
const NotFound = lazy(() => import('../pages/not-found'));
const Blog = lazy(() => import('../pages/blog'));
const BlogArticle = lazy(() => import('../pages/blog/Article'));

// Admin Studio Routes (Isolated)
const AdminLogin = lazy(() => import('../pages/admin/Login'));
const AdminBlogList = lazy(() => import('../pages/admin/AdminBlogList'));
const AdminBlogEditor = lazy(() => import('../pages/admin/AdminBlogEditor'));
const AdminAIAutomation = lazy(
  () => import('../pages/admin/AdminAIAutomation')
);

const routes: RouteObject[] = [
  {
    path: '/',
    element: <Home />
  },
  {
    path: '/about',
    element: <About />
  },
  {
    path: '/categories/:categoryName',
    element: <ToolsByCategory />
  },
  {
    path: '/privacy',
    element: <Privacy />
  },
  {
    path: '/terms',
    element: <Terms />
  },
  {
    path: '/contact',
    element: <Contact />
  },
  {
    path: '/blog',
    element: <Blog />
  },
  {
    path: '/blog/:slug',
    element: <BlogArticle />
  },
  {
    path: '/admin',
    element: <AdminBlogList />
  },
  {
    path: '/admin/login',
    element: <AdminLogin />
  },
  {
    path: '/admin/blogs',
    element: <AdminBlogList />
  },
  {
    path: '/admin/blogs/new',
    element: <AdminBlogEditor />
  },
  {
    path: '/admin/blogs/:id',
    element: <AdminBlogEditor />
  },
  {
    path: '/admin/ai',
    element: <AdminAIAutomation />
  },
  {
    path: '*',
    element: <NotFound />
  }
];

export default routes;
