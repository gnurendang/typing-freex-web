// Typing FreeX — Official Website
// Copyright (C) 2026 Typing FreeX Contributors
// SPDX-License-Identifier: AGPL-3.0-only

import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import svelte from '@astrojs/svelte';
import { viteConfig } from './vite.config.ts';

export default defineConfig({
  site: 'https://typing-freex.unix.my.id',
  output: 'static',
  trailingSlash: 'never',
  compressHTML: true,
  prefetch: {
    prefetchAll: true,
    defaultStrategy: 'hover',
  },
  build: {
    inlineStylesheets: 'auto',
  },
  integrations: [
    svelte(),
    sitemap({
      filter: (page) => !page.endsWith('/404') && !page.endsWith('/404/'),
    }),
  ],
  vite: viteConfig,
});
