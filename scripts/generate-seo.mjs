import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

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
  const marker = 'export const TOPICS: TopicData[] = ';
  const start = src.indexOf(marker);
  if (start === -1) return [];
  const after = src.slice(start + marker.length);
  const end = after.indexOf('\nexport const TOPIC_MAP');
  const arrSource = (end === -1 ? after : after.slice(0, end)).replace(/;\s*$/, '');
  const sandbox = {};
  vm.runInNewContext(`result = ${arrSource}`, sandbox);
  return (sandbox.result || []).map((t) => ({
    slug: t.slug,
    title: t.name,
    description: `${t.hook} ${t.scopeParagraph || ''}`.trim().slice(0, 160),
    scopeParagraph: t.scopeParagraph || t.hook
  }));
}

function extractArticleContents() {
  const src = fs.readFileSync(path.join(ROOT, 'src/data/article-contents.ts'), 'utf8');
  const marker = 'export const ARTICLE_CONTENTS: Record<string, DetailedArticleContent> = ';
  const idx = src.indexOf(marker);
  if (idx === -1) return {};
  const objSource = src.slice(idx + marker.length).replace(/;\s*$/, '');
  const sandbox = {};
  vm.runInNewContext(`result = ${objSource}`, sandbox);
  return sandbox.result || {};
}

function extractFaqArray(marker) {
  const src = fs.readFileSync(path.join(ROOT, 'src/components/articles/CrmFaqSection.tsx'), 'utf8');
  const start = src.indexOf(marker);
  if (start === -1) return [];
  const after = src.slice(start + marker.length);
  const end = after.indexOf('];');
  if (end === -1) return [];
  const arrSource = after.slice(0, end + 1);
  const sandbox = {};
  vm.runInNewContext(`result = ${arrSource}`, sandbox);
  return sandbox.result || [];
}

function renderInlineHtml(text) {
  const regex = /\[([^\]]+)\]\(((?:\/|https?:\/\/)[^)]+)\)/g;
  let out = '';
  let lastIdx = 0;
  let m;
  while ((m = regex.exec(text)) !== null) {
    out += escapeHtml(text.slice(lastIdx, m.index));
    const url = m[2];
    const isExternal = url.startsWith('http://') || url.startsWith('https://');
    if (isExternal) {
      out += `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(m[1])}</a>`;
    } else {
      out += `<a href="${SITE_ORIGIN}${escapeHtml(url)}">${escapeHtml(m[1])}</a>`;
    }
    lastIdx = regex.lastIndex;
  }
  out += escapeHtml(text.slice(lastIdx));
  return out;
}

function renderSemanticArticleHtml(article, detailed, faqs) {
  if (!detailed) {
    return `<main><article><h1>${escapeHtml(article.title)}</h1><p>${escapeHtml(article.standfirst)}</p></article></main>`;
  }

  const takeawaysHtml = (detailed.keyTakeaways || [])
    .map((t) => `<li>${escapeHtml(t)}</li>`)
    .join('');

  const sectionsHtml = (detailed.sections || [])
    .map((sec) => {
      const paras = (sec.content || []).map((p) => `<p>${renderInlineHtml(p)}</p>`).join('');
      const subs = (sec.subsections || [])
        .map(
          (sub) =>
            `<section><h3>${escapeHtml(sub.title)}</h3>${(sub.content || [])
              .map((p) => `<p>${renderInlineHtml(p)}</p>`)
              .join('')}</section>`
        )
        .join('');
      const tableHtml = sec.table
        ? `<table><thead><tr>${sec.table.headers
            .map((h) => `<th>${escapeHtml(h)}</th>`)
            .join('')}</tr></thead><tbody>${sec.table.rows
            .map((r) => `<tr>${r.map((c) => `<td>${escapeHtml(c)}</td>`).join('')}</tr>`)
            .join('')}</tbody></table>`
        : '';
      const formulaHtml = sec.formula
        ? `<p><strong>${escapeHtml(sec.formula.expression)}</strong> — ${escapeHtml(
            sec.formula.explanation
          )}</p>`
        : '';
      const calloutHtml = sec.callout
        ? `<blockquote><strong>${escapeHtml(sec.callout.title)}:</strong> ${escapeHtml(
            sec.callout.text
          )}</blockquote>`
        : '';
      return `<section><h2>${escapeHtml(sec.title)}</h2>${paras}${subs}${formulaHtml}${tableHtml}${calloutHtml}</section>`;
    })
    .join('');

  const faqHtml =
    faqs && faqs.length > 0
      ? `<section><h2>Frequently Asked Questions About Enterprise CRM</h2>${faqs
          .map((f) => `<article><h3>${escapeHtml(f.question)}</h3><p>${escapeHtml(f.answer)}</p></article>`)
          .join('')}</section>`
      : '';

  const sourcesHtml =
    detailed.sources && detailed.sources.length > 0
      ? `<section><h2>Sources &amp; Primary References</h2><ul>${detailed.sources
          .map(
            (s) =>
              `<li><a href="${escapeHtml(s.url)}" rel="noopener noreferrer">${escapeHtml(
                s.title
              )}</a> (${escapeHtml(s.publisher)}) — ${escapeHtml(s.note)}</li>`
          )
          .join('')}</ul></section>`
      : '';

  return `<main><article><h1>${escapeHtml(article.title)}</h1><p>${escapeHtml(
    article.standfirst
  )}</p><section><h2>What an Enterprise CRM Actually Does (At a Glance)</h2><p>${escapeHtml(
    detailed.answerIsland
  )}</p><ul>${takeawaysHtml}</ul></section>${sectionsHtml}${faqHtml}${sourcesHtml}</article></main>`;
}

function injectHeadAndBody(baseHtml, { title, description, canonicalUrl, ogType, jsonLd, bodyHtml }) {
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

  if (bodyHtml) {
    html = html.replace('<div id="root"></div>', `<div id="root">${bodyHtml}</div>`);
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
  const articleContents = extractArticleContents();
  const crmFaqs = extractFaqArray('export const CRM_FAQ_ITEMS: FaqItem[] = ');
  const agenticCrmFaqs = extractFaqArray('export const AGENTIC_CRM_FAQ_ITEMS: FaqItem[] = ');
  const cdpIdentityFaqs = extractFaqArray('export const CDP_IDENTITY_FAQ_ITEMS: FaqItem[] = ');
  const sfaPipelineFaqs = extractFaqArray('export const SFA_PIPELINE_FAQ_ITEMS: FaqItem[] = ');
  const serviceDeskFaqs = extractFaqArray('export const SERVICE_DESK_FAQ_ITEMS: FaqItem[] = ');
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
      description:
        'Explore interactive system deep dives across AI Automation, CRM, Marketing, Web Design, E-Commerce, and Operations.'
    },
    {
      path: '/articles',
      title: `Articles | ${SITE_NAME}`,
      description: 'Browse all published interactive guides and system deep dives on Systems to Scale.'
    },
    {
      path: '/about',
      title: `About | ${SITE_NAME}`,
      description:
        'How Systems to Scale researches and builds interactive visual guides for modern business and software systems.'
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
      injectHeadAndBody(baseHtml, {
        title: r.title,
        description: r.description,
        canonicalUrl: `${SITE_ORIGIN}${r.path}`,
        ogType: 'website'
      })
    );
  }

  // Bake WebSite + Organization + SearchAction JSON-LD into root dist/index.html
  const homeJsonLd = {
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
        '@type': 'WebSite',
        '@id': `${SITE_ORIGIN}/#website`,
        url: SITE_ORIGIN,
        name: SITE_NAME,
        publisher: { '@id': `${SITE_ORIGIN}/#organization` },
        potentialAction: {
          '@type': 'SearchAction',
          target: `${SITE_ORIGIN}/search?q={search_term_string}`,
          'query-input': 'required name=search_term_string'
        }
      }
    ]
  };
  fs.writeFileSync(
    baseHtmlPath,
    injectHeadAndBody(baseHtml, {
      title: `${SITE_NAME} — Understand the mechanism, not just the steps`,
      description:
        'Interactive visual guides dissecting how enterprise CRM, AI automation, ad auctions, browser rendering, and online checkout work under the hood.',
      canonicalUrl: `${SITE_ORIGIN}/`,
      ogType: 'website',
      jsonLd: homeJsonLd
    }),
    'utf8'
  );

  // Topic hubs (with CollectionPage + BreadcrumbList JSON-LD)
  for (const t of topics) {
    const canonicalUrl = `${SITE_ORIGIN}/topics/${t.slug}`;
    sitemapUrls.push({ loc: canonicalUrl, priority: '0.8', changefreq: 'weekly' });
    const topicJsonLd = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'CollectionPage',
          '@id': `${canonicalUrl}#collection`,
          url: canonicalUrl,
          name: `${t.title} | ${SITE_NAME}`,
          description: t.scopeParagraph
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
            { '@type': 'ListItem', position: 2, name: 'Topics', item: `${SITE_ORIGIN}/topics` },
            { '@type': 'ListItem', position: 3, name: t.title, item: canonicalUrl }
          ]
        }
      ]
    };
    writeRouteHtml(
      `/topics/${t.slug}`,
      injectHeadAndBody(baseHtml, {
        title: `${t.title} — How It Works | ${SITE_NAME}`,
        description: t.description,
        canonicalUrl,
        ogType: 'website',
        jsonLd: topicJsonLd,
        bodyHtml: `<main><section><h1>${escapeHtml(t.title)}</h1><p>${escapeHtml(
          t.scopeParagraph
        )}</p></section></main>`
      })
    );
  }

  // Published articles (with baked @graph JSON-LD + FAQPage + full semantic HTML body)
  for (const a of articles) {
    const canonicalUrl = `${SITE_ORIGIN}/articles/${a.slug}`;
    const isoDate = a.publishDate ? new Date(a.publishDate).toISOString().split('T')[0] : today;
    sitemapUrls.push({ loc: canonicalUrl, priority: '0.9', changefreq: 'monthly' });

    const detailed = articleContents[a.slug];
    const faqs =
      a.slug === 'how-enterprise-crm-works'
        ? crmFaqs
        : a.slug === 'agentic-ai-in-crm-explained'
        ? agenticCrmFaqs
        : a.slug === 'cdp-identity-resolution-crm'
        ? cdpIdentityFaqs
        : a.slug === 'sales-force-automation-pipeline-mechanics'
        ? sfaPipelineFaqs
        : a.slug === 'service-desk-routing-sla-architecture'
        ? serviceDeskFaqs
        : [];

    const graph = [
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
        ...(detailed?.sources?.length ? { citation: detailed.sources.map((s) => s.url) } : {}),
        author: { '@id': `${SITE_ORIGIN}/#organization` },
        publisher: { '@id': `${SITE_ORIGIN}/#organization` }
      }
    ];

    if (faqs.length > 0) {
      graph.push({
        '@type': 'FAQPage',
        '@id': `${canonicalUrl}#faq`,
        mainEntity: faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer
          }
        }))
      });
    }

    writeRouteHtml(
      `/articles/${a.slug}`,
      injectHeadAndBody(baseHtml, {
        title: `${a.title} | ${SITE_NAME}`,
        description: a.standfirst,
        canonicalUrl,
        ogType: 'article',
        jsonLd: { '@context': 'https://schema.org', '@graph': graph },
        bodyHtml: renderSemanticArticleHtml(a, detailed, faqs)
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

  // Write llms.txt for AI crawlers & retrieval agents
  const llmsTxt = `# ${SITE_NAME}
> Interactive visual guides explaining how modern software, CRM, automation, e-commerce, and operations systems work under the hood.

## Core Pages
- [Home](${SITE_ORIGIN}/): Overview of Systems to Scale.
- [Topics](${SITE_ORIGIN}/topics): All system topic hubs.
- [Articles](${SITE_ORIGIN}/articles): Index of published deep-dive guides.

## Topic Hubs
${topics.map((t) => `- [${t.title}](${SITE_ORIGIN}/topics/${t.slug}): ${t.description}`).join('\n')}

## Published Deep-Dive Guides
${articles.map((a) => `- [${a.title}](${SITE_ORIGIN}/articles/${a.slug}): ${a.standfirst}`).join('\n')}
`;
  fs.writeFileSync(path.join(DIST_DIR, 'llms.txt'), llmsTxt, 'utf8');

  console.log(
    `[SEO] Generated dist/sitemap.xml (${sitemapUrls.length} URLs), dist/llms.txt, and semantic static HTML shells for ${topics.length} topics + ${articles.length} published articles.`
  );
}

main();
