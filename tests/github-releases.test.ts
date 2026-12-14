// Typing FreeX — Official Website
// Copyright (C) 2026 Typing FreeX Contributors
// SPDX-License-Identifier: AGPL-3.0-only

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  ALLOWED_DOWNLOAD_PREFIX,
  classifyAsset,
  formatBytes,
  isTrustedDownloadUrl,
} from '../src/lib/github/classifier.ts';
import {
  CLIENT_FRESH_TTL_MS,
  fetchGitHubReleases,
  isResultNewer,
  normalizeReleases,
  shouldBackgroundRevalidate,
} from '../src/lib/github/client.ts';
import { renderSafeReleaseNotes } from '../src/lib/github/markdown.ts';
import { detectVisitorOs } from '../src/lib/github/os-detect.ts';
import { loadFallbackSnapshot } from '../src/lib/github/snapshot.ts';
import {
  computeGitHubSignature,
  evaluateReleaseWebhook,
  verifyGitHubSignature,
} from '../src/lib/github/webhook.ts';
import type {
  GitHubReleaseAssetRaw,
  GitHubReleaseRaw,
  ReleaseFetchResult,
} from '../src/lib/github/types.ts';

function makeAsset(name: string, urlOverride?: string): GitHubReleaseAssetRaw {
  return {
    id: Math.floor(Math.random() * 100000),
    name,
    size: 15_728_640,
    download_count: 42,
    content_type: 'application/octet-stream',
    browser_download_url: urlOverride ?? `${ALLOWED_DOWNLOAD_PREFIX}v1.0.0/${name}`,
    updated_at: '2026-12-03T00:00:00Z',
  };
}

describe('GitHub Release Asset Classifier', () => {
  it('classifies GNU/Linux, Windows, macOS, and verification files accurately', () => {
    const appImage = classifyAsset(makeAsset('Typing-FreeX_1.0.0_x86_64.AppImage'));
    assert.equal(appImage?.os, 'linux');
    assert.equal(appImage?.format, 'AppImage');
    assert.equal(appImage?.arch, 'x86_64');
    assert.equal(appImage?.isRecommendedDefault, true);

    const deb = classifyAsset(makeAsset('typing-freex_1.0.0_amd64.deb'));
    assert.equal(deb?.os, 'linux');
    assert.equal(deb?.format, 'DEB');
    assert.equal(deb?.arch, 'x86_64');

    const flatpak = classifyAsset(makeAsset('Typing-FreeX_1.0.0_x86_64.flatpak'));
    assert.equal(flatpak?.os, 'linux');
    assert.equal(flatpak?.format, 'Flatpak');

    const nsis = classifyAsset(makeAsset('Typing-FreeX_1.0.0_x64-setup.exe'));
    assert.equal(nsis?.os, 'windows');
    assert.equal(nsis?.format, 'NSIS Installer (.exe)');
    assert.equal(nsis?.arch, 'x86_64');

    const msi = classifyAsset(makeAsset('Typing-FreeX_1.0.0_x64.msi'));
    assert.equal(msi?.os, 'windows');
    assert.equal(msi?.format, 'MSI Installer (.msi)');

    const dmgArm = classifyAsset(makeAsset('Typing-FreeX_1.0.0_aarch64.dmg'));
    assert.equal(dmgArm?.os, 'macos');
    assert.equal(dmgArm?.format, 'macOS Disk Image (.dmg)');
    assert.equal(dmgArm?.arch, 'arm64');

    const sha = classifyAsset(makeAsset('SHA256SUMS.txt'));
    assert.equal(sha?.os, 'verification');
    assert.equal(sha?.format, 'SHA256 Checksums');

    const sig = classifyAsset(makeAsset('SHA256SUMS.txt.asc'));
    assert.equal(sig?.os, 'verification');
    assert.equal(sig?.format, 'GPG Signature');
  });

  it('rejects untrusted external download URLs', () => {
    assert.equal(isTrustedDownloadUrl('https://evil.example/typing-freex.exe'), false);
    const rejected = classifyAsset(
      makeAsset('Typing-FreeX.exe', 'https://evil.example/Typing-FreeX.exe'),
    );
    assert.equal(rejected, null);
  });

  it('formats byte sizes cleanly', () => {
    assert.equal(formatBytes(512), '512 B');
    assert.equal(formatBytes(2048), '2.0 KiB');
    assert.equal(formatBytes(15_728_640), '15.0 MiB');
  });
});

describe('Safe GFM Release Notes Renderer', () => {
  it('escapes script tags and blocks javascript: URLs', () => {
    const dirty =
      '## Highlights\n- Fixed <script>alert(1)</script>\n- [Click](javascript:alert(2))\n- [Safe](https://github.com/gnurendang/typing-freex)';
    const html = renderSafeReleaseNotes(dirty);
    assert.equal(html.includes('<script>'), false);
    assert.equal(html.includes('javascript:'), false);
    assert.equal(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'), true);
    assert.equal(html.includes('href="https://github.com/gnurendang/typing-freex"'), true);
  });

  it('renders GFM tables, fenced code blocks with # comments, h4, blockquotes, hr, and italic', () => {
    const gfm = [
      '#### SHA256 Checksums (`SHA256SUMS.txt`)',
      '',
      '| File | OS | Format |',
      '| :--- | :---: | ---: |',
      '| `app.AppImage` | GNU/Linux | AppImage |',
      '',
      '> **macOS Note:** If macOS says *"damaged"*, run `xattr -cr`.',
      '',
      '---',
      '',
      '```bash',
      '# GNU/Linux',
      'sha256sum --check SHA256SUMS.txt',
      '```',
    ].join('\n');

    const html = renderSafeReleaseNotes(gfm);
    assert.equal(html.includes('<h5 '), true);
    assert.equal(html.includes('<table '), true);
    assert.equal(html.includes('overflow-x-auto'), true);
    assert.equal(html.includes('<blockquote '), true);
    assert.equal(html.includes('<em class="italic text-slate-700">&quot;damaged&quot;</em>'), true);
    assert.equal(html.includes('<hr '), true);
    assert.equal(html.includes('<pre '), true);
    assert.equal(html.includes('# GNU/Linux\nsha256sum --check SHA256SUMS.txt'), true);
    assert.equal(html.includes('<h3>GNU/Linux</h3>'), false);
  });
});

describe('GitHub Releases Client, 60s SWR Cache & Deleted-Release Precedence', () => {
  it('handles 0 published releases cleanly as status "empty"', async () => {
    const mockFetch: typeof fetch = async () =>
      new Response(JSON.stringify([]), { status: 200, headers: { 'Content-Type': 'application/json' } });

    const res = await fetchGitHubReleases({ fetchImpl: mockFetch });
    assert.equal(res.status, 'empty');
    assert.equal(res.releases.length, 0);
  });

  it('handles HTTP 403 rate limit cleanly as status "error"', async () => {
    const mockFetch: typeof fetch = async () => new Response('rate limit', { status: 403 });
    const res = await fetchGitHubReleases({ fetchImpl: mockFetch });
    assert.equal(res.status, 'error');
    assert.match(res.errorMessage ?? '', /rate limit/i);
  });

  it('filters out draft releases and keeps valid published releases', () => {
    const raw: GitHubReleaseRaw[] = [
      {
        id: 1,
        tag_name: 'v0.1.0',
        name: 'Draft',
        body: '',
        draft: true,
        prerelease: false,
        published_at: '2026-12-01T00:00:00Z',
        html_url: 'https://github.com/gnurendang/typing-freex/releases/tag/v0.1.0',
        assets: [],
      },
      {
        id: 2,
        tag_name: 'v1.0.0',
        name: 'Typing FreeX v1.0.0',
        body: '- Initial release',
        draft: false,
        prerelease: false,
        published_at: '2026-12-03T00:00:00Z',
        html_url: 'https://github.com/gnurendang/typing-freex/releases/tag/v1.0.0',
        assets: [makeAsset('Typing-FreeX_1.0.0_x86_64.AppImage')],
      },
    ];
    const normalized = normalizeReleases(raw);
    assert.equal(normalized.length, 1);
    assert.equal(normalized[0]?.tagName, 'v1.0.0');
    assert.equal(normalized[0]?.totalDownloads, 42);
  });

  it('evaluates 60-second background revalidation window accurately', () => {
    const now = Date.parse('2026-12-07T12:15:00Z');
    const fresh = new Date(now - 30 * 1000).toISOString();
    const stale = new Date(now - CLIENT_FRESH_TTL_MS - 1000).toISOString();

    assert.equal(CLIENT_FRESH_TTL_MS, 60_000);
    assert.equal(shouldBackgroundRevalidate(fresh, now), false);
    assert.equal(shouldBackgroundRevalidate(stale, now), true);
    assert.equal(shouldBackgroundRevalidate(undefined, now), true);
    assert.equal(shouldBackgroundRevalidate('not-a-date', now), true);
  });

  it('handles newly published releases, deleted top releases, empty states, and tie-breakers accurately', () => {
    const relV011 = normalizeReleases([
      {
        id: 10,
        tag_name: 'v0.1.1',
        name: 'Typing FreeX v0.1.1',
        body: '',
        draft: false,
        prerelease: false,
        published_at: '2026-12-04T23:48:33Z',
        html_url: 'https://github.com/gnurendang/typing-freex/releases/tag/v0.1.1',
        assets: [makeAsset('Typing-FreeX_0.1.1_x86_64.AppImage')],
      },
    ]);

    const relV012 = normalizeReleases([
      {
        id: 11,
        tag_name: 'v0.1.2',
        name: 'Typing FreeX v0.1.2',
        body: '',
        draft: false,
        prerelease: false,
        published_at: '2026-12-07T12:03:24Z',
        html_url: 'https://github.com/gnurendang/typing-freex/releases/tag/v0.1.2',
        assets: [makeAsset('Typing-FreeX_0.1.2_x86_64.AppImage')],
      },
    ]);

    const olderBuild: ReleaseFetchResult = {
      status: 'ok',
      releases: relV011,
      fetchedAt: '2026-12-07T12:00:00Z',
      source: 'build',
    };
    const publishedEdge: ReleaseFetchResult = {
      status: 'ok',
      releases: [...relV012, ...relV011],
      fetchedAt: '2026-12-07T12:05:00Z',
      source: 'edge',
    };

    // 1. Newly published v0.1.2 supersedes older build.
    assert.equal(isResultNewer(publishedEdge, olderBuild), true);
    assert.equal(isResultNewer(olderBuild, publishedEdge), false);

    // 2. Deleted v0.1.2 (reverting top release to v0.1.1) supersedes stale cache.
    const staleCacheWithDeletedV012: ReleaseFetchResult = {
      status: 'ok',
      releases: [...relV012, ...relV011],
      fetchedAt: '2026-12-07T12:05:00Z',
      source: 'cache',
    };
    const afterDeleteEdge: ReleaseFetchResult = {
      status: 'ok',
      releases: relV011,
      fetchedAt: '2026-12-07T12:10:00Z',
      source: 'edge',
    };
    assert.equal(isResultNewer(afterDeleteEdge, staleCacheWithDeletedV012), true);

    // 3. Stale localStorage cache MUST NOT overwrite a fresher SSG rebuild after deletion.
    const freshBuildAfterDelete: ReleaseFetchResult = {
      status: 'ok',
      releases: relV011,
      fetchedAt: '2026-12-07T12:11:00Z',
      source: 'build',
    };
    assert.equal(isResultNewer(staleCacheWithDeletedV012, freshBuildAfterDelete), false);

    // 4. All releases deleted (`status: 'empty'`) supersedes stale non-empty cache.
    const allDeletedEdge: ReleaseFetchResult = {
      status: 'empty',
      releases: [],
      fetchedAt: '2026-12-07T12:15:00Z',
      source: 'edge',
    };
    assert.equal(isResultNewer(allDeletedEdge, freshBuildAfterDelete), true);

    // 5. Equal fetchedAt tie-breaker respects source authority (`edge` > `build` > `cache`).
    const sameTsCache: ReleaseFetchResult = { ...freshBuildAfterDelete, source: 'cache' };
    const sameTsEdge: ReleaseFetchResult = { ...freshBuildAfterDelete, source: 'edge' };
    assert.equal(isResultNewer(sameTsEdge, sameTsCache), true);
    assert.equal(isResultNewer(sameTsCache, sameTsEdge), false);
  });

  it('loads verified fallback snapshot with trusted download URLs', () => {
    const snap = loadFallbackSnapshot();
    assert.equal(snap.status, 'ok');
    assert.equal(snap.source, 'snapshot');
    assert.ok(snap.releases.length >= 1);
    for (const rel of snap.releases) {
      for (const asset of rel.assets) {
        assert.equal(isTrustedDownloadUrl(asset.downloadUrl), true);
      }
    }
  });
});

describe('Event-Driven Cloudflare Pages Webhook Gatekeeper', () => {
  it('verifies valid GitHub HMAC-SHA256 signatures and rejects tampered or malformed ones', async () => {
    const secret = 'super-secret-test-key-2026';
    const body = JSON.stringify({ action: 'published', release: { tag_name: 'v0.1.3', draft: false } });
    const validSig = await computeGitHubSignature(body, secret);

    assert.equal(await verifyGitHubSignature(body, validSig, secret), true);
    assert.equal(await verifyGitHubSignature(`${body} `, validSig, secret), false);
    assert.equal(await verifyGitHubSignature(body, validSig, 'wrong-secret'), false);
    assert.equal(await verifyGitHubSignature(body, validSig.replace('sha256=', ''), secret), false);
    assert.equal(await verifyGitHubSignature(body, 'sha256=not-valid-hex', secret), false);
    assert.equal(await verifyGitHubSignature(body, null, secret), false);
    assert.equal(await verifyGitHubSignature(body, validSig, ''), false);
  });

  it('filters GitHub release webhook events to prevent wasted Cloudflare Pages builds', () => {
    assert.equal(evaluateReleaseWebhook('ping', {}).shouldRebuild, false);
    assert.equal(evaluateReleaseWebhook('ping', {}).reason, 'ping_acknowledged');

    assert.equal(evaluateReleaseWebhook('push', {}).shouldRebuild, false);
    assert.equal(evaluateReleaseWebhook('push', {}).reason, 'ignored_event');

    // Public publish, delete, edit -> rebuild!
    assert.equal(
      evaluateReleaseWebhook('release', { action: 'published', release: { tag_name: 'v0.1.3', draft: false } })
        .shouldRebuild,
      true,
    );
    assert.equal(
      evaluateReleaseWebhook('release', { action: 'deleted', release: { tag_name: 'v0.1.3', draft: false } })
        .shouldRebuild,
      true,
    );
    assert.equal(
      evaluateReleaseWebhook('release', { action: 'edited', release: { tag_name: 'v0.1.2', draft: false } })
        .shouldRebuild,
      true,
    );

    // Unpublished release has draft=true in GitHub payload, and MUST still rebuild to remove it from /download.
    assert.equal(
      evaluateReleaseWebhook('release', { action: 'unpublished', release: { tag_name: 'v0.1.2', draft: true } })
        .shouldRebuild,
      true,
    );

    // Draft edits/deletions and duplicate `released`/`created`/`prereleased` events -> ignored to save quota.
    assert.equal(
      evaluateReleaseWebhook('release', { action: 'deleted', release: { tag_name: 'v0.2.0', draft: true } })
        .shouldRebuild,
      false,
    );
    assert.equal(
      evaluateReleaseWebhook('release', { action: 'edited', release: { tag_name: 'v0.2.0', draft: true } })
        .shouldRebuild,
      false,
    );
    assert.equal(
      evaluateReleaseWebhook('release', { action: 'released', release: { tag_name: 'v0.1.3', draft: false } })
        .shouldRebuild,
      false,
    );
    assert.equal(
      evaluateReleaseWebhook('release', { action: 'created', release: { tag_name: 'v0.1.3', draft: false } })
        .shouldRebuild,
      false,
    );
    assert.equal(
      evaluateReleaseWebhook('release', { action: 'prereleased', release: { tag_name: 'v0.1.3-rc1', draft: false } })
        .shouldRebuild,
      false,
    );
  });
});

describe('Visitor OS Detection', () => {
  it('detects Windows, macOS, and GNU/Linux accurately', () => {
    assert.equal(detectVisitorOs('Mozilla/5.0 (Windows NT 10.0; Win64; x64)'), 'windows');
    assert.equal(detectVisitorOs('Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0)'), 'macos');
    assert.equal(detectVisitorOs('Mozilla/5.0 (X11; Linux x86_64)'), 'linux');
  });
});
