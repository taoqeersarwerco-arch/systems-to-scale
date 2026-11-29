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

export function applyArticleSeo(config: ArticleSeoConfig): () => void {
  const prevTitle = document.title;
  const canonicalUrl = `${SITE_ORIGIN}/articles/${config.slug}`;

  document.title = `${config.title} | ${SITE_NAME}`;
  upsertCanonical(canonicalUrl);
  upsertMeta('name', 'description', config.description);

  // Open Graph
  upsertMeta('property', 'og:type', 'article');
  upsertMeta('property', 'og:site_name', SITE_NAME);
  upsertMeta('property', 'og:title', `${config.title} | ${SITE_NAME}`);
  upsertMeta('property', 'og:description', config.description);
  upsertMeta('property', 'og:url', canonicalUrl);
  upsertMeta('property', 'article:section', config.topic);

  // Twitter / X Card
  upsertMeta('name', 'twitter:card', 'summary_large_image');
  upsertMeta('name', 'twitter:title', `${config.title} | ${SITE_NAME}`);
  upsertMeta('name', 'twitter:description', config.description);

  // Unified @graph JSON-LD
  const scriptId = 'sts-article-jsonld';
  let scriptEl = document.getElementById(scriptId) as HTMLScriptElement | null;
  if (!scriptEl) {
    scriptEl = document.createElement('script');
    scriptEl.id = scriptId;
    scriptEl.type = 'application/ld+json';
    document.head.appendChild(scriptEl);
  }
  scriptEl.textContent = JSON.stringify(buildArticleJsonLd(config));

  return () => {
    document.title = prevTitle;
    upsertCanonical(`${SITE_ORIGIN}/`);
    const existing = document.getElementById(scriptId);
    if (existing) existing.remove();
  };
}
