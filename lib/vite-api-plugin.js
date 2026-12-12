import url from 'url';

export function viteApiPlugin() {
  return {
    name: 'vite-api-plugin',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url || !req.url.startsWith('/api/')) {
          return next();
        }

        const parsedUrl = url.parse(req.url, true);
        const pathname = parsedUrl.pathname || '';
        req.query = parsedUrl.query || {};

        // Parse JSON body if POST/PUT
        if (
          req.method === 'POST' ||
          req.method === 'PUT' ||
          req.method === 'PATCH'
        ) {
          const buffers = [];
          for await (const chunk of req) {
            buffers.push(chunk);
          }
          const bodyStr = Buffer.concat(buffers).toString('utf8');
          try {
            req.body = JSON.parse(bodyStr);
          } catch {
            req.body = bodyStr;
          }
        }

        // Add helper res.status(code).json(payload)
        res.status = function (code) {
          res.statusCode = code;
          return res;
        };
        res.json = function (payload) {
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify(payload));
          return res;
        };

        try {
          if (pathname === '/api/auth/login') {
            const mod = await import('../api/auth/login.js');
            return mod.default(req, res);
          }
          if (pathname === '/api/auth/me') {
            const mod = await import('../api/auth/me.js');
            return mod.default(req, res);
          }
          if (pathname === '/api/auth/logout') {
            const mod = await import('../api/auth/logout.js');
            return mod.default(req, res);
          }
          if (pathname === '/api/admin/blogs') {
            const mod = await import('../api/admin/blogs/index.js');
            return mod.default(req, res);
          }
          if (pathname.startsWith('/api/admin/blogs/')) {
            const id = pathname.replace('/api/admin/blogs/', '');
            req.query.id = id;
            const mod = await import('../api/admin/blogs/[id].js');
            return mod.default(req, res);
          }
          if (pathname === '/api/admin/ai-generate') {
            const mod = await import('../api/admin/ai-generate.js');
            return mod.default(req, res);
          }
          if (pathname === '/api/blogs') {
            const mod = await import('../api/blogs/index.js');
            return mod.default(req, res);
          }
          if (pathname.startsWith('/api/blogs/')) {
            const slug = pathname.replace('/api/blogs/', '');
            req.query.slug = slug;
            const mod = await import('../api/blogs/[slug].js');
            return mod.default(req, res);
          }
          if (pathname.startsWith('/api/blog-media/')) {
            const id = pathname.replace('/api/blog-media/', '');
            req.query.id = id;
            const mod = await import('../api/blog-media/[id].js');
            return mod.default(req, res);
          }
          if (pathname === '/api/cron/publish') {
            const mod = await import('../api/cron/publish.js');
            return mod.default(req, res);
          }

          res.status(404).json({ error: `Not found: ${pathname}` });
        } catch (err) {
          console.error('[API Middleware Error]:', err);
          res
            .status(500)
            .json({ error: err.message || 'Internal server error' });
        }
      });
    }
  };
}
