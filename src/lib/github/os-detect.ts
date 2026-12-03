// Typing FreeX — Official Website
// Copyright (C) 2026 Typing FreeX Contributors
// SPDX-License-Identifier: AGPL-3.0-only

import type { OperatingSystem } from './types.ts';

export type VisitorOs = Exclude<OperatingSystem, 'verification' | 'other'>;

export function detectVisitorOs(userAgent?: string, platformHint?: string): VisitorOs {
  const source = `${platformHint ?? ''} ${userAgent ?? ''}`.toLowerCase();

  if (source.includes('win')) return 'windows';
  if (source.includes('mac') || source.includes('darwin')) return 'macos';
  return 'linux';
}

export function getBrowserVisitorOs(): VisitorOs {
  if (typeof navigator === 'undefined') return 'linux';
  const navWithUad = navigator as Navigator & {
    userAgentData?: { platform?: string };
  };
  return detectVisitorOs(navigator.userAgent, navWithUad.userAgentData?.platform);
}
