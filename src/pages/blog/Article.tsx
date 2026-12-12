import { Box, Container, Typography } from '@mui/material';
import { Helmet } from 'react-helmet';
import { Link, useParams, useLocation } from 'react-router-dom';
import {
  BlogCards,
  posts,
  readingMinutes
} from '../../components/blog/BlogCards';
import NotFound from '../not-found';
import { useEffect, useState } from 'react';

const externalStyle = {
  color: '#4056A1',
  textUnderlineOffset: '4px',
  overflowWrap: 'anywhere' as const
};

export default function Article() {
  const { slug } = useParams();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const isScheduledPreview = searchParams.get('preview') === 'scheduled';

  const [post, setPost] = useState<any>(() =>
    posts.find((article) => article.slug === slug)
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!window.location.hash) window.scrollTo(0, 0);
  }, [slug]);

  useEffect(() => {
    fetch(`/api/blogs/${slug}${location.search}`)
      .then((res) => {
        if (!res.ok) throw new Error('API not available');
        return res.json();
      })
      .then((data) => {
        if (data.article) {
          setPost(data.article);
        }
        setLoading(false);
      })
      .catch(() => {
        const local = posts.find((article) => article.slug === slug);
        setPost(local);
        setLoading(false);
      });
  }, [slug, location.search]);

  if (!post && !loading) return <NotFound />;
  if (!post) return null;

  const canonical = `https://www.freeeditingtools.com/blog/${post.slug}`;
  const isDynamic = !!post.content;

  const schema: any = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    image:
      post.featuredImage ||
      `https://www.freeeditingtools.com/blog/${post.slug}.jpg`,
    datePublished: post.publishedAt || post.date || '2026-10-12',
    dateModified: post.publishedAt || post.date || '2026-10-12',
    inLanguage: 'en',
    author: {
      '@type': 'Organization',
      name: post.author || 'FreeEditingTools',
      url: 'https://www.freeeditingtools.com/about'
    },
    publisher: {
      '@type': 'Organization',
      name: 'FreeEditingTools',
      url: 'https://www.freeeditingtools.com'
    },
    mainEntityOfPage: canonical
  };

  const faqSchema =
    Array.isArray(post.faqs) && post.faqs.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: post.faqs.map((f: any) => ({
            '@type': 'Question',
            name: f.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: f.answer
            }
          }))
        }
      : null;

  const formatPktDate = (dateStr?: string) => {
    if (!dateStr) return '12 October 2026';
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
    <Box component="main" sx={{ background: '#FAFAF8', pb: 10 }}>
      <Helmet>
        <title>{post.seoTitle || `${post.title} | FreeEditingTools`}</title>
        <meta
          name="description"
          content={post.seoDescription || post.excerpt}
        />
        <link rel="canonical" href={canonical} />
        <meta property="og:title" content={post.title} />
        <meta property="og:description" content={post.excerpt} />
        <meta property="og:type" content="article" />
        <meta property="og:url" content={canonical} />
        <meta
          property="og:image"
          content={
            post.featuredImage ||
            `https://www.freeeditingtools.com/blog/${post.slug}.jpg`
          }
        />
        <meta property="og:image:alt" content={post.imageAlt || post.title} />
        <meta
          property="article:published_time"
          content={post.publishedAt || post.date}
        />
        <meta name="twitter:card" content="summary_large_image" />
        {isScheduledPreview && (
          <meta name="robots" content="noindex, nofollow" />
        )}
        <script type="application/ld+json">{JSON.stringify(schema)}</script>
        {faqSchema && (
          <script type="application/ld+json">
            {JSON.stringify(faqSchema)}
          </script>
        )}
      </Helmet>

      {/* Admin Scheduled Preview Banner */}
      {isScheduledPreview && (
        <Box
          sx={{
            background: 'linear-gradient(135deg, #182347, #2A3A6E)',
            color: '#F5EDD4',
            py: 1.5,
            px: 3,
            borderBottom: '2px solid #D4AF37',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 2
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <span>⏰</span>
            <Typography sx={{ fontWeight: 700, fontSize: 14 }}>
              Scheduled Preview: Releasing on {formatPktDate(post.scheduledFor)}
            </Typography>
          </Box>
          <Link
            to="/admin/blogs?status=scheduled"
            style={{
              background: '#D4AF37',
              color: '#182347',
              padding: '4px 12px',
              borderRadius: 6,
              fontSize: 12,
              fontWeight: 700,
              textDecoration: 'none'
            }}
          >
            ← Back to Admin Studio
          </Link>
        </Box>
      )}

      <Container maxWidth="lg" sx={{ pt: { xs: 4, md: 7 } }}>
        <Box
          component="nav"
          aria-label="Breadcrumb"
          sx={{ mb: 4, color: '#68718A', fontSize: 14 }}
        >
          <Link to="/" style={externalStyle}>
            Home
          </Link>{' '}
          /{' '}
          <Link to="/blog" style={externalStyle}>
            Blog
          </Link>{' '}
          / {post.category}
        </Box>

        <Box component="article">
          <Box sx={{ maxWidth: 860, mb: 4 }}>
            <Typography
              sx={{
                color: '#4056A1',
                fontSize: 13,
                fontWeight: 700,
                mb: 2,
                textTransform: 'uppercase'
              }}
            >
              {post.category}
            </Typography>
            <Typography
              component="h1"
              sx={{
                color: '#182347',
                fontFamily: '"Playfair Display", serif',
                fontWeight: 700,
                fontSize: { xs: 34, sm: 44, md: 54 },
                lineHeight: 1.2,
                overflowWrap: 'anywhere',
                mb: 3
              }}
            >
              {post.title}
            </Typography>
            <Typography
              sx={{ color: '#58617A', fontSize: 18, lineHeight: 1.8, mb: 3 }}
            >
              {post.excerpt}
            </Typography>
            <Typography sx={{ color: '#68718A', fontSize: 14 }}>
              {post.author || 'FreeEditingTools Editorial'} ·{' '}
              <time dateTime={post.publishedAt || post.date}>
                {formatPktDate(post.publishedAt || post.date)}
              </time>{' '}
              · {readingMinutes(post)} min read
            </Typography>
          </Box>

          <Box component="figure" sx={{ m: 0, mb: 6 }}>
            <Box
              component="img"
              src={post.featuredImage || `/blog/${post.slug}.jpg`}
              alt={post.imageAlt || post.title}
              width={1920}
              height={1080}
              loading="eager"
              onError={(e: any) => {
                e.currentTarget.src = '/blog/compress-images.jpg';
              }}
              sx={{
                display: 'block',
                width: '100%',
                height: 'auto',
                aspectRatio: { xs: '4 / 3', md: '16 / 7' },
                objectFit: 'cover',
                borderRadius: '24px',
                background: '#EFE2BA'
              }}
            />
          </Box>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '240px minmax(0, 740px)' },
              justifyContent: 'space-between',
              gap: { xs: 4, md: 6 }
            }}
          >
            {/* Table of contents aside */}
            <Box component="aside">
              <Box
                component="nav"
                aria-label="Article contents"
                sx={{
                  position: { md: 'sticky' },
                  top: 120,
                  p: 3,
                  bgcolor: '#F5EDD4',
                  borderRadius: '20px'
                }}
              >
                <Typography sx={{ color: '#182347', fontWeight: 700, mb: 2 }}>
                  In this guide
                </Typography>
                {Array.isArray(post.toc) && post.toc.length > 0 ? (
                  post.toc.map((item: any) => (
                    <Box
                      key={item.id}
                      component="a"
                      href={`#${item.id}`}
                      sx={{
                        display: 'block',
                        color: '#4056A1',
                        textDecoration: 'none',
                        fontSize: 14,
                        lineHeight: 1.6,
                        py: 0.8,
                        '&:hover': { textDecoration: 'underline' }
                      }}
                    >
                      {item.heading}
                    </Box>
                  ))
                ) : Array.isArray(post.sections) ? (
                  post.sections.map((section: any) => (
                    <Box
                      key={section.id}
                      component="a"
                      href={`#${section.id}`}
                      sx={{
                        display: 'block',
                        color: '#4056A1',
                        textDecoration: 'none',
                        fontSize: 14,
                        lineHeight: 1.6,
                        py: 0.8,
                        '&:hover': { textDecoration: 'underline' }
                      }}
                    >
                      {section.heading}
                    </Box>
                  ))
                ) : (
                  <Typography sx={{ fontSize: 13, color: '#68718A' }}>
                    Full technical walkthrough below.
                  </Typography>
                )}
              </Box>
            </Box>

            {/* Content body */}
            <Box
              sx={{
                minWidth: 0,
                lineHeight: 1.85,
                color: '#46516A',
                '& p': { fontSize: { xs: 16, md: 17 }, mb: 2.5 },
                '& h2': {
                  color: '#182347',
                  fontSize: { xs: 24, md: 28 },
                  fontWeight: 700,
                  mt: 4,
                  mb: 2
                },
                '& h3': {
                  color: '#182347',
                  fontSize: { xs: 19, md: 22 },
                  fontWeight: 700,
                  mt: 3,
                  mb: 1.5
                },
                '& a': {
                  color: '#4056A1',
                  textDecoration: 'underline',
                  textUnderlineOffset: '3px'
                },
                '& ul, & ol': { pl: 3, mb: 2.5 },
                '& li': { mb: 1 }
              }}
            >
              {isDynamic ? (
                <div dangerouslySetInnerHTML={{ __html: post.content }} />
              ) : (
                <>
                  <Typography
                    sx={{
                      fontWeight: 500,
                      fontSize: { xs: 16, md: 17 },
                      mb: 2.5
                    }}
                  >
                    {post.intro}
                  </Typography>
                  {Array.isArray(post.sections) &&
                    post.sections.map((section: any) => (
                      <Box
                        component="section"
                        id={section.id}
                        key={section.id}
                        sx={{ scrollMarginTop: 120, mt: 4 }}
                      >
                        <Typography
                          component="h2"
                          sx={{
                            fontWeight: 700,
                            fontSize: { xs: 25, md: 29 },
                            color: '#182347',
                            mb: 2
                          }}
                        >
                          {section.heading}
                        </Typography>
                        {Array.isArray(section.paragraphs) &&
                          section.paragraphs.map((p: string, i: number) => (
                            <Typography
                              key={i}
                              sx={{ fontSize: { xs: 16, md: 17 }, mb: 2 }}
                            >
                              {p}
                            </Typography>
                          ))}
                        {section.reference && (
                          <Box
                            component="a"
                            href={section.reference.url}
                            sx={{
                              ...externalStyle,
                              display: 'inline-block',
                              fontSize: 14,
                              mb: 1
                            }}
                          >
                            {section.reference.label} ↗
                          </Box>
                        )}
                      </Box>
                    ))}
                </>
              )}
            </Box>
          </Box>
        </Box>

        {/* Footer recommendation */}
        <Box sx={{ mt: 10, pt: 6, borderTop: '1px solid #E8E4D9' }}>
          <Typography
            component="h2"
            sx={{ color: '#182347', fontSize: 24, fontWeight: 700, mb: 3 }}
          >
            More Editing Guides
          </Typography>
          <BlogCards
            articles={posts.filter((p) => p.slug !== slug).slice(0, 3)}
          />
        </Box>
      </Container>
    </Box>
  );
}
