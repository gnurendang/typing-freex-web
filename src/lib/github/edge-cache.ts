// Typing FreeX — Official Website
// Copyright (C) 2026 Typing FreeX Contributors
// SPDX-License-Identifier: AGPL-3.0-only

import type { ReleaseFetchResult } from './types.ts';

export interface EdgeIsolateCacheEntry {
  readonly result: ReleaseFetchResult;
  readonly etag: string | null;
  readonly expiresAt: number;
}

// Shared in-isolate cache between `/api/releases` and `/api/rebuild` inside the same Pages Functions Worker.
let isolateCache: EdgeIsolateCacheEntry | null = null;

export function getEdgeIsolateCache(): EdgeIsolateCacheEntry | null {
  return isolateCache;
}

export function setEdgeIsolateCache(entry: EdgeIsolateCacheEntry): void {
  isolateCache = entry;
}

export function clearEdgeIsolateCache(): void {
  isolateCache = null;
}
