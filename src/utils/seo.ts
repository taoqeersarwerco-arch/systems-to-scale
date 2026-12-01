export interface SeoFaqItem {
  question: string;
  answer: string;
}

export interface ArticleSeoConfig {
  slug: string;
  title: string;
  description: string;
  topic: string;
  topicSlug: string;
  focusKeyword?: string;
  publishDate?: string;
  modifiedDate?: string;
  faqs?: SeoFaqItem[];
  citations?: string[];
}

export interface PageSeoConfig {
  path: string;
  title: string;
  description: string;
  ogType?: 'website' | 'article';
  robots?: string;
  jsonLd?: Record<string, unknown>;
}

export const SITE_ORIGIN = 'https://systemstoscale.tech';
export const SITE_NAME = 'Systems to Scale';

function upsertMeta(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string): void {
  let link = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

function upsertJsonLd(id: string, payload: Record<string, unknown>): void {
  let scriptEl = document.getElementById(id) as HTMLScriptElement | null;
  if (!scriptEl) {
    scriptEl = document.createElement('script');
    scriptEl.id = id;
    scriptEl.type = 'application/ld+json';
    document.head.appendChild(scriptEl);
  }
  scriptEl.textContent = JSON.stringify(payload);
}

export function buildArticleJsonLd(config: ArticleSeoConfig) {
  const canonicalUrl = `${SITE_ORIGIN}/articles/${config.slug}`;
  const topicUrl = `${SITE_ORIGIN}/topics/${config.topicSlug}`;
  const isoDate = config.publishDate
    ? new Date(config.publishDate).toISOString().split('T')[0]
    : '2026-11-02';
  const isoModified = config.modifiedDate || isoDate;

  const graph: Record<string, unknown>[] = [
    {
      '@type': 'Organization',
      '@id': `${SITE_ORIGIN}/#organization`,
      name: SITE_NAME,
      url: SITE_ORIGIN,
      email: 'corrections@systemstoscale.tech',
      publishingPrinciples: `${SITE_ORIGIN}/about`
    },
    {
      '@type': 'WebPage',
      '@id': `${canonicalUrl}#webpage`,
      url: canonicalUrl,
      name: `${config.title} | ${SITE_NAME}`,
      description: config.description,
      isPartOf: { '@id': `${SITE_ORIGIN}/#website` },
      breadcrumb: { '@id': `${canonicalUrl}#breadcrumb` }
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${canonicalUrl}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
        { '@type': 'ListItem', position: 2, name: 'Topics', item: `${SITE_ORIGIN}/topics` },
        { '@type': 'ListItem', position: 3, name: config.topic, item: topicUrl },
        { '@type': 'ListItem', position: 4, name: config.title, item: canonicalUrl }
      ]
    },
    {
      '@type': 'TechArticle',
      '@id': `${canonicalUrl}#article`,
      mainEntityOfPage: { '@id': `${canonicalUrl}#webpage` },
      headline: config.title,
      description: config.description,
      datePublished: isoDate,
      dateModified: isoModified,
      articleSection: config.topic,
      keywords: config.focusKeyword || config.topic,
      ...(config.citations && config.citations.length > 0 ? { citation: config.citations } : {}),
      author: { '@id': `${SITE_ORIGIN}/#organization` },
      publisher: { '@id': `${SITE_ORIGIN}/#organization` }
    }
  ];

  if (config.faqs && config.faqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${canonicalUrl}#faq`,
      mainEntity: config.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer
        }
      }))
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph
  };
}

export function applyPageSeo(config: PageSeoConfig): () => void {
  const prevTitle = document.title;
  const cleanPath = config.path === '/' ? '/' : config.path.replace(/\/+$/, '');
  const canonicalUrl = `${SITE_ORIGIN}${cleanPath}`;
  const fullTitle = config.title.includes(SITE_NAME)
    ? config.title
    : `${config.title} | ${SITE_NAME}`;

  document.title = fullTitle;
  upsertCanonical(canonicalUrl);
  upsertMeta('name', 'description', config.description);
  upsertMeta('name', 'robots', config.robots || 'index, follow');

  upsertMeta('property', 'og:type', config.ogType || 'website');
  upsertMeta('property', 'og:site_name', SITE_NAME);
  upsertMeta('property', 'og:title', fullTitle);
  upsertMeta('property', 'og:description', config.description);
  upsertMeta('property', 'og:url', canonicalUrl);

  upsertMeta('name', 'twitter:card', 'summary_large_image');
  upsertMeta('name', 'twitter:title', fullTitle);
  upsertMeta('name', 'twitter:description', config.description);

  const scriptId = 'sts-page-jsonld';
  if (config.jsonLd) {
    upsertJsonLd(scriptId, config.jsonLd);
  }

  return () => {
    document.title = prevTitle;
    const existing = document.getElementById(scriptId);
    if (existing) existing.remove();
  };
}

export function applyArticleSeo(config: ArticleSeoConfig): () => void {
  const prevTitle = document.title;
  const canonicalUrl = `${SITE_ORIGIN}/articles/${config.slug}`;

  document.title = `${config.title} | ${SITE_NAME}`;
  upsertCanonical(canonicalUrl);
  upsertMeta('name', 'description', config.description);
  upsertMeta('name', 'robots', 'index, follow');

  upsertMeta('property', 'og:type', 'article');
  upsertMeta('property', 'og:site_name', SITE_NAME);
  upsertMeta('property', 'og:title', `${config.title} | ${SITE_NAME}`);
  upsertMeta('property', 'og:description', config.description);
  upsertMeta('property', 'og:url', canonicalUrl);
  upsertMeta('property', 'article:section', config.topic);

  upsertMeta('name', 'twitter:card', 'summary_large_image');
  upsertMeta('name', 'twitter:title', `${config.title} | ${SITE_NAME}`);
  upsertMeta('name', 'twitter:description', config.description);

  const scriptId = 'sts-article-jsonld';
  upsertJsonLd(scriptId, buildArticleJsonLd(config));

  return () => {
    document.title = prevTitle;
    upsertCanonical(`${SITE_ORIGIN}/`);
    const existing = document.getElementById(scriptId);
    if (existing) existing.remove();
  };
}
