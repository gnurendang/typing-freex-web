// Typing FreeX — Official Website
// Copyright (C) 2026 Typing FreeX Contributors
// SPDX-License-Identifier: AGPL-3.0-only

/**
 * Official donation configuration for Typing FreeX (Trakteer).
 * Update the QR asset at `public/images/trakteer-qr.webp` or URL below if needed.
 */

export const DONATE_CONFIG = {
  eyebrow: 'Donate',
  heading: 'Support Typing FreeX',
  intro:
    'Typing FreeX is free software — libre, ad-free, and respectful of your freedom under GNU AGPL-3.0-only. If it helps you type faster every day, consider supporting ongoing development and cross-platform releases via Trakteer.',
  trakteer: {
    url: 'https://trakteer.id/gnurendang',
    ctaLabel: 'Support on Trakteer',
    qrSrc: '/images/trakteer-qr.webp',
    qrAlt: 'Trakteer QR code to support Typing FreeX development',
    caption: 'Scan with QRIS, e-wallet, or mobile banking via Trakteer',
  },
} as const;
