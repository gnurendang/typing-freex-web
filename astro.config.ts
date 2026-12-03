// Typing FreeX — Official Website
// Copyright (C) 2026 Typing FreeX Contributors
// SPDX-License-Identifier: AGPL-3.0-only

import { defineConfig } from 'astro/config';
import svelte from '@astrojs/svelte';
import { viteConfig } from './vite.config.ts';

export default defineConfig({
  site: 'https://typing-freex.github.io',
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
  integrations: [svelte()],
  vite: viteConfig,
});
