import { Box, Container, Typography, Chip } from '@mui/material';
import { Helmet } from 'react-helmet';
import { BlogCards, posts } from '../../components/blog/BlogCards';
import { useEffect, useState } from 'react';
import { useLocation, Link } from 'react-router-dom';

export default function Blog() {
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const isScheduledPreview = searchParams.get('preview') === 'scheduled';

  const [articles, setArticles] = useState<any[]>(posts);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    fetch(`/api/blogs${location.search}`)
      .then((res) => {
        if (!res.ok) throw new Error('API unavailable');
        return res.json();
      })
      .then((data) => {
        if (Array.isArray(data.articles) && data.articles.length > 0) {
          setArticles(data.articles);
        }
        setLoading(false);
      })
      .catch(() => {
        // Fall back to static articles if API not running locally
        setArticles(posts);
        setLoading(false);
      });
  }, [location.search]);

  const description =
    'Practical guides to image compression and file conversion. Learn how to resize images and work with PDF files and OCR and CSV to JSON.';

  return (
    <Box component="main" sx={{ background: '#FAFAF8', pb: 10 }}>
      <Helmet>
        <title>Editing Guides and Tutorials | FreeEditingTools Blog</title>
        <meta name="description" content={description} />
        <link rel="canonical" href="https://www.freeeditingtools.com/blog" />
        <meta
          property="og:title"
          content="The Editing Journal | FreeEditingTools"
        />
        <meta property="og:description" content={description} />
        <meta property="og:type" content="website" />
        <meta
          property="og:url"
          content="https://www.freeeditingtools.com/blog"
        />
        <meta
          property="og:image"
          content="https://www.freeeditingtools.com/blog/compress-images.jpg"
        />
        {isScheduledPreview && (
          <meta name="robots" content="noindex, nofollow" />
        )}
      </Helmet>

      {/* Admin Live Feed Banner */}
      {isScheduledPreview && (
        <Box
          sx={{
            background: 'linear-gradient(135deg, #182347, #2A3A6E)',
            color: '#F5EDD4',
            py: 2,
            px: 3,
            borderBottom: '2px solid #D4AF37',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 2
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <span style={{ fontSize: '1.4rem' }}>👁️</span>
            <div>
              <Typography
                sx={{ fontWeight: 700, fontSize: 15, color: '#ffffff' }}
              >
                Admin Live Feed Preview (Scheduled Articles)
              </Typography>
              <Typography sx={{ fontSize: 13, color: '#F5EDD4', opacity: 0.9 }}>
                Viewing queued articles as they will appear when published at
                10:00 AM PKT.
              </Typography>
            </div>
          </Box>
          <Box sx={{ display: 'flex', gap: 1.5 }}>
            <Link
              to="/admin/blogs?status=scheduled"
              style={{
                background: '#D4AF37',
                color: '#182347',
                padding: '6px 14px',
                borderRadius: 6,
                fontSize: 13,
                fontWeight: 700,
                textDecoration: 'none'
              }}
            >
              ← Back to Admin Studio
            </Link>
          </Box>
        </Box>
      )}

      <Box
        sx={{
          background: 'linear-gradient(140deg, #F5EDD4, #FAFAF8)',
          pt: { xs: 5, md: 8 },
          pb: { xs: 5, md: 8 },
          borderBottom: '1px solid #E8E4D9'
        }}
      >
        <Container maxWidth="lg">
          <Typography
            sx={{
              fontWeight: 700,
              fontSize: 13,
              letterSpacing: '0.08em',
              color: '#4056A1',
              mb: 2
            }}
          >
            THE EDITING JOURNAL
          </Typography>
          <Typography
            component="h1"
            sx={{
              fontFamily: '"Playfair Display", serif',
              fontSize: { xs: 40, md: 64 },
              lineHeight: 1.15,
              fontWeight: 700,
              color: '#182347',
              maxWidth: 780,
              mb: 3
            }}
          >
            {isScheduledPreview ? (
              'Scheduled Releases Feed'
            ) : (
              <>
                Make every edit
                <br />a little easier.
              </>
            )}
          </Typography>
          <Typography
            sx={{
              color: '#58617A',
              fontSize: { xs: 17, md: 20 },
              lineHeight: 1.8,
              maxWidth: 670
            }}
          >
            {isScheduledPreview
              ? 'Previewing incoming editorial guides scheduled for autonomous morning publication.'
              : 'Clear answers for everyday editing tasks. Explore practical guides for images, documents, and data.'}
          </Typography>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ pt: 6 }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            mb: 3
          }}
        >
          <Typography
            component="h2"
            sx={{ color: '#182347', fontSize: 26, fontWeight: 700 }}
          >
            {isScheduledPreview
              ? `Scheduled Queue (${articles.length})`
              : 'Latest guides'}
          </Typography>

          {isScheduledPreview && (
            <Chip
              label="Admin Preview Mode"
              size="small"
              sx={{ background: '#FFF8E1', color: '#F57F17', fontWeight: 600 }}
            />
          )}
        </Box>

        <BlogCards articles={articles} />
      </Container>
    </Box>
  );
}
