// Typing FreeX — Official Website
// Copyright (C) 2026 Typing FreeX Contributors
// SPDX-License-Identifier: AGPL-3.0-only

import { classifyAsset, isTrustedReleasePageUrl } from './classifier.ts';
import { renderSafeReleaseNotes } from './markdown.ts';
import type {
  ClassifiedAsset,
  GitHubReleaseRaw,
  ReleaseEntry,
  ReleaseFetchResult,
} from './types.ts';

export const GITHUB_OWNER = 'gnurendang';
export const GITHUB_REPO = 'typing-freex';
export const GITHUB_RELEASES_API = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/releases?per_page=20`;

const CACHE_KEY = 'tfx_gh_releases_v1';
const CACHE_TTL_MS = 5 * 60 * 1000;

interface CachedPayload {
  readonly etag: string | null;
  readonly savedAt: number;
  readonly result: ReleaseFetchResult;
}

export function normalizeReleases(rawList: readonly GitHubReleaseRaw[]): ReleaseEntry[] {
  const entries: ReleaseEntry[] = [];

  for (const raw of rawList) {
    if (raw.draft) continue;
    if (!isTrustedReleasePageUrl(raw.html_url)) continue;

    const assets: ClassifiedAsset[] = [];
    for (const rawAsset of raw.assets ?? []) {
      const classified = classifyAsset(rawAsset);
      if (classified) assets.push(classified);
    }

    const totalDownloads = assets.reduce((sum, item) => sum + item.downloadCount, 0);

    entries.push({
      id: raw.id,
      tagName: raw.tag_name,
      title: raw.name && raw.name.trim().length > 0 ? raw.name.trim() : raw.tag_name,
      publishedAt: raw.published_at ?? '',
      isPrerelease: Boolean(raw.prerelease),
      htmlUrl: raw.html_url,
      notesHtml: renderSafeReleaseNotes(raw.body),
      assets,
      totalDownloads,
    });
  }

  return entries;
}

export interface FetchReleasesOptions {
  readonly token?: string;
  readonly forceRefresh?: boolean;
  readonly fetchImpl?: typeof fetch;
  readonly timeoutMs?: number;
}

function readClientCache(): CachedPayload | null {
  if (typeof window === 'undefined' || !window.sessionStorage) return null;
  try {
    const raw = window.sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as CachedPayload;
  } catch {
    return null;
  }
}

function writeClientCache(payload: CachedPayload): void {
  if (typeof window === 'undefined' || !window.sessionStorage) return;
  try {
    window.sessionStorage.setItem(CACHE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota or private-mode restrictions.
  }
}

export async function fetchGitHubReleases(
  options: FetchReleasesOptions = {},
): Promise<ReleaseFetchResult> {
  const isBrowser = typeof window !== 'undefined';
  const fetchFn = options.fetchImpl ?? fetch;
  const timeoutMs = options.timeoutMs ?? 8000;

  const cached = isBrowser ? readClientCache() : null;
  if (
    isBrowser &&
    !options.forceRefresh &&
    cached &&
    Date.now() - cached.savedAt < CACHE_TTL_MS
  ) {
    return { ...cached.result, source: 'cache' };
  }

  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
  };

  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }

  if (isBrowser && cached?.etag) {
    headers['If-None-Match'] = cached.etag;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetchFn(GITHUB_RELEASES_API, {
      headers,
      signal: controller.signal,
    });

    if (response.status === 304 && cached) {
      const refreshed: CachedPayload = {
        etag: cached.etag,
        savedAt: Date.now(),
        result: { ...cached.result, fetchedAt: new Date().toISOString(), source: 'cache' },
      };
      writeClientCache(refreshed);
      return refreshed.result;
    }

    if (!response.ok) {
      const rateLimited = response.status === 403 || response.status === 429;
      return {
        status: 'error',
        releases: [],
        fetchedAt: new Date().toISOString(),
        source: isBrowser ? 'live' : 'build',
        errorMessage: rateLimited
          ? 'GitHub API rate limit reached. Please retry in a few minutes or open GitHub Releases directly.'
          : `GitHub API returned HTTP ${response.status}.`,
      };
    }

    const payload = (await response.json()) as unknown;
    if (!Array.isArray(payload)) {
      return {
        status: 'error',
        releases: [],
        fetchedAt: new Date().toISOString(),
        source: isBrowser ? 'live' : 'build',
        errorMessage: 'Unexpected response payload from GitHub Releases API.',
      };
    }

    const releases = normalizeReleases(payload as GitHubReleaseRaw[]);
    const result: ReleaseFetchResult = {
      status: releases.length > 0 ? 'ok' : 'empty',
      releases,
      fetchedAt: new Date().toISOString(),
      source: isBrowser ? 'live' : 'build',
    };

    if (isBrowser) {
      writeClientCache({
        etag: response.headers.get('etag'),
        savedAt: Date.now(),
        result,
      });
    }

    return result;
  } catch (err: unknown) {
    const message =
      err instanceof Error && err.name === 'AbortError'
        ? 'Timed out while contacting GitHub Releases API.'
        : 'Unable to reach GitHub Releases API right now.';
    return {
      status: 'error',
      releases: [],
      fetchedAt: new Date().toISOString(),
      source: isBrowser ? 'live' : 'build',
      errorMessage: message,
    };
  } finally {
    clearTimeout(timer);
  }
}
