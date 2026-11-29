import React, { useEffect } from 'react';
import { GalaxyHero } from '../components/galaxy/GalaxyHero';
import { TopicTrailers } from '../components/sections/TopicTrailers';
import { FeaturedArticles } from '../components/sections/FeaturedArticles';
import { Misconceptions } from '../components/sections/Misconceptions';
import { CaseStudies } from '../components/sections/CaseStudies';
import { NewsletterCta } from '../components/sections/NewsletterCta';
import { applyPageSeo, SITE_NAME, SITE_ORIGIN } from '../utils/seo';

export const HomePage: React.FC = () => {
  useEffect(() => {
    return applyPageSeo({
      path: '/',
      title: `${SITE_NAME} — Understand how modern software & business systems work`,
      description:
        'Interactive visual guides dissecting how enterprise CRM, AI automation, ad auctions, browser rendering, and online checkout work under the hood.',
      jsonLd: {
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
      }
    });
  }, []);
  return (
    <main>
      {/* Section 01: Galaxy Hero */}
      <GalaxyHero />

      {/* Section 02: Topic Trailers (8 Bento Cards) */}
      <TopicTrailers />

      {/* Section 03: Featured Articles & Ghost-Links */}
      <FeaturedArticles />

      {/* Section 04: Interactive Misconceptions */}
      <Misconceptions />

      {/* Section 05: Real-World Case Studies */}
      <CaseStudies />

      {/* Section 06: Weekly Mechanism Dispatch CTA */}
      <NewsletterCta />
    </main>
  );
};
