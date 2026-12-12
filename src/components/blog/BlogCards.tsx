import { Box, Typography } from '@mui/material';
import { Link } from 'react-router-dom';
import posts from '../../content/blogPosts.json';

export type BlogPost = any;
export { posts };

export function readingMinutes(post: any) {
  if (post.content && typeof post.content === 'string') {
    const text = post.content.replace(/<[^>]+>/g, ' ');
    return Math.max(
      1,
      Math.ceil(text.split(/\s+/).filter(Boolean).length / 220)
    );
  }
  const text = [
    post.intro || '',
    ...(Array.isArray(post.sections)
      ? post.sections.flatMap((section: any) => section.paragraphs || [])
      : [])
  ].join(' ');
  return Math.max(1, Math.ceil(text.split(/\s+/).filter(Boolean).length / 200));
}

export function BlogCards({ articles = posts }: { articles?: any[] }) {
  const formatPktDate = (dateStr?: string) => {
    if (!dateStr) return '';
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
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: '1fr',
          sm: 'repeat(2, 1fr)',
          lg: 'repeat(3, 1fr)'
        },
        gap: 3
      }}
    >
      {articles.map((post) => {
        const linkUrl = post.isScheduled
          ? `/blog/${post.slug}?preview=scheduled`
          : `/blog/${post.slug}`;
        const imgSrc = post.featuredImage || `/blog/${post.slug}-small.jpg`;

        return (
          <Box
            key={post.slug}
            component={Link}
            to={linkUrl}
            sx={{
              display: 'flex',
              flexDirection: 'column',
              minWidth: 0,
              overflow: 'hidden',
              textDecoration: 'none',
              borderRadius: '24px',
              background: '#fff',
              border: '1px solid #E8E4D9',
              boxShadow: '0 8px 28px rgba(45,61,122,0.06)',
              transition: 'transform 180ms ease, box-shadow 180ms ease',
              position: 'relative',
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: '0 12px 32px rgba(45,61,122,0.13)'
              },
              '&:focus-visible': {
                outline: '3px solid #4056A1',
                outlineOffset: 4
              },
              '@media (prefers-reduced-motion: reduce)': {
                transition: 'none',
                '&:hover': { transform: 'none' }
              }
            }}
          >
            <Box
              sx={{
                position: 'relative',
                width: '100%',
                height: 'auto',
                aspectRatio: '16 / 9',
                overflow: 'hidden',
                background: '#182347'
              }}
            >
              <Box
                component="img"
                src={imgSrc}
                alt={post.imageAlt || post.title}
                loading="lazy"
                decoding="async"
                onError={(e: any) => {
                  e.currentTarget.src = '/blog/compress-images.jpg';
                }}
                sx={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover'
                }}
              />
              {post.scheduledFor ? (
                <Box
                  sx={{
                    position: 'absolute',
                    top: 12,
                    left: 12,
                    background: 'rgba(24, 35, 71, 0.92)',
                    backdropFilter: 'blur(8px)',
                    color: '#F5EDD4',
                    border: '1px solid #D4AF37',
                    fontSize: 12,
                    fontWeight: 700,
                    px: 1.5,
                    py: 0.5,
                    borderRadius: '20px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 0.6
                  }}
                >
                  <span>⏰</span>
                  <span>{formatPktDate(post.scheduledFor)}</span>
                </Box>
              ) : null}
            </Box>

            <Box
              sx={{
                p: { xs: 3, md: 3.5 },
                flex: 1,
                display: 'flex',
                flexDirection: 'column'
              }}
            >
              <Typography
                sx={{
                  color: '#4056A1',
                  fontSize: 12,
                  fontWeight: 700,
                  letterSpacing: '0.05em',
                  mb: 1.5,
                  textTransform: 'uppercase'
                }}
              >
                {post.category || 'Editing Guides'}
              </Typography>
              <Typography
                component="h3"
                sx={{
                  color: '#182347',
                  fontSize: 22,
                  fontWeight: 700,
                  lineHeight: 1.35,
                  mb: 1.5
                }}
              >
                {post.title}
              </Typography>
              <Typography
                sx={{ color: '#58617A', fontSize: 15, lineHeight: 1.8, mb: 3 }}
              >
                {post.excerpt}
              </Typography>
              <Box
                sx={{
                  mt: 'auto',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 2
                }}
              >
                <Typography sx={{ color: '#68718A', fontSize: 13 }}>
                  {readingMinutes(post)} min read
                </Typography>
                <Typography
                  component="span"
                  aria-hidden="true"
                  sx={{
                    width: 38,
                    height: 38,
                    borderRadius: '50%',
                    bgcolor: '#F5D875',
                    display: 'grid',
                    placeItems: 'center',
                    color: '#2D3D7A',
                    fontSize: 24
                  }}
                >
                  →
                </Typography>
              </Box>
            </Box>
          </Box>
        );
      })}
    </Box>
  );
}

export default function BlogPreview() {
  return (
    <Box
      component="section"
      aria-labelledby="guides-heading"
      sx={{ width: '100%', maxWidth: 1400, pb: 10 }}
    >
      <Typography
        sx={{ color: '#4056A1', fontWeight: 700, fontSize: 13, mb: 1 }}
      >
        THE EDITING JOURNAL
      </Typography>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 2,
          mb: 4
        }}
      >
        <Box>
          <Typography
            id="guides-heading"
            component="h2"
            sx={{
              color: '#182347',
              fontWeight: 700,
              fontSize: { xs: 30, md: 40 },
              mb: 1
            }}
          >
            A little guidance goes a long way
          </Typography>
          <Typography sx={{ color: '#58617A' }}>
            Practical guides for better images and cleaner files.
          </Typography>
        </Box>
        <Box
          component={Link}
          to="/blog"
          sx={{ color: '#4056A1', fontWeight: 700, textUnderlineOffset: 5 }}
        >
          Explore all guides →
        </Box>
      </Box>
      <BlogCards articles={posts.slice(0, 3)} />
    </Box>
  );
}
