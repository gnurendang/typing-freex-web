// Typing FreeX — Official Website
// Copyright (C) 2026 Typing FreeX Contributors
// SPDX-License-Identifier: AGPL-3.0-only

export interface PrivacyMatrixRow {
  readonly requirement: string;
  readonly implementation: string;
}

export const PRIVACY_MATRIX: readonly PrivacyMatrixRow[] = [
  {
    requirement: 'Offline-by-Design',
    implementation:
      'Typing FreeX runs 100% locally on your desktop. Typing sessions, WPM history, custom texts, and profiles never leave your device.',
  },
  {
    requirement: 'Data Minimization',
    implementation:
      'No account registration, no email address, no phone number, and no personal identifiers are ever requested.',
  },
  {
    requirement: 'Zero App Telemetry',
    implementation:
      'No crash reporters, analytics beacons, advertising SDKs, or background network calls inside the desktop application.',
  },
  {
    requirement: 'Local Storage Only',
    implementation:
      'All typing history and achievement states are persisted exclusively in local SQLite databases stored inside your OS user data directory.',
  },
  {
    requirement: 'Website Aggregate Counters',
    implementation:
      'This website sets zero cookies and stores zero IP addresses, User-Agent strings, or personal identifiers. When enabled on our host, it records only anonymous daily aggregate counts (page views, donate clicks, and installer format clicks) and strictly honors Do Not Track and Global Privacy Control.',
  },
] as const;
