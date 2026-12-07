// Typing FreeX — Official Website
// Copyright (C) 2026 Typing FreeX Contributors
// SPDX-License-Identifier: AGPL-3.0-only

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { FAQ_ITEMS } from '../src/config/faq.ts';
import { SITE } from '../src/config/site.ts';
import {
  buildBreadcrumbSchema,
  buildFaqSchema,
  buildSoftwareApplicationSchema,
  buildWebSiteSchema,
  serializeJsonLd,
} from '../src/lib/seo/jsonld.ts';

describe('SEO JSON-LD Structured Data Builders', () => {
  it('escapes script-closing sequences safely in serializeJsonLd', () => {
    const raw = serializeJsonLd({
      '@type': 'WebSite',
      name: 'Test </script><script>alert(1)</script>',
    });
    assert.equal(raw.includes('</script>'), false);
    assert.equal(raw.includes('\\u003c/script\\u003e'), true);
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    assert.equal(parsed['@context'], 'https://schema.org');
  });

  it('builds valid SoftwareApplication schema for Typing FreeX FOSS release', () => {
    const schema = buildSoftwareApplicationSchema({ softwareVersion: 'v0.1.2' });
    assert.equal(schema['@type'], 'SoftwareApplication');
    assert.equal(schema.name, SITE.name);
    assert.equal(schema.softwareVersion, 'v0.1.2');
    assert.equal(schema.isAccessibleForFree, true);
    assert.equal(schema.license, 'https://www.gnu.org/licenses/agpl-3.0.en.html');
    assert.equal(schema.downloadUrl, 'https://typing-freex.unix.my.id/download');
    assert.equal(
      schema.screenshot,
      'https://typing-freex.unix.my.id/images/typing-freex-quote.webp',
    );
  });

  it('builds valid WebSite, FAQPage, and BreadcrumbList schemas', () => {
    const website = buildWebSiteSchema();
    assert.equal(website['@type'], 'WebSite');
    assert.equal(website.url, 'https://typing-freex.unix.my.id/');

    const faq = buildFaqSchema(FAQ_ITEMS);
    assert.equal(faq['@type'], 'FAQPage');
    assert.equal(Array.isArray(faq.mainEntity), true);
    assert.equal((faq.mainEntity as unknown[]).length, FAQ_ITEMS.length);

    const crumbs = buildBreadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'Download', path: '/download' },
    ]);
    assert.equal(crumbs['@type'], 'BreadcrumbList');
    const items = crumbs.itemListElement as Array<{ position: number; item: string }>;
    assert.equal(items[0]?.item, 'https://typing-freex.unix.my.id/');
    assert.equal(items[1]?.item, 'https://typing-freex.unix.my.id/download');
  });
});
