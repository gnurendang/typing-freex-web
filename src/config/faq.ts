// Typing FreeX — Official Website
// Copyright (C) 2026 Typing FreeX Contributors
// SPDX-License-Identifier: AGPL-3.0-only

export interface FaqItem {
  readonly question: string;
  readonly paragraphs: readonly string[];
  readonly links?: readonly { readonly label: string; readonly href: string; readonly external?: boolean }[];
}

export const FAQ_ITEMS: readonly FaqItem[] = [
  {
    question: 'Who is developing Typing FreeX?',
    paragraphs: [
      'Typing FreeX is an independent free software desktop application created and maintained by Typing FreeX Contributors under the GNU Affero General Public License v3.0 (AGPL-3.0-only).',
    ],
  },
  {
    question: 'Does Typing FreeX require an internet connection?',
    paragraphs: [
      'No. Typing FreeX is strictly offline-first. All typing modes (Time, Words, Quote across 17 languages, Tech, Zen, and Custom Text), mechanical audio synthesis, and SQLite analytics run 100% locally on your machine with zero network telemetry.',
    ],
  },
  {
    question: 'Which operating systems and package formats are supported?',
    paragraphs: [
      'Official releases target GNU/Linux x86_64 (AppImage, DEB, Flatpak), Windows x86_64 (offline NSIS .exe and .msi installers), and macOS (offline Apple Silicon arm64 and Intel x86_64 .dmg bundles).',
    ],
    links: [{ label: 'Browse official downloads', href: '/download' }],
  },
  {
    question: 'How can I verify that my downloaded installer is authentic?',
    paragraphs: [
      'Every official release ships with SHA256SUMS, SHA512SUMS, detached OpenPGP signatures, and build provenance attestations. Use the verification commands on the Download page before installing any binary.',
    ],
  },
  {
    question: 'I love Typing FreeX, how can I contribute or donate?',
    paragraphs: [
      'You can help by sharing feedback, contributing translations or patches, or supporting ongoing free software development and cross-platform builds via Trakteer below.',
    ],
    links: [{ label: 'Support via Trakteer', href: '/#donate' }],
  },
] as const;
