import postgres from 'postgres';
import fs from 'fs';
import path from 'path';
import dns from 'node:dns';

// Resolve hostnames using Google & Cloudflare DNS to prevent ISP DNS timeouts
if (typeof globalThis !== 'undefined' && !globalThis.__dnsPatched) {
  globalThis.__dnsPatched = true;
  try {
    const resolver = new dns.Resolver();
    resolver.setServers(['8.8.8.8', '1.1.1.1']);
    const origLookup = dns.lookup;
    dns.lookup = (hostname, options, callback) => {
      if (typeof options === 'function') {
        callback = options;
        options = {};
      }
      if (
        hostname === 'localhost' ||
        hostname === '127.0.0.1' ||
        /^[\d.]+$/.test(hostname)
      ) {
        return origLookup(hostname, options, callback);
      }
      resolver.resolve4(hostname, (err, addrs) => {
        if (!err && addrs?.length) {
          if (options?.all)
            return callback(
              null,
              addrs.map((a) => ({ address: a, family: 4 }))
            );
          return callback(null, addrs[0], 4);
        }
        origLookup(hostname, options, callback);
      });
    };
  } catch {}
}

let sqlClient = null;

function loadEnv() {
  if (process.env.DATABASE_URL) return;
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

export function getDatabase() {
  if (sqlClient) return sqlClient;
  loadEnv();

  const connStr =
    process.env.DATABASE_URL ||
    'postgresql://neondb_owner:npg_Au4GcmYEXHQ0@ep-curly-mountain-bcg9dvbs-pooler.c-16.us-east-1.aws.neon.tech/freeeditingtools?sslmode=require';

  sqlClient = postgres(connStr, {
    max: 5,
    idle_timeout: 15,
    connect_timeout: 10,
    prepare: false,
    ssl: 'require'
  });

  return sqlClient;
}
