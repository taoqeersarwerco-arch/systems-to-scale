import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const DIST_DIR = path.join(ROOT, 'dist');
const SITE_ORIGIN = 'https://systemstoscale.tech';
const SITE_NAME = 'Systems to Scale';

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function extractPublishedArticles() {
  const src = fs.readFileSync(path.join(ROOT, 'src/data/slug-registry.ts'), 'utf8');
  const articles = [];
  const blockRegex = /'([a-z0-9-]+)':\s*\{([\s\S]*?)\n  \}(?:,|\n\};)/g;
  let match;
  while ((match = blockRegex.exec(src)) !== null) {
    const body = match[2];
    const getField = (name) => {
      const m = body.match(new RegExp(`${name}:\\s*'([^']*)'`));
      return m ? m[1] : '';
    };
    const status = getField('status');
    if (status === 'published') {
      articles.push({
        slug: getField('slug') || match[1],
        title: getField('title'),
        topic: getField('topic'),
        topicSlug: getField('topicSlug'),
        focusKeyword: getField('focusKeyword'),
        standfirst: getField('beginnerStandfirst') || getField('standfirst'),
        publishDate: getField('publishDate') || '2026-11-02'
      });
    }
  }
  return articles;
}

function extractTopics() {
  const src = fs.readFileSync(path.join(ROOT, 'src/data/topics.ts'), 'utf8');
  const topics = [];
  const blockRegex = /\{\s*id:\s*'[^']+',\s*slug:\s*'([a-z0-9-]+)',\s*title:\s*'([^']+)'[\s\S]*?description:\s*'([^']+)'/g;
  let match;
  while ((match = blockRegex.exec(src)) !== null) {
    topics.push({
      slug: match[1],
      title: match[2],
      description: match[3]
    });
  }
  return topics;
}

function injectHeadTags(baseHtml, { title, description, canonicalUrl, ogType, jsonLd }) {
  const safeTitle = escapeHtml(title);
  const safeDesc = escapeHtml(description);
  const safeUrl = escapeHtml(canonicalUrl);

  let html = baseHtml
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="description" content="${safeDesc}" />`
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:title" content="${safeTitle}" />`
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:description" content="${safeDesc}" />`
    )
    .replace(
      /<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:type" content="${ogType}" />`
    )
    .replace(
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:url" content="${safeUrl}" />`
    )
    .replace(
      /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:title" content="${safeTitle}" />`
    )
    .replace(
      /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:description" content="${safeDesc}" />`
    )
    .replace(
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
      `<link rel="canonical" href="${safeUrl}" />`
    );

  if (jsonLd) {
    const scriptTag = `\n    <script id="sts-article-jsonld" type="application/ld+json">${JSON.stringify(
      jsonLd
    )}</script>\n  </head>`;
    html = html.replace(/<\/head>/i, scriptTag);
  }
  return html;
}

function writeRouteHtml(routePath, html) {
  const targetDir = path.join(DIST_DIR, routePath.replace(/^\//, ''));
  fs.mkdirSync(targetDir, { recursive: true });
  fs.writeFileSync(path.join(targetDir, 'index.html'), html, 'utf8');
}

function main() {
  const baseHtmlPath = path.join(DIST_DIR, 'index.html');
  if (!fs.existsSync(baseHtmlPath)) {
    throw new Error('dist/index.html not found. Run vite build first.');
  }

  const baseHtml = fs.readFileSync(baseHtmlPath, 'utf8');
  const articles = extractPublishedArticles();
  const topics = extractTopics();
  const today = new Date().toISOString().split('T')[0];

  const sitemapUrls = [
    { loc: `${SITE_ORIGIN}/`, priority: '1.0', changefreq: 'weekly' },
    { loc: `${SITE_ORIGIN}/topics`, priority: '0.8', changefreq: 'weekly' },
    { loc: `${SITE_ORIGIN}/articles`, priority: '0.8', changefreq: 'weekly' },
    { loc: `${SITE_ORIGIN}/about`, priority: '0.6', changefreq: 'monthly' },
    { loc: `${SITE_ORIGIN}/community`, priority: '0.6', changefreq: 'monthly' }
  ];

  // Static core routes
  const staticRoutes = [
    {
      path: '/topics',
      title: `Topics | ${SITE_NAME}`,
      description: 'Explore interactive system deep dives across AI Automation, CRM, Marketing, Web Design, E-Commerce, and Operations.'
    },
    {
      path: '/articles',
      title: `Articles | ${SITE_NAME}`,
      description: 'Browse all published interactive guides and system deep dives on Systems to Scale.'
    },
    {
      path: '/about',
      title: `About | ${SITE_NAME}`,
      description: 'How Systems to Scale researches and builds interactive visual guides for modern business and software systems.'
    },
    {
      path: '/community',
      title: `Community | ${SITE_NAME}`,
      description: 'Join operators, builders, and engineers exploring how modern systems work under the hood.'
    }
  ];

  for (const r of staticRoutes) {
    writeRouteHtml(
      r.path,
      injectHeadTags(baseHtml, {
        title: r.title,
        description: r.description,
        canonicalUrl: `${SITE_ORIGIN}${r.path}`,
        ogType: 'website'
      })
    );
  }

  // Topic hubs
  for (const t of topics) {
    const canonicalUrl = `${SITE_ORIGIN}/topics/${t.slug}`;
    sitemapUrls.push({ loc: canonicalUrl, priority: '0.8', changefreq: 'weekly' });
    writeRouteHtml(
      `/topics/${t.slug}`,
      injectHeadTags(baseHtml, {
        title: `${t.title} — How It Works | ${SITE_NAME}`,
        description: t.description,
        canonicalUrl,
        ogType: 'website'
      })
    );
  }

  // Published articles
  for (const a of articles) {
    const canonicalUrl = `${SITE_ORIGIN}/articles/${a.slug}`;
    const isoDate = a.publishDate ? new Date(a.publishDate).toISOString().split('T')[0] : today;
    sitemapUrls.push({ loc: canonicalUrl, priority: '0.9', changefreq: 'monthly' });

    const jsonLd = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Organization',
          '@id': `${SITE_ORIGIN}/#organization`,
          name: SITE_NAME,
          url: SITE_ORIGIN,
          email: 'corrections@systemstoscale.tech'
        },
        {
          '@type': 'WebPage',
          '@id': `${canonicalUrl}#webpage`,
          url: canonicalUrl,
          name: `${a.title} | ${SITE_NAME}`,
          description: a.standfirst
        },
        {
          '@type': 'BreadcrumbList',
          '@id': `${canonicalUrl}#breadcrumb`,
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
            { '@type': 'ListItem', position: 2, name: 'Topics', item: `${SITE_ORIGIN}/topics` },
            { '@type': 'ListItem', position: 3, name: a.topic, item: `${SITE_ORIGIN}/topics/${a.topicSlug}` },
            { '@type': 'ListItem', position: 4, name: a.title, item: canonicalUrl }
          ]
        },
        {
          '@type': 'TechArticle',
          '@id': `${canonicalUrl}#article`,
          mainEntityOfPage: { '@id': `${canonicalUrl}#webpage` },
          headline: a.title,
          description: a.standfirst,
          datePublished: isoDate,
          dateModified: today,
          articleSection: a.topic,
          keywords: a.focusKeyword || a.topic,
          author: { '@id': `${SITE_ORIGIN}/#organization` },
          publisher: { '@id': `${SITE_ORIGIN}/#organization` }
        }
      ]
    };

    writeRouteHtml(
      `/articles/${a.slug}`,
      injectHeadTags(baseHtml, {
        title: `${a.title} | ${SITE_NAME}`,
        description: a.standfirst,
        canonicalUrl,
        ogType: 'article',
        jsonLd
      })
    );
  }

  // Write sitemap.xml
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls
  .map(
    (u) => `  <url>
    <loc>${escapeHtml(u.loc)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;
  fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml, 'utf8');

  console.log(
    `[SEO] Generated dist/sitemap.xml (${sitemapUrls.length} URLs) and static HTML shells for ${topics.length} topics + ${articles.length} published articles.`
  );
}

main();
