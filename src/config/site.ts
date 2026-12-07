// Typing FreeX — Official Website
// Copyright (C) 2026 Typing FreeX Contributors
// SPDX-License-Identifier: AGPL-3.0-only

export interface NavItem {
  readonly label: string;
  readonly href: string;
}

export const SITE = {
  name: 'Typing FreeX',
  url: 'https://typing-freex.unix.my.id',
  tagline: 'Master your typing, strictly offline',
  description:
    'Fast, strictly offline free software desktop typing test engine built with Tauri v2, Svelte 5, and Rust. Zero telemetry, sub-millisecond input, licensed under GNU AGPL-3.0-only.',
  ogImage: '/images/typing-freex-quote.webp',
  ogImageWidth: 1440,
  ogImageHeight: 867,
  ogImageAlt: 'Typing FreeX offline free software desktop typing test engine interface',
  repoUrl: 'https://github.com/gnurendang/typing-freex',
  releasesUrl: 'https://github.com/gnurendang/typing-freex/releases',
  issuesUrl: 'https://github.com/gnurendang/typing-freex/issues',
  licenseUrl: 'https://www.gnu.org/licenses/agpl-3.0.en.html',
  licenseName: 'GNU AGPL-3.0-only',
  location: 'Free Software Community Project',
  copyright: '© 2026 Typing FreeX Contributors. Licensed under GNU AGPL-3.0-only.',
} as const;

export const NAV_ITEMS: readonly NavItem[] = [
  { label: 'Home', href: '/' },
  { label: 'Features', href: '/#features' },
  { label: 'Download', href: '/download' },
  { label: 'Privacy', href: '/privacy' },
  { label: 'Help', href: '/#help' },
  { label: 'Donate', href: '/#donate' },
] as const;
