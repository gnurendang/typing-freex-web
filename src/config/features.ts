// Typing FreeX — Official Website
// Copyright (C) 2026 Typing FreeX Contributors
// SPDX-License-Identifier: AGPL-3.0-only

export type FeatureIconKey = 'fast' | 'private' | 'secure' | 'fun' | 'free' | 'ergonomic';

export interface FeatureItem {
  readonly icon: FeatureIconKey;
  readonly title: string;
  readonly description: string;
  readonly links?: readonly { readonly label: string; readonly href: string; readonly external?: boolean }[];
}

export const FEATURES: readonly FeatureItem[] = [
  {
    icon: 'fast',
    title: 'Fast',
    description:
      'Instant startup and sub-millisecond input responsiveness engineered with a native Rust desktop core.',
  },
  {
    icon: 'private',
    title: 'Private',
    description:
      '100% offline-first with local SQLite storage. No accounts, no telemetry, no cloud tracking.',
  },
  {
    icon: 'secure',
    title: 'Secure',
    description:
      'Verifiable offline installers backed by SHA-256 checksums, OpenPGP signatures, and build provenance.',
  },
  {
    icon: 'fun',
    title: 'Fun',
    description:
      '6 typing modes, 45+ tier endless achievements, trophy showcase, and 27 mechanical keystroke sound packs.',
  },
  {
    icon: 'free',
    title: 'Free Software',
    description: 'Free software respecting your four essential freedoms under GNU AGPL-3.0-only. No ads, no paywalls. Powered by community support.',
    links: [{ label: 'your donations', href: '/#donate' }],
  },
  {
    icon: 'ergonomic',
    title: 'Ergonomic',
    description:
      'Interactive 10-finger hand posture guide, live split keymap feedback, and distraction-free Tape Mode.',
  },
] as const;
