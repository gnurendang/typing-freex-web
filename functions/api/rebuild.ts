// Typing FreeX — Official Website
// Copyright (C) 2026 Typing FreeX Contributors
// SPDX-License-Identifier: AGPL-3.0-only

import { clearEdgeIsolateCache } from '../../src/lib/github/edge-cache.ts';
import { evaluateReleaseWebhook, verifyGitHubSignature } from '../../src/lib/github/webhook.ts';

interface CloudflarePagesEnv {
  readonly GITHUB_WEBHOOK_SECRET?: string;
  readonly CF_DEPLOY_HOOK_URL?: string;
}

interface CloudflarePagesContext {
  readonly request: Request;
  readonly env: CloudflarePagesEnv;
}

const MAX_PAYLOAD_BYTES = 256 * 1024; // 256 KiB guard against oversized webhook abuse
const DEPLOY_HOOK_TIMEOUT_MS = 7000;

function jsonResponse(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

function getEdgeCache(): Cache | null {
  try {
    const cfCaches = caches as unknown as { default?: Cache };
    return cfCaches?.default ?? null;
  } catch {
    return null;
  }
}

async function purgeReleasesEdgeCache(origin: string): Promise<boolean> {
  clearEdgeIsolateCache();
  const edgeCache = getEdgeCache();
  if (!edgeCache) return false;
  try {
    const cacheKeyUrl = new URL('/api/releases', origin).toString();
    return await edgeCache.delete(new Request(cacheKeyUrl, { method: 'GET' }));
  } catch {
    return false;
  }
}

export async function onRequestPost(context: CloudflarePagesContext): Promise<Response> {
  const { request, env } = context;

  // Fail closed when required secrets are not configured in Cloudflare Pages.
  if (!env.GITHUB_WEBHOOK_SECRET || !env.CF_DEPLOY_HOOK_URL) {
    return jsonResponse(
      { ok: false, triggered: false, reason: 'webhook_not_configured' },
      503,
    );
  }

  const contentLengthHeader = request.headers.get('content-length');
  if (contentLengthHeader) {
    const declaredSize = Number.parseInt(contentLengthHeader, 10);
    if (Number.isFinite(declaredSize) && declaredSize > MAX_PAYLOAD_BYTES) {
      return jsonResponse({ ok: false, triggered: false, reason: 'payload_too_large' }, 413);
    }
  }

  const rawBody = await request.text();
  if (new TextEncoder().encode(rawBody).byteLength > MAX_PAYLOAD_BYTES) {
    return jsonResponse({ ok: false, triggered: false, reason: 'payload_too_large' }, 413);
  }

  const signature = request.headers.get('x-hub-signature-256');
  const isValid = await verifyGitHubSignature(rawBody, signature, env.GITHUB_WEBHOOK_SECRET);
  if (!isValid) {
    return jsonResponse({ ok: false, triggered: false, reason: 'invalid_signature' }, 401);
  }

  let parsedPayload: unknown;
  try {
    parsedPayload = rawBody.length > 0 ? JSON.parse(rawBody) : {};
  } catch {
    return jsonResponse({ ok: false, triggered: false, reason: 'invalid_json' }, 400);
  }

  const eventHeader = request.headers.get('x-github-event');
  const decision = evaluateReleaseWebhook(eventHeader, parsedPayload);

  if (!decision.shouldRebuild) {
    return jsonResponse({
      ok: true,
      triggered: false,
      reason: decision.reason,
      action: decision.action,
      tagName: decision.tagName,
    });
  }

  // 1. Immediately purge `/api/releases` Edge & isolate cache so visitors see additions/deletions in <1s.
  const url = new URL(request.url);
  const edgeCachePurged = await purgeReleasesEdgeCache(url.origin);

  // 2. Trigger Cloudflare Pages Deploy Hook for a fresh static SSG rebuild (~35s).
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), DEPLOY_HOOK_TIMEOUT_MS);

  try {
    const deployRes = await fetch(env.CF_DEPLOY_HOOK_URL, {
      method: 'POST',
      signal: controller.signal,
    });

    if (!deployRes.ok) {
      return jsonResponse(
        {
          ok: false,
          triggered: false,
          reason: 'deploy_hook_failed',
          upstreamStatus: deployRes.status,
          edgeCachePurged,
        },
        502,
      );
    }

    return jsonResponse({
      ok: true,
      triggered: true,
      reason: decision.reason,
      action: decision.action,
      tagName: decision.tagName,
      edgeCachePurged,
    });
  } catch {
    return jsonResponse(
      {
        ok: false,
        triggered: false,
        reason: 'deploy_hook_unreachable',
        edgeCachePurged,
      },
      502,
    );
  } finally {
    clearTimeout(timer);
  }
}

export function onRequest(): Response {
  return new Response(null, { status: 405, headers: { Allow: 'POST' } });
}
