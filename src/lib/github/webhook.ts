// Typing FreeX — Official Website
// Copyright (C) 2026 Typing FreeX Contributors
// SPDX-License-Identifier: AGPL-3.0-only

const SIGNATURE_PREFIX = 'sha256=';
const HEX_64_RE = /^[0-9a-f]{64}$/i;

export interface GitHubReleaseWebhookPayload {
  readonly action?: unknown;
  readonly release?: {
    readonly id?: unknown;
    readonly tag_name?: unknown;
    readonly draft?: unknown;
    readonly prerelease?: unknown;
  } | null;
}

export interface WebhookDecision {
  readonly shouldRebuild: boolean;
  readonly reason: string;
  readonly action: string | null;
  readonly tagName: string | null;
}

function hexToBytes(hex: string): Uint8Array<ArrayBuffer> | null {
  if (!HEX_64_RE.test(hex)) return null;
  const buffer = new ArrayBuffer(32);
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < 32; i++) {
    bytes[i] = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return bytes;
}

function bytesToHex(bytes: Uint8Array): string {
  let out = '';
  for (let i = 0; i < bytes.length; i++) {
    out += bytes[i]!.toString(16).padStart(2, '0');
  }
  return out;
}

/**
 * Computes a GitHub-compatible `sha256=<hex>` HMAC signature using Web Crypto.
 */
export async function computeGitHubSignature(payload: string, secret: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const sigBuffer = await crypto.subtle.sign('HMAC', key, encoder.encode(payload));
  return `${SIGNATURE_PREFIX}${bytesToHex(new Uint8Array(sigBuffer))}`;
}

/**
 * Constant-time verification of GitHub's `X-Hub-Signature-256` header using Web Crypto.
 */
export async function verifyGitHubSignature(
  payload: string,
  signatureHeader: string | null | undefined,
  secret: string | null | undefined,
): Promise<boolean> {
  if (!secret || !signatureHeader || !signatureHeader.startsWith(SIGNATURE_PREFIX)) {
    return false;
  }

  const hex = signatureHeader.slice(SIGNATURE_PREFIX.length);
  const signatureBytes = hexToBytes(hex);
  if (!signatureBytes) return false;

  try {
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey(
      'raw',
      encoder.encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['verify'],
    );
    return await crypto.subtle.verify('HMAC', key, signatureBytes, encoder.encode(payload));
  } catch {
    return false;
  }
}

/**
 * Evaluates a GitHub webhook event to decide whether Cloudflare Pages should rebuild.
 *
 * Quota-saving filter rules:
 * - `ping` -> acknowledged without rebuild.
 * - Non-`release` events -> ignored without rebuild.
 * - `unpublished` -> ALWAYS rebuilds (a previously public release was reverted to draft).
 * - `published`, `deleted`, `edited` -> rebuilds ONLY when `release.draft !== true`.
 * - `created`, `released` (duplicates `published`), `prereleased`, etc. -> ignored to prevent double builds.
 */
export function evaluateReleaseWebhook(
  eventHeader: string | null | undefined,
  payload: unknown,
): WebhookDecision {
  const event = (eventHeader ?? '').trim().toLowerCase();

  if (event === 'ping') {
    return {
      shouldRebuild: false,
      reason: 'ping_acknowledged',
      action: null,
      tagName: null,
    };
  }

  if (event !== 'release') {
    return {
      shouldRebuild: false,
      reason: 'ignored_event',
      action: null,
      tagName: null,
    };
  }

  const body = (payload && typeof payload === 'object' ? payload : {}) as GitHubReleaseWebhookPayload;
  const action = typeof body.action === 'string' ? body.action.trim().toLowerCase() : null;
  const release = body.release && typeof body.release === 'object' ? body.release : null;
  const tagName = typeof release?.tag_name === 'string' ? release.tag_name : null;
  const isDraft = release?.draft === true;

  if (action === 'unpublished') {
    return {
      shouldRebuild: true,
      reason: 'release_unpublished',
      action,
      tagName,
    };
  }

  if (action === 'published' || action === 'deleted' || action === 'edited') {
    if (isDraft) {
      return {
        shouldRebuild: false,
        reason: 'draft_release_ignored',
        action,
        tagName,
      };
    }
    return {
      shouldRebuild: true,
      reason: `release_${action}`,
      action,
      tagName,
    };
  }

  return {
    shouldRebuild: false,
    reason: 'ignored_action',
    action,
    tagName,
  };
}
